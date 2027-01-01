import payloads from '../nodes/Mist/generated/payloads.json' with { type:'json' };
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { createPreview } from '../lib/preview.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { attachReferences } from '../scripts/object-references.mjs';
const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: 'default-org' };
const locator = (value: unknown, mode = 'list') => ({ __rl: true, mode, value, cachedResultName: 'LOOKUP_LABEL_NOT_PAYLOAD_DATA' });
const selection = (ids: unknown[]) => ({ selection: { ids } });
const references = catalog.operations.flatMap(operation => [
  ...(operation.bodyEditor?.fields ?? []).filter(field => field.reference).map(field => ({ operation, field, location: 'body' })),
  ...operation.parameters.filter(parameter => parameter.in === 'query' && parameter.reference).map(field => ({ operation, field, location: 'query' })),
]);
function parameters(operation: any): Record<string, any> {
  const value: Record<string, any> = { scope: operation.scope, resource: operation.resource, operation: operation.id, executionMode: 'preview', bodyMode: 'fields' };
  for (const field of operation.parameters.filter((field: any) => field.in === 'path')) {
    const ids:Record<string,string> = { site_id:'50000000-0000-4000-8000-000000000212',org_id:'50000000-0000-4000-8000-000000000213',msp_id:'50000000-0000-4000-8000-000000000214' };
    const id = field.schema.format === 'uuid' ? ids[field.name] ?? '50000000-0000-4000-8000-000000000224' :
      field.schema.pattern ? '020000000001' : field.schema.enum?.[0] ?? `selected-${field.name}`;
    value[`path_${field.name}`] = operation.lookups?.[field.name] ? locator(id) : id;
  }
  for (const field of operation.parameters.filter((p: any) => p.in === 'query' && p.required && !p.reference))
    value['query_' + field.name] = field.schema.examples?.[0] ?? 'synthetic';
  for (const field of operation.bodyEditor?.fields.filter((field: any) => field.required) ?? []) {
    const schema = payloads[operation.id]['application/json']?.properties?.[field.name];
    const sample = '00000000-0000-4000-8000-000000000099';
    value[field.parameter] = schema?.format === 'uuid' ? sample : schema?.items?.format === 'uuid' ? [sample]
      : schema?.format === 'email' ? 'test@example.test' : field.encoding === 'rows' ? { entry: [{ role: 'read', scope: 'org' }] } : field.schema.enum?.[0] ?? (field.schema.type === 'array' ? ['synthetic'] : field.schema.type === 'integer' ? 1 : 'Synthetic name');
  }
  return value;
}
function withReference(entry: any, value: unknown) {
  if (entry.field.required) {
    const params = parameters(entry.operation);
    const condition = entry.field.reference.condition;
    if (condition) params[condition.parameter] = condition.equals;
    const key = entry.field.parameter;
    delete params[key];
    return { ...params, [key + '_useList']: true, [key + '_selection']: value };
  }
  const { condition, branch } = entry.field.reference;
  return { ...parameters(entry.operation), ...(condition && { [condition.parameter]: [condition.equals].flat()[0] }), [entry.location === 'body' ? entry.operation.bodyEditor.collection : 'queryParameters']: { ...(branch && { [branch.field]: branch.values[0] }), [entry.field.reference.inputName]: value } };
}
function output(entry: any, value: unknown) {
  const request = createPreview(catalog, value as any, credentials).request;
  return entry.location === 'body' ? (request.body as any) : request.query;
}

