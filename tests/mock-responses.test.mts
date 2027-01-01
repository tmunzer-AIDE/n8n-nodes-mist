import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { generateMocks } from '../scripts/mock-responses.mjs';
import { mockResult } from '../lib/mock.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import coverage from '../generated/mock-coverage.json' with { type: 'json' };
import demo from '../examples/mock-responses.local.json' with { type: 'json' };

const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const node = new Mist();

test('mock coverage is exhaustive and distinguishes files, status, examples and schemas', () => {
  assert.deepEqual(coverage.map(r => r.operation), catalog.operations.map(o => o.id));
  const counts = Object.groupBy(coverage, row => row.source);
  assert.deepEqual(Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v!.length])), {
    'File metadata': 7, 'Status only': 266, 'Example + schema': 697, Schema: 123,
  });
  assert.throws(() => mockResult('unknown', { response: 'object' }), /Missing Preview/);
  const sites = mockResult('listOrgSites', { response: 'array' }).records;
  assert.equal(new Set(sites.map(r => r.id)).size, 3);
  assert.deepEqual(sites.map(r => r.name), ['Paris Office', 'Lyon Office', 'Lille Office']);
  assert.ok(mockResult('showSiteDeviceArpTable', { response: 'object' }).records[0].session);
});

test('native normalization preserves the default request preview and explicit full mock response', () => {
  const step = demo.nodes.find(n => n.name === 'Client Counts')!;
  const normalize = (params: any, defaults: boolean) =>
    NodeHelpers.getNodeParameters(node.description.properties, params, defaults, false, step, node.description);
  const saved = (params: any) => normalize(normalize(params, false), true);
  assert.equal(saved(step.parameters).outputMode, 'full');
  const legacy = saved({ ...step.parameters, previewOutput: undefined });
  assert.equal(legacy.previewOutput, 'request');
  assert.equal(legacy.outputMode, undefined);
  const live = saved({ ...step.parameters, executionMode: 'request' });
  assert.equal(live.previewOutput, undefined);
  assert.equal(live.outputMode, 'full');
});

test('mock synthesis ignores raw identifiers, credentials, private text and dynamic keys', () => {
  const op = { id: 'test', path: '/test', method: 'GET', api: { response: 'object' } };
  const schema = { type: 'object', properties: {
    id: { type: 'string', format: 'uuid' }, password: { type: 'string' }, notes: { type: 'string' },
    write: { type: 'string', writeOnly: true }, nested: { type: 'object', additionalProperties: { type: 'string' } },
    enabled: { type: 'boolean' }, count: { type: 'integer', minimum: 25 }, choice: { type: 'string', enum: ['a','b'] },
  } };
  const example = { id: 'PRIVATE', password: 'PRIVATE', notes: 'PRIVATE', write: 'PRIVATE', nested: { PRIVATE: 'PRIVATE' }, enabled: false };
  const spec = { paths: { '/test': { get: { responses: { 201: { content: { 'application/json': { schema, example } } } } } } } };
  const build = (rules = {}) => generateMocks(spec, { operations: [op] }, rules);
  const result = build();
  assert.deepEqual(result, build());
  assert.ok(!JSON.stringify(result).includes('PRIVATE'));
  const { statusCode, body } = result.mocks.test;
  assert.equal(statusCode, 201);
  assert.equal(body.password, '[REDACTED]');
  assert.equal(body.write, undefined);
  assert.equal(body.enabled, false);
  assert.equal(body.count, 25);
  assert.equal(body.choice, 'a');
  assert.throws(() => build({ operations: { unknown: {} } }), /Unused/);
  assert.throws(() => build({ operations: { test: { example: 'bad', reason: 'wrong' } } }), /Invalid/);
});

