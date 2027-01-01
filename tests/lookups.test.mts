import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import { searchResource, searchMsps, type ResourceLookup } from '../lib/lookups.ts';
import { addResourceLookups } from '../scripts/resource-lookups.mjs';
const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const definitions = catalog.resourceLookups as ResourceLookup[];
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: '50000000-0000-4000-8000-000000000061' };
const definitionFor = (operation: string, parameter: string) => definitions.find(definition => definition.lookupId === catalog.operations.find(op => op.id === operation)!.lookups?.[parameter])!;

test('every generated lookup is visible on its owning action, independently of API execution support', () => {
  const description = new Mist().description;
  for (const operation of catalog.operations) {
    const values = { scope: operation.scope, resource: operation.resource, operation: operation.id, executionMode: 'preview' };
    const visible = description.properties.filter(property => NodeHelpers.displayParameter(values, property, { typeVersion: 1 }, description));
    for (const [parameter, key] of Object.entries(operation.lookups ?? {})) {
      const field = visible.find(property => property.name === `path_${parameter}`)!;
      assert.equal(field.type, 'resourceLocator', `${operation.id}.${parameter}`);
      const mode = field.modes?.find(mode => mode.name === 'list');
      assert.equal(mode?.typeOptions?.searchListMethod, key);
      assert.equal(typeof new Mist().methods.listSearch[key as keyof Mist['methods']['listSearch']], 'function');
    }
    for (const parameter of ['org_id', 'site_id', 'device_id', 'map_id', 'wlan_id', 'webhook_id']) {
      if (operation.parameters.some(p => p.in === 'path' && p.name === parameter)) assert.ok(operation.lookups?.[parameter], `${operation.id}.${parameter}`);
    }
  }
  const write = catalog.operations.find(op => op.id === 'updateSiteWlan')!;
  assert.equal(write.api.confirm, true);
  assert.ok(write.lookups?.wlan_id);
});

test('every collection lookup uses its schema-checked path, all parents and a safe field projection', async () => {
  for (const definition of definitions.filter(definition => definition.kind === 'collection')) {
    const parents = Object.fromEntries(definition.parents.map(parent => [parent, `synthetic-${parent}/space value`]));
    let sent = 0;
    const result = await searchResource(async options => {
      sent++;
      if (definition.modelFilter && sent === 1) {
        assert.equal(options.url, 'https://' + credentials.cloud + definition.modelFilter.path);
        return { statusCode: 200, headers: {}, body: [{ type: definition.filterType, model: 'Synthetic model', [definition.modelFilter.capability]: true }] };
      }
      const expected = definition.path!.replace(/\{([^}]+)\}/g, (_match, name) => encodeURIComponent(parents[name]));
      assert.equal(options.url, `https://${credentials.cloud}${expected}`);
      const row = { ...parents, ...Object.fromEntries((definition.labels ?? []).map(field => [field, `Synthetic ${field}`])), [definition.identifier!]: 'chosen-id', secret: 'NEVER_RETURN_SECRET', passphrase: 'NEVER_RETURN_PSK', oauth2_client_secret: 'NEVER_RETURN_OAUTH' };
      if (definition.where) Object.assign(row, definition.where);
      if (definition.filterType) {
        assert.equal(options.qs?.type, definition.filterType);
        Object.assign(row, { type: definition.filterType });
      }
      return { statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' },
        body: definition.collection ? definition.collection.split('.').reduceRight<unknown>((value, key) => ({ [key]: value }), [row]) : definition.response === 'results' ? { results: [row], total: 1 } : [row] };
    }, credentials, definition, parents);
    assert.equal(sent, definition.modelFilter ? 2 : 1);
    assert.equal(result.results[0].value, 'chosen-id', definition.lookupId);
    assert.ok(!JSON.stringify(result).includes('NEVER_RETURN'), definition.lookupId);
  }
});