test('all body/query reference types survive the native save/load round trip with raw inputs unchanged', () => {
  const description = new Mist().description;
  for (const entry of references) {
    const reference = entry.field.reference!;
    const [chosen, first, second, existing] = [1,2,3,4].map(i => '00000000-0000-4000-8000-00000000000' + i);
    const numeric = reference.wire === 'integer';
    const input = numeric ? locator('20') : reference.lookupOnly ? { selection: { lookupParent: locator('lookup-only'), id: locator(chosen) } }
      : reference.multiple ? selection([locator(first), locator(second, 'id')]) : locator(chosen);
    const values = withReference(entry, input);
    const polygon=(entry.operation as any).creationReference?.polygon;
    const geometry=polygon?{[polygon.field]:{entry:entry.operation.payload.examples[0].value[polygon.field]}}:{};
    if(polygon)Object.assign(values[entry.operation.bodyEditor.collection],geometry);
    const saved = NodeHelpers.getNodeParameters(description.properties, values, false, false, { typeVersion: 1 }, description);
    const loaded = NodeHelpers.getNodeParameters(description.properties, saved, true, false, { typeVersion: 1 }, description);
    const expected = numeric ? 20 : reference.multiple ? reference.wire === 'csv' ? [first, second].join(',') : [first, second] : reference.wire === 'array' ? [chosen] : chosen;
    assert.deepEqual(output(entry, loaded)[entry.field.name], expected, `${entry.operation.id}.${entry.field.name}`);
    assert.ok(!JSON.stringify(output(entry, loaded)).includes('LOOKUP_LABEL'));
    const original = numeric ? 0 : reference.wire === 'array' ? [existing] : existing;
    const collection = entry.location === 'body' ? entry.operation.bodyEditor!.collection : 'queryParameters';
    const rawValues = entry.field.required ? { ...parameters(entry.operation), [entry.field.parameter]: original } : { ...parameters(entry.operation), [collection]: { ...geometry,[entry.field.name]: original } };
    const rawSaved = NodeHelpers.getNodeParameters(description.properties, rawValues, false, false, { typeVersion: 1 }, description);
    const rawLoaded = NodeHelpers.getNodeParameters(description.properties, rawSaved, true, false, { typeVersion: 1 }, description);
    assert.deepEqual(output(entry, rawLoaded)[entry.field.name], original);
    if (entry.field.required) {
      assert.throws(() => output(entry, { ...values, [entry.field.parameter]: original }), /choose either/);
      if (reference.multiple) assert.throws(() => output(entry, withReference(entry, selection([]))), /at least one/);
      continue;
    }
    const omitted = parameters(entry.operation);
    if (entry.operation.id === 'troubleshootOrg') {
      assert.throws(() => output(entry, omitted), /Query.mac or Query.site_id/);
      omitted.queryParameters = { mac:'020000000001' };
    }
    if (entry.operation.id === 'initiateSiteAnalyzeSpectrum') {
      assert.throws(() => output(entry, omitted), /device_id is required when device_ids is omitted/);
      omitted[collection] = entry.field.name === 'device_id' ? { device_ids:[existing] } : { device_id:existing };
    }
    assert.equal(Object.hasOwn(output(entry, omitted), entry.field.name), false);
    assert.throws(() => output(entry, { ...values, [collection]: { [entry.field.name]: original, [reference.inputName]: input } }), /choose either/);
  }
});

test('nullable body selectors distinguish explicit null, blank values and omission without changing JSON', () => {
  for (const entry of references.filter(entry => entry.location === 'body' && entry.field.reference!.nullable)) {
    const ref = entry.field.reference!;
    for (const value of (ref.multiple ? [null] : [null, locator(null, 'id')])) assert.equal(output(entry, withReference(entry, value))[entry.field.name], null);
    for (const value of ['', locator(''), locator(false), { value: 'missing-marker' }]) assert.throws(() => output(entry, withReference(entry, ref.multiple ? selection([value]) : value)), /select a resource/);
    const body = { ...output(entry, parameters(entry.operation)), [entry.field.name]: null };
    assert.deepEqual(createPreview(catalog, { ...withReference(entry, locator('ignored')), bodyMode: 'json', body }, credentials).request.body, body);
    if (entry.field.reviewed) assert.throws(() => createPreview(catalog, { ...parameters(entry.operation), bodyMode: 'json', body: { ...body, [entry.field.name]: locator('not-a-wire-value') } }, credentials), /must be/);
  }
  const zone = references.find(entry => entry.field.name === 'zone_id')!;
  assert.throws(() => output(zone, withReference(zone, locator(null))), /select a resource/);
});

test('multi-value query controls serialize documented CSV only and reject empty or malformed selections', () => {
  for (const entry of references.filter(entry => entry.field.reference!.wire === 'csv')) {
    const input = withReference(entry, selection([locator('50000000-0000-4000-8000-000000000215'), '50000000-0000-4000-8000-000000000216']));
    assert.equal(output(entry, input)[entry.field.name], '50000000-0000-4000-8000-000000000215,50000000-0000-4000-8000-000000000216');
    for (const invalid of [{}, selection([]), selection([locator('')]), selection(['one,two']), selection([null]), selection(null as any)]) assert.throws(() => output(entry, withReference(entry, invalid)), /Query\./);
    const raw = { [entry.field.name]: '50000000-0000-4000-8000-000000000231,50000000-0000-4000-8000-000000000232' };
    if (entry.operation.parameters.some(p => p.name === 'limit')) raw.limit = 0;
    assert.deepEqual(output(entry, { ...parameters(entry.operation), queryParameters: raw }), raw);
  }
});