test('mock mode never reads an upload or dispatches and stays independent of user input', async () => {
  const op = catalog.operations.find(o => o.id === 'addSiteDeviceImage')!;
  const params: any = { operation: op.id, scope: op.scope, resource: op.resource, previewOutput: 'mock',
    path_site_id: '50000000-0000-4000-8000-000000000219', path_device_id: '50000000-0000-4000-8000-000000000219', path_image_number: 1, body: {} };
  const run = () => node.execute.call({
    getInputData: () => [{ json: {} }, { json: {} }], getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'private-token' }),
    getNodeParameter: (key: string, _: number, fallback: unknown) => params[key] ?? fallback,
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: new Proxy({}, { get: () => assert.fail('Unexpected use of n8n helpers') }),
  } as any);
  const [results] = await run();
  assert.deepEqual(results.map(r => r.pairedItem), [{ item: 0 }, { item: 1 }]);
  assert.ok(!JSON.stringify(results).includes('private-'));
  assert.ok(!JSON.stringify(results).includes(params.path_site_id));
  params.previewOutput = 'unknown';
  await assert.rejects(run(), /Preview Output/);
});

function simulate(id: string, path: string, query = {}, body?: unknown) {
  const op = catalog.operations.find(o => o.id === id)!;
  return mockResult(id, op.api, { method: op.method, url: 'https://api.eu.mist.com/api/v1/' + path, query, body });
}

test('collection rows link to matching detail variants and stay isolated across requests', () => {
  const list = simulate('listSiteDevices', 'sites/alpha/devices', { type: 'switch' });
  assert.equal(list.records.length, 1);
  const [device] = list.records;
  assert.equal(device.site_id, 'alpha');
  const [detail] = simulate('getSiteDevice', 'sites/bravo/devices/' + device.id).records;
  assert.equal(detail.type, 'switch');
  assert.equal(detail.id, device.id);
  assert.equal(detail.name, device.name);
  assert.equal(detail.site_id, 'bravo');
  assert.equal(device.site_id, 'alpha');
  assert.equal(simulate('listSiteDevices', 'sites/alpha/devices', { name: 'absent' }).records.length, 0);
  assert.equal(simulate('listSiteDevices', 'sites/alpha/devices', { type: 'all' }).records.length, 3);
  assert.equal(simulate('getSiteInfo', 'sites/a%2Fb%20c').records[0].id, 'a/b c');
  const setting = simulate('getSiteSetting', 'sites/test/setting').records[0];
  assert.equal(setting.site_id, 'test');
  assert.notEqual(setting.id, 'test');
});

test('sample pagination, headers, count grouping and full metadata agree', () => {
  const page = simulate('listOrgSites', 'orgs/demo/sites', { page: 2, limit: 1 });
  assert.equal(page.records[0].name, 'Lyon Office');
  assert.equal(page.records[0].org_id, 'demo');
  assert.equal(page.pages[0].headers['x-page-total'], '3');
  assert.equal(page.pages[0].headers['x-page-page'], '2');
  assert.equal(page.complete, false);
  assert.deepEqual(page.pages[0].body, page.records);
  const count = simulate('countOrgNacClients', 'orgs/demo/nac_clients/count', { start: '100', end: '200', distinct: 'ssid', limit: 1 });
  assert.deepEqual(count.pages[0].body, { results: count.records, start: 100, end: 200, total: 3, distinct: 'ssid', limit: 1 });
  assert.equal(count.records.length, 1);
  assert.ok(count.records[0].ssid);
  assert.equal(count.records[0].type, undefined);
});

