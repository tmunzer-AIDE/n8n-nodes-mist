import { scopedLabels } from './selection-labels.mts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import overrides from '../oas/object-references.json' with { type: 'json' };
import { observedResolver } from '../scripts/observed-values.mjs';
import { discoverReferences } from '../scripts/reference-discovery.mjs';

const methods = new Mist().methods.listSearch;
const bindings = coverage.filter(row => row.lookup.startsWith('observed_') && row.field === 'device_id');
const sources = {
  countOrgMarvisClientEvents: 'searchOrgMarvisClientEvents',
  searchOrgMarvisClientEvents: 'searchOrgMarvisClientEvents',
  countOrgMarvisClientsStats: 'searchOrgMarvisClientsStats',
  searchOrgMarvisClientsStats: 'searchOrgMarvisClientsStats',
  searchOrgScepEvents: 'searchOrgScepEvents',
  listOrgIssuedClientCertificates: 'listOrgIssuedClientCertificates',
};

test('observations stay confined to matching reads and require review for statistics', () => {
  assert.equal(bindings.length, 6);
  for (const [operation, source] of Object.entries(sources)) {
    const row = bindings.find(b => b.operation === operation)!;
    assert.equal(row.source, source);
    assert.equal(row.wire, operation.startsWith('list') ? 'csv' : 'scalar');
    assert.equal(row.origin, source.includes('Stats') ? 'exception' : 'inferred');
    const op = catalog.operations.find(o => o.id === operation)!;
    const field = op.parameters.find(f => f.name === 'device_id')!;
    const discover = (data: any, approved?: string) => observedResolver(spec, data)(op, field, row.wire, approved);
    if (source.includes('Stats')) {
      assert.equal(discover(catalog), undefined);
      assert.equal(discover(catalog, 'listOrgDevicesStats'), undefined);
    }
    const unsafe = catalog.operations.map(o => o.id === source ? { ...o, api: { ...o.api, confirm: true } } : o);
    assert.equal(discover({ operations: unsafe }, source), undefined);
  }
  const op = catalog.operations.find(o => o.id === 'searchOrgScepEvents')!;
  const field = op.parameters.find(f => f.name === 'device_id')!;
  const schemas = spec.components.schemas;
  const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas, scep_event: {
    ...schemas.scep_event, properties: { ...schemas.scep_event.properties, device_id: { type: 'integer' } },
  } } } };
  assert.equal(observedResolver(broken, catalog)(op, field, 'scalar'), undefined);
  const rule = overrides.exceptions.find(r => r.allowObserved)!;
  const subset = { operations: [op], resourceLookups: catalog.resourceLookups };
  const skipped = discoverReferences(subset, { exceptions: [{ ...rule, operations: [op.id] }],
    resolveObserved: observedResolver(broken, subset), resolveParent: () => assert.fail('Never fall back to managed devices') });
  assert.equal(skipped.matches.length, 0);
  assert.equal(skipped.gaps[0].blocker, rule.skip);
});