test('every new lookup follows the owning action context and retains Preview opt-in and safe projections', async () => {
  const node = new Mist();
  for (const entry of references) {
    const reference = entry.field.reference!;
    const definition = catalog.resourceLookups.find(definition => definition.lookupId === reference.lookup)!;
    if (definition.modelFilter || ['resolved', 'conditional', 'dependent', 'statistics', 'observed', 'currentScalar', 'pathId', 'destination'].includes(definition.kind)) continue; // Covered with multi-step responses in parent-resolution.test.mts
    const value = parameters(entry.operation);
    if (reference.condition) value[reference.condition.parameter] = [reference.condition.equals].flat()[0];
    const urls: string[] = [];
    const context = { getCredentials: async () => credentials, getNodeParameter: (name: string, fallback: unknown) => value[name] ?? fallback, helpers: { httpRequest: async (options: any) => {
      urls.push(options.url);
      assert.equal(options.method, 'GET');
      if (reference.context === 'siteOrganization' && urls.length === 1) return { statusCode: 200, headers: {}, body: { id: '50000000-0000-4000-8000-000000000212', org_id: 'actual-site-org' } };
      const parent = reference.context === 'pathMsp' ? '50000000-0000-4000-8000-000000000214' : reference.context === 'pathSite' ? '50000000-0000-4000-8000-000000000212' : reference.context === 'siteOrganization' ? 'actual-site-org' : '50000000-0000-4000-8000-000000000213';
      const expected = definition.path!.replace(/\{[^}]+\}/g, encodeURIComponent(parent));
      assert.equal(options.url, `https://${credentials.cloud}${expected}`);
      const rows = [{ [definition.identifier!]: 'chosen', type: definition.filterType, name: 'Matching name', [definition.parents[0]]: parent, secret: 'SECRET_NEVER_A_LABEL' }];
      return { statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' },
        body: definition.collection ? { [definition.collection]: rows } : definition.response === 'results' ? { results: rows, total: 1 } : rows };
    } } };
    const method = node.methods.listSearch[reference.lookup];
    await assert.rejects(method.call(context as any, 'matching'), /Enable Load Resource Lists/);
    assert.equal(urls.length, 0);
    value.allowLiveLookups = true;
    const result = await method.call(context as any, 'chosen');
    assert.equal(result.results[0].value, 'chosen');
    assert.ok(!JSON.stringify(result).includes('SECRET_NEVER_A_LABEL'));
    assert.equal(urls.length, reference.context === 'siteOrganization' ? 2 : 1);
  }
});

test('query selectors appear in Preview parameters and native API filters, with requests preserving IDs on every page/item', async () => {
  const operation = catalog.operations.find(operation => operation.id === 'listSiteMaps')!;
  const field = operation.parameters.find(field => field.name === 'mapstack_id')!;
  const reference = field.reference!;
  const description = new Mist().description;
  for (const executionMode of ['preview', 'request']) {
    const visible = description.properties.filter(property => NodeHelpers.displayParameter({ ...parameters(operation), executionMode }, property, { typeVersion: 1 }, description));
    const collection = visible.find(property => property.name === (executionMode === 'preview' ? 'queryParameters' : 'apiFilters'))!;
    assert.ok(collection.options!.some(option => option.name === reference.inputName));
    assert.ok(collection.options!.some(option => option.name === field.name));
  }
  const requests: any[] = [];
  const [items] = await new Mist().execute.call({
    getInputData: () => [{ json: {} }, { json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, index: number, fallback: unknown) => ({ ...parameters(operation), executionMode: 'request', returnAll: true, apiFilters: { [reference.inputName]: locator(['50000000-0000-4000-8000-000000000217','50000000-0000-4000-8000-000000000218'][index]) } } as any)[name] ?? fallback,
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: async (options: any) => {
      requests.push(options);
      const page = Number(options.qs.page);
      return { statusCode: 200, headers: { 'X-Page-Total': '2', 'X-Page-Limit': '1', 'X-Page-Page': String(page) }, body: [{ id: `${options.qs.mapstack_id}-map-${page}` }] };
    } },
  } as any);
  assert.deepEqual(requests.map(request => request.qs.mapstack_id), ['50000000-0000-4000-8000-000000000217', '50000000-0000-4000-8000-000000000217', '50000000-0000-4000-8000-000000000218', '50000000-0000-4000-8000-000000000218']);
  assert.deepEqual(items.map(item => item.pairedItem), [{ item: 0 }, { item: 0 }, { item: 1 }, { item: 1 }]);
  assert.equal(new Set(items.map(item => item.json.id)).size, 4);
});