test('org/site collections stay distinct and devices can be searched by MAC or serial', async () => {
  assert.equal(definitionFor('updateOrgWlan', 'wlan_id').operationId, 'listOrgWlans');
  assert.equal(definitionFor('updateSiteWlan', 'wlan_id').operationId, 'listSiteWlans');
  const definition = definitionFor('updateSiteDevice', 'device_id');
  for (const filter of ['000001', 'TEST-SERIAL']) {
    const result = await searchResource(async () => ({ statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' }, body: [{ id: 'device', name: 'Reception', mac: '020000000001', serial: 'TEST-SERIAL', site_id: 'site' }] }), credentials, definition, { site_id: 'site' }, filter);
    assert.equal(result.results[0].value, 'device');
  }
});

test('missing parents, forged lookup definitions and mismatched response scopes cannot yield choices', async () => {
  const definition = definitionFor('updateSiteDevice', 'device_id');
  await assert.rejects(searchResource(async () => assert.fail('Missing parent must not send HTTP'), credentials, definition, {}), /Select site id/);
  await assert.rejects(searchResource(async () => assert.fail('Forged source must not send HTTP'), credentials, { ...definition, path: '/api/v1/other' }, { site_id: 'site' }), /generated resource lookup/);
  for (const row of [{ id: 'device', site_id: 'other' }, { name: 'No ID', site_id: 'site' }]) {
    await assert.rejects(searchResource(async () => ({ statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' }, body: [row] }), credentials, definition, { site_id: 'site' }), /scope|expected id/);
  }
});

test('Preview list reads require explicit opt-in and do not enable action execution', async () => {
  const node = new Mist();
  const operation = catalog.operations.find(op => op.id === 'updateSiteWlan')!;
  const key = operation.lookups!.wlan_id!;
  const params = { executionMode: 'preview', scope: operation.scope, resource: operation.resource, operation: operation.id, path_site_id: '50000000-0000-4000-8000-000000000200' };
  let requests = 0;
  const context = (allow: boolean) => ({
    getNodeParameter: (name: string, fallback: unknown) => name === 'allowLiveLookups' ? allow : (params as Record<string, unknown>)[name] ?? fallback,
    getCredentials: async () => credentials,
    helpers: { httpRequest: async () => { requests++; return { statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' }, body: [{ id: '50000000-0000-4000-8000-000000000203', ssid: 'Synthetic Wi-Fi', site_id: '50000000-0000-4000-8000-000000000200' }] }; } },
  });
  const method = node.methods.listSearch[key as keyof typeof node.methods.listSearch];
  await assert.rejects(method.call(context(false) as any), /Enable Load Resource Lists/);
  assert.equal(requests, 0);
  const result = await method.call(context(true) as any);
  assert.equal(result.results[0].value, '50000000-0000-4000-8000-000000000203');
  assert.equal(requests, 1);
  const [output] = await node.execute.call({
    getInputData: () => [{ json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, _index: number, fallback: unknown) => ({ ...params, allowLiveLookups: true, path_wlan_id: { __rl: true, mode: 'list', value: '50000000-0000-4000-8000-000000000203' }, body: '{"ssid":"Example"}' } as Record<string, unknown>)[name] ?? fallback,
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: async () => assert.fail('Preview execution must not send the write') },
  } as any);
  assert.equal(output[0].json.sentToMist, false);
});

test('resource IDs resolve consistently for legacy strings and locators on writes and nested objects', () => {
  for (const id of ['updateSiteWlan', 'updateSiteDevice', 'updateOrgWebhook', 'updateSiteMap']) {
    const operation = catalog.operations.find(op => op.id === id)!;
    assert.ok(operation, id);
    const params: Record<string, unknown> = { scope: operation.scope, resource: operation.resource, operation: operation.id, body: JSON.stringify(Object.fromEntries((operation.payload?.required ?? []).map(field => [field, 'Synthetic value']))) };
    for (const p of operation.parameters.filter(p => p.in === 'path')) params[`path_${p.name}`] = p.schema.format === 'uuid' ? '50000000-0000-4000-8000-000000000222' : p.schema.pattern ? '020000000001' : `synthetic-${p.name}`;
    if (id === 'updateSiteDevice') {
      assert.throws(() => createPreview(catalog, params, credentials), /Multiple matches/);
      params.body = JSON.stringify({ disable_eth1:false });
    }
    const legacy = createPreview(catalog, params, credentials);
    for (const p of Object.keys(operation.lookups ?? {})) params[`path_${p}`] = { __rl: true, mode: 'list', value: params[`path_${p}`] };
    assert.equal(createPreview(catalog, params, credentials).request.url, legacy.request.url);
  }
});

test('MSP choices use actual MSP privileges and search by name', async () => {
  const result = await searchMsps(async () => ({ statusCode: 200, headers: {}, body: { privileges: [{ scope: 'org', org_id: 'org', name: 'Organization' }, { scope: 'msp', msp_id: 'msp', name: 'Synthetic MSP' }] } }), credentials, 'synthetic');
  assert.deepEqual(result.results.map(choice => choice.value), ['msp']);
});

test('incomplete identity schemas and cursor collections remain direct inputs with explicit coverage reasons', () => {
  for (const mode of ['variants', 'cursor']) {
    const list = { id: 'listTestObjects', method: 'GET', path: '/api/v1/orgs/{org_id}/objects', parameters: [{ name: 'org_id', in: 'path', schema: {} }, ...(mode === 'cursor' ? [{ name: 'limit', in: 'query', schema: {} }] : [])] };
    const action = { id: 'getTestObject', method: 'GET', path: '/api/v1/orgs/{org_id}/objects/{object_id}', parameters: [{ name: 'org_id', in: 'path', schema: {} }, { name: 'object_id', in: 'path', schema: {} }] };
    const fakeCatalog: any = { operations: [list, action] };
    const spec = { paths: { [list.path]: { get: { responses: { '200': { content: { 'application/json': { schema: { type: 'array', items: mode === 'variants' ? { oneOf: [{ type: 'object', properties: { id: { type: 'string' } } }, { type: 'object', properties: { name: { type: 'string' } } }] } : { type: 'object', properties: { id: { type: 'string' } } } } } } } } } } } };
    const coverage = addResourceLookups(spec, fakeCatalog, { fallbacks: {} });
    assert.equal(coverage.find(entry => entry.parameter === 'object_id')!.covered, 0);
    assert.match(coverage.find(entry => entry.parameter === 'object_id')!.reasons.join(' '), /identifier|pagination/);
  }
});

test('AP lists reject non-AP and untyped records even if a server ignores the filter', async () => {
  for (const definition of definitions.filter(d => d.parameter === 'ap_id')) {
    for (const type of ['switch', undefined]) {
      await assert.rejects(searchResource(async () => ({ statusCode: 200,
        headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' },
        body: [{ id: 'wrong', type }] }), credentials, definition, { site_id: 'site', org_id: 'org' }), /unexpected device type/);
    }
  }
});