test('observed lists are opt-in, scoped, bounded, deduplicated and restricted to safe display fields', async () => {
  for (const binding of bindings) {
    const op = catalog.operations.find(o => o.id === binding.operation)!;
    const source = catalog.operations.find(o => o.id === binding.source)!;
    const paged = source.api.pagination === 'total' && source.id !== 'listOrgIssuedClientCertificates';
    const certs = binding.wire === 'csv';
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, path_org_id: 'chosen',
      executionMode: 'preview', queryParameters: { device_id_selection: 'stale', limit: 1, page: 6, distinct: 'type',
        duration: '2d', cert_provider: 'preview', text: 'private' }, apiFilters: { cert_provider: 'request' } };
    let calls = 0;
    let wrong = false;
    const load = (filter = '') => methods[binding.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      helpers: { httpRequest: async ({ method, url, qs }: any) => {
        calls++;
        assert.equal(method, 'GET');
        assert.equal(new URL(url).pathname, source.path.replace('{org_id}', 'chosen'));
        const page = paged ? qs.page : 1;
        assert.deepEqual(qs, { limit: 100, ...(paged || certs ? { page, cert_provider: params.executionMode } : { duration: '2d' }) });
        const rows = page === 1 ? [
          { device_id: 'one', hostname: 'laptop', org_id: wrong ? 'wrong' : 'chosen', text: 'private', common_name: 'private' },
          { device_id: ' one ' }, { device_id: '' }, { device_id: 'bad,csv' }, { id: 'wrong' }, { device_id: 7 },
        ] : [{ device_id: 'two' }, { device_id: 'one' }];
        return { statusCode: 200, headers: {}, body: { results: rows, ...(paged ? { total: 8, page } : certs ? { page } : { total: 500 }) } };
      } },
    } as any, filter);
    await assert.rejects(load(), /Enable Load/);
    assert.equal(calls, 0);
    params.allowLiveLookups = true;
    const result = await load();
    assert.equal(calls, paged ? 2 : 1);
    assert.deepEqual(result.results.map(r => r.value), paged ? ['one', 'two'] : ['one']);
    assert.ok(!JSON.stringify(result).includes('private'));
    assert.equal((await load('LAPTOP')).results.length, binding.operation.includes('Marvis') ? 1 : 0);
    params.executionMode = 'request';
    assert.equal((await load('ONE')).results[0].value, 'one');
    wrong = true;
    await assert.rejects(load(), /outside/);
  }
});

const ports = coverage.filter(row => row.field === 'port_id' && row.origin === 'exception' && row.lookup.startsWith('observed_'));

test('each port count and search uses only its reviewed scoped cursor source and original wire shape', () => {
  assert.equal(ports.length, 4);
  for (const binding of ports) {
    const op = catalog.operations.find(o => o.id === binding.operation)!;
    const field = op.parameters.find(p => p.name === 'port_id')!;
    const sources = overrides.observedStatistics.port_id;
    const source = op.scope === 'orgs' ? sources.orgs : sources.sites;
    assert.equal(binding.source, source);
    assert.equal(binding.origin, 'exception');
    assert.equal(binding.wire, op.id === 'searchOrgSwOrGwPorts' ? 'csv' : 'scalar');
    const discover = (reviewed?: string, data: any = catalog, schema: any = spec) =>
      observedResolver(schema, data)(op, field, binding.wire, reviewed);
    assert.equal(discover(), undefined);
    assert.equal(discover(op.scope === 'orgs' ? sources.sites : sources.orgs), undefined);
    assert.equal(discover(source)?.resolved.pagination, 'next');
    const unsafe = catalog.operations.map(o => o.id === source ? { ...o, api: { ...o.api, confirm: true } } : o);
    assert.equal(discover(source, { operations: unsafe }), undefined);
    const schemas = spec.components.schemas;
    const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas, stats_switch_port: {
      ...schemas.stats_switch_port, properties: { ...schemas.stats_switch_port.properties, port_id: { type: 'number' } },
    } } } };
    assert.equal(discover(source, catalog, broken), undefined);
  }
});