test('query actions remain unsent previews, and invalid alias errors redact tokens', async () => {
  for (const operation of catalog.operations.filter(operation => operation.parameters.some(parameter => parameter.reference))) {
    const field = operation.parameters.find(parameter => parameter.reference)!;
    const value = withReference({ operation, field, location: 'query' }, field.reference!.multiple ? selection([locator('50000000-0000-4000-8000-000000000200')]) : locator(field.reference!.wire === 'integer' ? '20' : '50000000-0000-4000-8000-000000000200'));
    const run = (extra: object) => new Mist().execute.call({ getInputData: () => [{ json: {} }], getCredentials: async () => credentials, getNodeParameter: (name: string, _index: number, fallback: unknown) => ({ ...value, ...extra } as any)[name] ?? fallback, continueOnFail: () => true, getNode: () => ({ name: 'Mist', typeVersion: 1 }), helpers: { httpRequest: async () => assert.fail('Preview must not send requests') } } as any);
    assert.equal((await run({}))[0][0].json.sentToMist, false);
    assert.ok(operation.api);
    const [errors] = await run({ queryParameters: { [credentials.token]: 'invalid' } });
    assert.ok(!JSON.stringify(errors).includes(credentials.token));
  }
});

test('reference generation rejects query serialization, required input and parent/schema drift', async () => {
  const overrides = { query: { listSiteMaps: { mapstack_id: { operationId: 'listSiteMapStacks', parameter: 'mapstack_id', context: 'pathSite', wire: 'scalar' } } } };
  for (const variant of ['csv', 'required', 'nullable', 'parent', 'enum']) {
    const copy: any = structuredClone(catalog);
    const mappings = structuredClone(overrides);
    const field = copy.operations.find((operation: any) => operation.id === 'listSiteMaps').parameters.find((field: any) => field.name === 'mapstack_id');
    if (variant === 'csv') mappings.query.listSiteMaps.mapstack_id.wire = 'csv';
    if (variant === 'required') field.required = true;
    if (variant === 'nullable') field.schema.type = ['string', 'null'];
    if (variant === 'parent') mappings.query.listSiteMaps.mapstack_id.context = 'pathOrganization';
    if (variant === 'enum') field.schema.enum = ['fixed'];
    assert.throws(() => attachReferences(copy, [{ id: 'listSiteMaps', location: 'query', path: 'mapstack_id', mapping: mappings.query.listSiteMaps.mapstack_id }]), /reference/i);
  }
});

test('MSP membership uses manual IDs for assign even when a hidden list switch stays enabled', async () => {
  const node = new Mist();
  const operation = catalog.operations.find(o => o.id === 'manageMspOrgs')!;
  const field = operation.bodyEditor!.fields.find(f => f.name === 'org_ids')!;
  const raw = field.parameter, toggle = raw + '_useList', selected = raw + '_selection';
  const driver = field.reference!.condition!.parameter;
  const values = { ...parameters(operation), [raw]: ['outside'], [toggle]: true, [selected]: selection([locator('managed')]) };
  for (const op of ['assign', 'unassign']) {
    for (const enabled of [false, true]) {
      const current = { ...values, [driver]: op, [toggle]: enabled };
      const visible = node.description.properties.filter(p => NodeHelpers.displayParameter(current, p, { typeVersion: 1 }, node.description));
      assert.equal(visible.some(p => p.name === toggle), op === 'unassign');
      assert.deepEqual(visible.filter(p => [raw, selected].includes(p.name)).map(p => p.name), [op === 'unassign' && enabled ? selected : raw]);
    }
  }
  const method = node.methods.listSearch[field.reference!.lookup];
  await assert.rejects(method.call({
    getNodeParameter: (key: string) => key === 'allowLiveLookups' ? true : values[key],
    getCredentials: () => assert.fail('Manual entry must not access credentials'),
    helpers: { httpRequest: () => assert.fail('Manual entry must not read the managed list') },
  } as any), /manually/);
  const items = [values, { ...values, [driver]: 'unassign' }];
  const [results] = await node.execute.call({
    getInputData: () => items.map(() => ({ json: {} })),
    getNodeParameter: (name: string, index: number, fallback: unknown) => items[index][name] ?? fallback,
    getCredentials: async () => credentials, getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: () => assert.fail('Preview must stay offline') },
  } as any);
  assert.deepEqual(results.map((item: any) => item.json.request.body), [
    { op: 'assign', org_ids: ['outside'] }, { op: 'unassign', org_ids: ['managed'] },
  ]);
  assert.throws(() => createPreview(catalog, { ...values, [driver]: 'assign' }, credentials), /manually/);
  assert.deepEqual(createPreview(catalog, { ...values, bodyMode: 'json', body: { op: 'assign', org_ids: ['json-id'] } }, credentials).request.body,
    { op: 'assign', org_ids: ['json-id'] });
});