test('only shared safe scalars influence deterministic create IDs and nested updates', () => {
  const create = (name: string, secret: string) => simulate('createOrgSite', 'orgs/demo/sites', {},
    { name, secret, id: 'foreign', org_id: 'foreign', notes: secret, latlng: { lat: 0, lng: 1 } }).records[0];
  const site = create('Office', 'sensitive');
  assert.equal(site.org_id, 'demo');
  assert.equal(site.name, 'Office');
  assert.equal((site.latlng as any).lat, 0);
  assert.ok(!JSON.stringify(site).includes('sensitive'));
  assert.notEqual(site.id, 'foreign');
  assert.deepEqual(site, create('Office', 'other'));
  assert.notEqual(site.id, create('Branch', 'other').id);
  const update = (vlan_id: unknown) => simulate('updateSiteWlan', 'sites/site/wlans/wlan', {}, {
    id: 'foreign', site_id: 'foreign', ssid: 'Lab', enabled: false, vlan_id,
    auth: { type: 'open', eap_reauth: false, psk: 'sensitive' },
    auth_servers: [{ secret: 'sensitive' }], custom: { name: 'sensitive' },
  }).records[0];
  const row = update(null);
  assert.equal(row.id, 'wlan');
  assert.equal(row.site_id, 'site');
  assert.equal(row.enabled, false);
  assert.equal(row.ssid, 'Lab');
  assert.equal(row.vlan_id, null);
  assert.equal((row.auth as any).eap_reauth, false);
  assert.ok(!JSON.stringify(row).includes('sensitive'));
  assert.equal(update(42).vlan_id, 42);
  assert.notEqual(update(9999).vlan_id, 9999);
  assert.notEqual(update({ name: 'sensitive' }).vlan_id, 'sensitive');
});

test('all reviewed discoveries and E911 fixtures survive n8n parameter normalization', async () => {
  const verify = createRequire(import.meta.url)('./smoke/verify-mock-bindings.cjs');
  assert.equal(await verify(node, catalog), 67);
  assert.equal(coverage.filter(row => row.inputs.length).length, 612);
});

test('MAC projection rejects invalid lists and never merges nested input objects', () => {
  const request = (nodes: unknown[]) => simulate('createSiteDeviceHaCluster', 'sites/a/devices/b/ha', {}, { nodes }).records[0];
  const mac = '020000009999';
  assert.deepEqual(request([{ mac, secret: 'private' }]), { nodes: [{ mac }] });
  const fallback = mockResult('createSiteDeviceHaCluster', { response: 'object' }).records[0];
  for (const nodes of [[], [{ mac: 'private' }], [{ mac }, { mac }], [{ mac }, { mac: '020000009998' }, { mac: '020000009997' }]])
    assert.deepEqual(request(nodes), fallback);
  assert.notEqual(simulate('getSiteGuestAuthorization', 'sites/a/guests/bad-mac').records[0].mac, 'bad-mac');
  assert.notEqual(simulate('cloneOrg', 'orgs/source/clone', {}, { name: 'Clone' }).records[0].id, 'source');
});

test('object metadata remains bounded, preserves nesting and ignores unsupported representations', () => {
  const analytics = (query: object) => simulate('getOrgSitesSle', 'orgs/o/insights/sites-sle', query);
  const first = analytics({ page: 1, limit: 1, interval: '1d', start: '0' });
  assert.equal(first.complete, false);
  assert.equal(first.records[0].start, 0);
  assert.equal(first.records[0].interval, 86400);
  assert.deepEqual(analytics({ page: 9, limit: 1 }).records[0].results, []);
  assert.deepEqual(analytics({ interval: 'never', start: 'bogus' }), analytics({}));
  assert.equal((analytics({}).records[0].results as unknown[]).length, 3);
  assert.deepEqual(simulate('listSiteDiscoveredSwitchesMetrics', 'sites/a/stats/discovered_switches/metrics', { threshold: 'Infinity' }).records,
    mockResult('listSiteDiscoveredSwitchesMetrics', { response: 'object' }).records);
});

test('enum projection uses a unique shared reference and report state exceptions require valid enum values', () => {
  const op = { id: 'renamed', method: 'GET', path: '/test', api: { response: 'object' },
    parameters: [{ in: 'query', name: 'provider', schema: { type: 'string', enum: ['a','b'] } }] };
  const shared = { $ref: '#/components/schemas/provider' };
  const properties: any = { flavor: shared, status: { type: 'string', enum: ['ok'] } };
  const spec = { components: { schemas: { provider: op.parameters[0].schema } },
    paths: { '/test': { get: { parameters: [{ in: 'query', name: 'provider', schema: shared }],
      responses: { 200: { content: { 'application/json': { schema: { type: 'object', properties } } } } } } } } };
  const build = (rules = {}) => generateMocks(spec, { operations: [op] }, rules);
  assert.deepEqual(build().coverage[0].inputs, ['query.provider → flavor']);
  properties.ambiguous = shared;
  assert.deepEqual(build().coverage[0].inputs, []);
  assert.throws(() => build({ operations: { renamed: { reason: 'test', status: 'invalid' } } }), /Invalid mock status/);
});