test('port searches follow the active filters across pages and deduplicate only after scope and MAC checks', async () => {
  for (const binding of ports) {
    const op = catalog.operations.find(o => o.id === binding.operation)!;
    const source = catalog.operations.find(o => o.id === binding.source)!;
    const root = source.scope === 'orgs' ? 'org_id' : 'site_id';
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, ['path_' + root]: 'chosen',
      executionMode: 'preview', queryParameters: {}, apiFilters: {} };
    const calls: string[] = [];
    let wrong = false;
    const load = (filter = '') => methods[binding.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      helpers: { httpRequest: async ({ method, url, qs }: any) => {
        calls.push(url);
        const base = 'https://api.eu.mist.com' + source.path.replace('{' + root + '}', 'chosen');
        const next = base + '?search_after=opaque';
        assert.equal(method, 'GET');
        assert.equal(url, calls.length % 2 ? base : next);
        assert.deepEqual(qs, { limit: 100, mac: 'aabbccddeeff', up: false, speed: 0 });
        const row = { port_id: 'ge-0/0/1', site_id: 'local', [root]: wrong ? 'wrong' : 'chosen',
          mac: 'AA:BB:CC:DD:EE:FF', neighbor_system_name: 'private' };
        const results = url === base ? [row, { ...row, port_id: 'not-this-device', mac: '000000000001' }] :
          [row, { ...row, port_id: 'xe-0/0/2' }, { ...row, port_id: '', id: 'ignore' },
            { ...row, port_id: 'ge-0/0/3', ...(root === 'org_id' && { site_id: 'other' }) }];
        return { statusCode: 200, headers: {}, body: { results, total: 6, ...(url === base && { next }) } };
      } },
    } as any, filter);
    await assert.rejects(load(), /Enable Load/);
    assert.equal(calls.length, 0);
    params.allowLiveLookups = true;
    for (const executionMode of ['preview', 'request']) {
      params.executionMode = executionMode;
      params.queryParameters = params.apiFilters = { mac: 'stale' };
      const active = op.api.pagination && executionMode === 'request' ? 'apiFilters' : 'queryParameters';
      params[active] = { port_id: 'ignored', port_id_selection: 'stale', search_after: 'stale', distinct: 'mac',
        mac: 'aabbccddeeff', up: false, speed: 0, duration: '1w', limit: 1 };
      if (op.id === 'countOrgSwOrGwPorts') Object.assign(params[active], executionMode === 'preview' ?
        { site_id_selection: { __rl: true, mode: 'list', value: 'local' } } : { site_id: 'local' });
      const choices = await load();
      assert.deepEqual(choices.results.map(r => r.value), op.id === 'countOrgSwOrGwPorts' ?
        ['ge-0/0/1', 'xe-0/0/2'] : ['ge-0/0/1', 'ge-0/0/3', 'xe-0/0/2']);
      assert.ok(!JSON.stringify(choices).includes('private'));
      assert.deepEqual((await load('XE')).results.map(r => r.value), ['xe-0/0/2']);
    }
    wrong = true;
    await assert.rejects(load(), /outside/);
  }
});

const calls = catalog.operations.filter(o => ['listSiteTroubleshootCalls', 'troubleshootSiteCall'].includes(o.id));

test('meeting filters require reviewed sibling search, matching response evidence and client scope', () => {
  assert.equal(calls.length, 2);
  assert.equal(coverage.filter(row => row.field === 'meeting_id').length, 2);
  for (const op of calls) {
    const field = op.parameters.find(f => f.name === 'meeting_id')!;
    const discover = (source?: string, data: any = catalog, schema: any = spec) =>
      observedResolver(schema, data)(op, field, 'scalar', source);
    const approved = overrides.observedStatistics.meeting_id;
    assert.equal(discover(), undefined);
    assert.equal(discover('searchSiteSwOrGwPorts'), undefined);
    assert.equal(discover(approved)?.resolved.operationId, 'searchSiteCalls');
    const changed = catalog.operations.map(o => o.id === approved ? { ...o, api: { ...o.api, confirm: true } } : o);
    assert.equal(discover(approved, { operations: changed }), undefined);
    const schemas = spec.components.schemas;
    const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas, stats_call: {
      ...schemas.stats_call, properties: { ...schemas.stats_call.properties, meeting_id: { type: 'number' } },
    } } } };
    assert.equal(discover(approved, catalog, broken), undefined);
    if (field.required) {
      const missing = catalog.operations.map(o => o.id === approved ? { ...o, parameters: o.parameters.filter(p => p.name !== 'mac') } : o);
      assert.equal(discover(approved, { operations: missing }), undefined);
    }
  }
});