test('zone session lists follow the active filter container and reject inactive scopes before transport', async () => {
  const entries = references.filter(entry => entry.field.reference?.branch);
  assert.deepEqual(entries.map(e => e.operation.id).sort(), ['countSiteZoneSessions', 'searchSiteZoneSessions']);
  for (const entry of entries) {
    const method = new Mist().methods.listSearch[entry.field.reference!.lookup];
    const value = { ...parameters(entry.operation), allowLiveLookups: true } as Record<string, any>;
    let calls = 0;
    const run = () => method.call({
      getCredentials: async () => credentials,
      getNodeParameter: (key: string, fallback: unknown) => value[key] ?? fallback,
      helpers: { httpRequest: async ({ url }: { url: string }) => {
        calls++;
        assert.equal(new URL(url).pathname, '/api/v1/sites/50000000-0000-4000-8000-000000000212/' + expected);
        return { statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' },
          body: [{ id: 'chosen', site_id: '50000000-0000-4000-8000-000000000212' }] };
      } },
    } as any);
    let expected = '';
    for (const mode of ['preview', 'request']) {
      value.executionMode = mode;
      const active = mode === 'request' && entry.operation.api.pagination ? 'apiFilters' : 'queryParameters';
      value.queryParameters = value.apiFilters = { scope: 'site' };
      for (const scope of ['map', 'zone', 'rssizone']) {
        expected = scope + 's';
        value[active] = { scope };
        assert.deepEqual((await run()).results.map(r => r.value), ['chosen']);
      }
      value[active] = { scope: 'site' };
      await assert.rejects(run(), /Choose scope first/);
    }
    assert.equal(calls, 6);
    value.queryParameters = { scope: 'site', scope_id_selection: locator('stale') };
    assert.throws(() => output(entry, value), /choose scope first/);
    value.queryParameters = { scope_id: 'manual' };
    assert.equal(output(entry, value).scope_id, 'manual');
  }
});

test('amendment selections require unamend even if a saved selection remains', async () => {
  const entries = references.filter(entry => entry.field.name === 'amendment_id');
  assert.equal(entries.length, 2);
  for (const entry of entries) {
    const ref = entry.field.reference!;
    const value = withReference(entry, locator('00000000-0000-4000-8000-000000000003')) as Record<string, any>;
    assert.equal(output(entry, value).amendment_id, '00000000-0000-4000-8000-000000000003');
    value[ref.condition!.parameter] = 'move';
    value.allowLiveLookups = true;
    assert.throws(() => output(entry, value), /select unamend/);
    await assert.rejects(new Mist().methods.listSearch[ref.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => value[key] ?? fallback,
      helpers: { httpRequest: () => assert.fail('inactive amendment lookup') },
    } as any), /unless op is unamend/);
  }
});

test('subscription choices use subscription codes for the documented actions and exclude amendment history', async () => {
  const entries = references.filter(e => e.field.name === 'subscription_id');
  assert.equal(entries.length, 2);
  for (const entry of entries) {
    const ref = entry.field.reference!;
    const value: any = { ...withReference(entry, locator('SUB-42')), allowLiveLookups: true };
    const driver = ref.condition!.parameter;
    let calls = 0;
    const run = () => new Mist().methods.listSearch[ref.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => value[key] ?? fallback,
      getCredentials: async () => credentials,
      helpers: { httpRequest: async () => {
        calls++;
        return { statusCode: 200, headers: {}, body: {
          amendments: [{ id: 'history', subscription_id: 'old' }],
          licenses: [{ id: 'uuid', subscription_id: 'SUB-42', type: 'VNA' }, { id: 'other', subscription_id: 'SUB-42', type: 'VNA' }],
        } };
      } },
    } as any);
    for (const action of ['amend', 'annotate', 'delete']) {
      value[driver] = action;
      assert.deepEqual((await run()).results.map(r => r.value), ['SUB-42']);
      assert.equal(output(entry, value).subscription_id, 'SUB-42');
    }
    value[driver] = 'unamend';
    await assert.rejects(run(), /unless op/);
    assert.equal(calls, 3);
    assert.throws(() => output(entry, value), /subscription_id/);
  }
});