test('reviewed rules are selected by method and schema, and reject drift, collisions and unused selectors', () => {
  const operation = { id: 'renamed', method: 'GET', path: '/devices/{device_mac}', api: { response: 'object' },
    parameters: [{ name: 'device_mac', in: 'path', required: true, schema: { type: 'string', pattern: '^[0-9a-fA-F]{12}$' } }] };
  const schema = { type: 'object', properties: { mac: { type: 'string', writeOnly: false } } };
  const spec = { components: { schemas: { example: schema } }, paths: { [operation.path]: { get: {
    responses: { 200: { content: { 'application/json': { schema: { $ref: '#/components/schemas/example' } } } } } } } } };
  const rule = { reason: 'top-level only', methods: ['GET'], responses: ['example'] };
  const build = (policies: any) => generateMocks(spec, { operations: [operation] }, { policies });
  assert.deepEqual(build({ deviceMac: rule }).coverage[0].inputs, ['path.device_mac → mac']);
  assert.throws(() => build({ deviceMac: rule, other: rule }), /Ambiguous/);
  assert.throws(() => build({ deviceMac: { ...rule, methods: ['POST'] } }), /Unused/);
  schema.properties.mac.writeOnly = true;
  assert.throws(() => build({ deviceMac: rule }), /Invalid mock policy/);
});

test('reviewed projections reject malformed and oversized inputs without leaking unapproved fields', () => {
  const pins = JSON.parse('{"__proto__":1,"A1":true,"A2":0,"DO":1,"DI1":1,"A3":"1"}');
  const write = (id: string, body: unknown) => simulate(id, 'orgs/demo/setting', {}, body).records[0];
  assert.deepEqual(write('setSiteDeviceIotPort', pins), { A2: 0, DO: 1 });
  const malicious = 'https://private.example.test/path';
  const network = write('udpateOrgAtpAllowedList', { domains: [{ value: malicious }, { value: 'bad..test' }],
    ip: [{ value: '001.1.1.1' }, { value: '256.0.0.1' }, { value: '2001::bad::1' }] });
  assert.deepEqual(network, { domains: [], ip: [] });
  assert.notEqual(write('setupOrgJseIntegration', { cloud_name: malicious }).cloud_name, malicious);
  assert.notEqual(write('setOrgCustomBucket', { bucket: '192.0.2.1' }).bucket, '192.0.2.1');
  assert.deepEqual(write('bulkAssignSiteApsToMap', { macs: ['__proto__'] }).moved, []);
  assert.deepEqual(write('applySiteAutoMapAssignment', { map_ids: ['bad'] }).accepted_maps, []);
  assert.deepEqual(write('updateOrgMultipleUserMacs', [{ id: 'bad' }]).updated, []);
  assert.deepEqual(write('udpateOrgAtpBlockedList', { domains: Array(101).fill({ value: 'demo.example' }) }).domains, []);
  assert.equal(simulate('listOrgTickets', 'orgs/demo/tickets', { start: '1800000000' }).records.length, 0);
});

test('recording identity follows the selected site and target without consuming stale fields', () => {
  const create = (site: string, extra = {}) => simulate('startSiteRecording', 'sites/' + site + '/rfdiags', {},
    { name: 'Lab', type: 'asset', mac: '020000009999', duration: 35, ...extra }).records[0];
  const row = create('a');
  assert.equal(row.mac, '020000009999');
  assert.equal(row.client_name, undefined);
  assert.equal(row.sdkclient_id, undefined);
  assert.deepEqual(row, create('a', { sdkclient_id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', note: 'hidden' }));
  assert.notEqual(row.id, create('b').id);
  assert.notEqual(row.id, create('a', { mac: '020000009998' }).id);
  assert.equal(simulate('getSiteRfdiagRecording', 'sites/a/rfdiags/' + row.id).records[0].id, row.id);
});