test('call searches keep client, application and time filters across pages and reject missing or conflicting client paths', async () => {
  for (const op of calls) {
    const field = op.parameters.find(f => f.name === 'meeting_id')!;
    const client = 'aabbccddeeff';
    const queryParameters: any = { mac: client, app: 'zoom', start: '100', end: '200', meeting_id: 'old', limit: 1, page: 8, wired: true };
    const params: any = { scope: op.scope, resource: op.resource, operation: op.id, path_site_id: 'selected',
      executionMode: 'preview', queryParameters, apiFilters: { mac: 'stale' } };
    const urls: string[] = [];
    const load = (term = '') => methods[field.reference!.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC' }),
      helpers: { httpRequest: async ({ method, url, qs }: any) => {
        assert.equal(method, 'GET');
        const base = 'https://api.eu.mist.com/api/v1/sites/selected/stats/calls/search';
        const second = base + '?search_after=opaque';
        assert.equal(url, urls.length % 2 ? second : base);
        urls.push(url);
        assert.deepEqual(qs, { limit: 100, mac: client, app: 'zoom', start: '100', end: '200' });
        const row = { meeting_id: 'first', mac: 'AA:BB:CC:DD:EE:FF', site_id: 'selected', user_name: 'private' };
        const results = url === base ? [row, { ...row, mac: '001122334455', meeting_id: 'foreign' }] :
          [row, { meeting_id: 'unknown-client' }, { ...row, meeting_id: 'second' }, { ...row, meeting_id: '' }];
        return { statusCode: 200, headers: {}, body: { results, total: 6, ...(url === base && { next: second }) } };
      } },
    } as any, term);
    await assert.rejects(load(), /Enable Load/);
    params.allowLiveLookups = true;
    if (field.required) {
      await assert.rejects(load(), /client_mac/);
      params.path_client_mac = 'bad';
      await assert.rejects(load(), /client_mac/);
      params.path_client_mac = '001122334455';
      await assert.rejects(load(), /conflicts/);
      params.path_client_mac = client;
      delete queryParameters.mac;
    }
    assert.equal(urls.length, 0);
    const results = await load();
    assert.deepEqual(results.results.map(r => r.value), ['first', 'second']);
    assert.ok(!JSON.stringify(results).includes('private'));
    assert.deepEqual((await load('SEC')).results.map(r => r.value), ['second']);
  }
});

test('required meeting input defaults to manual, ignores the hidden control and rejects an empty selection offline', async () => {
  const op = calls.find(o => o.id === 'troubleshootSiteCall')!;
  const params: any = { scope: op.scope, resource: op.resource, operation: op.id, executionMode: 'preview',
    path_site_id: '50000000-0000-4000-8000-000000000211', path_client_mac: '001122334455', query_meeting_id: 'manual',
    query_meeting_id_selection: { __rl: true, mode: 'list', value: 'picked' } };
  const run = async () => {
    const [[item]] = await new Mist().execute.call({
      getInputData: () => [{ json: {} }], getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
      getNodeParameter: (key: string, _: number, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC' }),
      helpers: { httpRequest: () => assert.fail('Preview must stay offline') },
    } as any);
    return (item.json.request as any).query;
  };
  assert.deepEqual(await run(), { meeting_id: 'manual' });
  params.query_meeting_id_useList = true;
  assert.deepEqual(await run(), { meeting_id: 'picked' });
  params.query_meeting_id_selection.value = '';
  await assert.rejects(run(), /meeting_id/);
  params.query_meeting_id_useList = false;
  params.query_meeting_id = '';
  await assert.rejects(run(), /meeting_id/);
});

test('observed assignments require reviewed reuse and a matching safe collection schema', () => {
  const op = catalog.operations.find(o => o.id === 'createOrgSite')!;
  const field = op.bodyEditor!.fields.find(f => f.name === 'routertemplate_id')!;
  const read = catalog.operations.find(o => o.id === 'listOrgSites')!;
  const discover = (source: any, schema: any = spec) =>
    observedResolver(schema, { operations: [source] })(op, field, 'scalar', source.id);
  assert.equal(observedResolver(spec, catalog)(op, field, 'scalar'), undefined);
  assert.equal(discover({ ...read, id: 'alternateName' }).resolved.operationId, 'alternateName');
  for (const change of [{ method: 'PUT' }, { path: read.path + '/other' }, { api: { ...read.api, confirm: true } },
    { api: { ...read.api, pagination: 'next' } }, { parameters: read.parameters.filter(p => p.name !== 'page') },
    { parameters: [...read.parameters, { in: 'query', required: true }] }]) assert.equal(discover({ ...read, ...change }), undefined);
  const schemas = spec.components.schemas;
  const site = schemas.site;
  for (const change of [{ org_id: { type: 'string' } }, { routertemplate_id: { type: 'string' } },
    { routertemplate_id: { ...site.properties.routertemplate_id, writeOnly: true } }]) {
    const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas,
      site: { ...site, properties: { ...site.properties, ...change } } } } };
    assert.equal(discover(read, broken), undefined);
  }
  assert.throws(() => discoverReferences(catalog, { observedAssignments: { routertemplate_id: 'listOrgGatewayTemplates' },
    resolveObserved: observedResolver(spec, catalog) }), /Unverified observed assignment|Unused observed assignments/);
});

test('observed template IDs are scoped, paginated, searchable by example site and distinct from gateway templates', async () => {
  const binding = coverage.find(r => r.operation === 'createOrgSite' && r.field === 'routertemplate_id')!;
  assert.equal(binding.source, 'listOrgSites');
  assert.equal(binding.origin, 'exception');
  const params: any = { operation: binding.operation, scope: 'orgs', resource: 'orgs:sites', bodyMode: 'fields',
    path_org_id: { mode: 'list', value: 'org' }, queryParameters: { name: 'unrelated' } };
  let owner: string | undefined = 'org';
  const pages: number[] = [];
  const load = (filter = '') => methods[binding.lookup].call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'other' }),
    helpers: { httpRequest: async (req: any) => {
      assert.equal(req.method, 'GET');
      assert.equal(req.url, 'https://api.eu.mist.com/api/v1/orgs/org/sites');
      const page = req.qs.page;
      pages.push(page);
      assert.deepEqual(req.qs, { page, limit: 100 });
      const rows = page === 1 ? [['Paris', 'a'], ['Lille', null], ['Missing', undefined]]
        : [['Lyon', 'a'], ['London', 'b'], ['Malformed', ['SECRET']]];
      return { statusCode: 200, headers: { 'x-page-total': '6', 'x-page-page': String(page), 'x-page-limit': '3' },
        body: rows.map(([name, routertemplate_id]) => ({ name, routertemplate_id, org_id: owner, gatewaytemplate_id: 'SECRET' })) };
    } },
  } as any, filter);
  await assert.rejects(load(), /Enable Load/);
  params.allowLiveLookups = true;
  params.bodyMode = 'json';
  await assert.rejects(load(), /does not belong/);
  params.bodyMode = 'fields';
  assert.deepEqual(pages, []);
  assert.deepEqual(scopedLabels((await load()).results), [{ value: 'a', name: 'a · Used by Paris', description: 'a' },
    { value: 'b', name: 'b · Used by London', description: 'b' }]);
  assert.deepEqual(pages, [1, 2]);
  assert.deepEqual(scopedLabels((await load('LYON')).results), [{ value: 'a', name: 'a · Used by Lyon', description: 'a' }]);
  assert.deepEqual((await load('SECRET')).results, []);
  for (owner of ['other', undefined]) await assert.rejects(load(), /outside the selected scope/);
});

test('creation assignments require matching collections and scoped foreign ID evidence', () => {
  for (const [action, source, field] of [
    ['createOrgSite', 'listOrgSites', 'sitetemplate_id'],
    ['createOrgServicePolicy', 'listOrgServicePolicies', 'secintel.secintelprofile_id'],
    ['createOrgGatewayTemplate', 'listOrgGatewayTemplates', 'service_policies.secintel.secintelprofile_id'],
    ['createOrgDeviceProfile', 'listOrgDeviceProfiles', 'deviceprofile_gateway.service_policies.secintel.secintelprofile_id'],
  ]) {
    const row = coverage.find(r => r.operation === action && r.field === field)!;
    assert.equal(row.origin, 'inferred');
    assert.equal(row.source, source);
    const op = catalog.operations.find(o => o.id === action)!;
    const read = catalog.operations.find(o => o.id === source)!;
    const detail = catalog.operations.find(o => o.method === 'GET' && o.path.endsWith('{' + field.split('.').at(-1) + '}'))!;
    const input = { name: field.split('.').at(-1), encoding: 'value' };
    const discover = (...operations: any[]) => observedResolver(spec, { operations })(op, input, 'scalar', undefined, field);
    assert.equal(discover({ ...read, id: 'alternate' }, detail).resolved.operationId, 'alternate');
    assert.equal(discover(read), undefined);
    assert.equal(discover(read, { ...detail, api: { ...detail.api, confirm: true } }), undefined);
    if (action === 'createOrgDeviceProfile') {
      assert.equal(discover({ ...read, parameters: read.parameters.filter(p => p.name !== 'type') }, detail), undefined);
    }
  }
});

test('creation profile discovery isolates gateway rows, searches labels and rejects missing owners', async () => {
  const op = catalog.operations.find(o => o.id === 'createOrgDeviceProfile')!;
  const binding = coverage.find(r => r.operation === op.id && r.field.endsWith('secintelprofile_id'))!;
  const params: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields', path_org_id: 'chosen' };
  const policy = (id: unknown) => ({ secintel: { secintelprofile_id: id, profile: 'SECRET' } });
  const row = { type: 'gateway', org_id: 'chosen', name: 'Branch', service_policies: [null, policy('a'), policy('a'), policy(['wrong'])] };
  const load = (filter = '') => methods['nested_' + binding.lookup].call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'other' }),
    helpers: { httpRequest: async (req: any) => {
      assert.equal(req.method, 'GET');
      assert.ok(req.url.endsWith('/orgs/chosen/deviceprofiles'));
      assert.equal(req.qs.type, 'gateway');
      return { statusCode: 200, headers: {}, body: [row, ...['ap', undefined].map(type =>
        ({ ...row, type, service_policies: [policy('wrong')] }))] };
    } },
  }, filter);
  await assert.rejects(load(), /Enable Load/);
  params.allowLiveLookups = true;
  assert.deepEqual(scopedLabels((await load('BRANCH')).results), [{ name: 'a · Used by Branch', value: 'a', description: 'a' }]);
  assert.deepEqual((await load('SECRET')).results, []);
  Reflect.deleteProperty(row, 'org_id');
  await assert.rejects(load(), /outside the selected scope/);
});

test('BLE manufacturer IDs require reviewed scoped integer observations and retain zero', async () => {
  const rows = coverage.filter(row => row.field === 'mfg_company_id');
  assert.equal(rows.length, 4);
  for (const row of rows) {
    const op = catalog.operations.find(o => o.id === row.operation)!;
    const field = op.bodyEditor!.fields.find(f => f.name === row.field)!;
    const read = catalog.operations.find(o => o.id === row.source)!;
    const resolve = observedResolver(spec, catalog);
    assert.equal(row.wire, 'integer');
    assert.equal(resolve(op, field, row.wire), undefined);
    assert.equal(resolve(op, field, row.wire, op.scope === 'sites' ? 'listOrgAssetsStats' : 'listSiteAssetsStats'), undefined);
    const schemas = spec.components.schemas;
    const asset = schemas.stats_asset;
    const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas, stats_asset: {
      ...asset, properties: { ...asset.properties, mfg_company_id: { type: 'string', examples: [935] } },
    } } } };
    assert.equal(observedResolver(broken, catalog)(op, field, row.wire, read.id), undefined);
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields',
      path_org_id: 'org', path_site_id: 'site', allowLiveLookups: true };
    const result = await methods[row.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'other' }),
      helpers: { httpRequest: async (req: any) => {
        assert.equal(req.method, 'GET');
        assert.equal(req.url, 'https://api.eu.mist.com' + read.path.replace('{org_id}', 'org').replace('{site_id}', 'site'));
        return { statusCode: 200, headers: {}, body: [0, 935, 935, '123', 1.5, null, Number.MAX_SAFE_INTEGER + 1]
          .map(mfg_company_id => ({ mfg_company_id, name: 'SECRET' })) };
      } },
    } as any);
    assert.deepEqual(scopedLabels(result.results).map(r => [r.name, r.value]), [['0', '0'], ['935', '935']]);
  }
});
