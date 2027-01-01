import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import gaps from '../generated/object-reference-gaps.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import { observedResolver } from '../scripts/observed-values.mjs';

const actions = [
  'countOrgDevices', 'searchOrgDevices', 'countSiteDevices', 'searchSiteDevices',
  'countSiteMarvisConfigActions', 'searchSiteMarvisConfigActions', 'countSiteServicePathEvents',
  'searchSiteServicePathEvents', 'countSiteWanUsage', 'searchSiteWanUsage', 'countSiteWiredClients',
  'searchSiteWiredClients', 'searchOrgWiredClients', 'searchSiteSyntheticTest',
];
const bindings = coverage.filter(b => actions.includes(b.operation) && b.sourceType === 'Observed value');
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'default' };
const methods = new Mist().methods.listSearch;
const locator = (value: string) => ({ __rl: true, mode: 'list', value });
const operation = (id: string) => catalog.operations.find(o => o.id === id)!;

test('19 fields infer matching safe search contracts and retain explicit query serialization', () => {
  assert.equal(bindings.length, 19);
  assert.equal(new Set(bindings.map(b => b.operation)).size, 14);
  for (const binding of bindings) {
    const op = operation(binding.operation);
    const field = op.parameters.find(p => p.name === binding.field)!;
    const source = operation(binding.source);
    assert.equal(binding.origin, 'inferred');
    assert.equal(source.path, op.path.replace(/\/count$/, '/search'));
    assert.equal(binding.wire, binding.field === 'vlan_ids' ? 'integer' :
      ['searchOrgDevices', 'searchOrgWiredClients'].includes(op.id) ? 'csv' : 'scalar');
    const discover = (read: any) => observedResolver(spec, { operations: [read] })(op, field, binding.wire);
    assert.equal(discover(source).resolved.identifier, field.name);
    assert.equal(discover({ ...source, api: { ...source.api, confirm: true } }), undefined);
    assert.equal(discover({ ...source, parameters: source.parameters.filter(p => p.name !== 'limit') }), undefined);
  }
  assert.ok(gaps.some(g => g.operation === 'searchSiteServicePathEvents' && g.field === 'peer_port_id'));
});

function setup(action: string, key: string, results: any[]) {
  const op = operation(action);
  const ref = op.parameters.find(p => p.name === key)!.reference!;
  const params: any = { operation: op.id, resource: op.resource, scope: op.scope, allowLiveLookups: true,
    path_site_id: '50000000-0000-4000-8000-000000000200', path_org_id: '50000000-0000-4000-8000-000000000201', queryParameters: {} };
  const requests: any[] = [];
  const load = () => methods[ref.lookup].call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => credentials,
    helpers: { httpRequest: async (req: any) => {
      requests.push(req);
      return { statusCode: 200, headers: {}, body: { results, total: results.length } };
    } },
  } as any).then(list => list.results.map(r => r.value));
  const preview = (value: unknown) => createPreview(catalog, { ...params, queryParameters: {
    ...params.queryParameters, [ref.inputName]: value,
  } }, credentials).request.query;
  return { load, requests, preview, params };
}

test('LLDP uses the AP default, active site and API filters and preserves raw wildcard searches', async () => {
  const { load, requests, params, preview } = setup('searchOrgDevices', 'lldp_port_id', [
    { lldp_port_id: 'good', site_id: '50000000-0000-4000-8000-000000000222' }, { lldp_port_id: 'other', site_id: 'different' },
    { lldp_port_id: 'bad', type: 'switch', site_id: '50000000-0000-4000-8000-000000000222' },
  ]);
  params.executionMode = 'request';
  params.apiFilters = { site_id_selection: locator('50000000-0000-4000-8000-000000000222'), lldp_port_id: 'stale', limit: 1 };
  params.queryParameters = { type: 'switch' };
  assert.deepEqual(await load(), ['good']);
  assert.deepEqual(requests[0].qs, { type: 'ap', site_id: '50000000-0000-4000-8000-000000000222', limit: 100 });
  params.apiFilters.type = 'switch';
  await assert.rejects(load(), /type=ap/);
  assert.equal(requests.length, 1);
  assert.throws(() => preview({ selection: { ids: [locator('x')] } }), /type=ap/);
  params.queryParameters = { lldp_port_id: 'ge-0/0/*' };
  assert.equal(createPreview(catalog, params, credentials).request.query.lldp_port_id, 'ge-0/0/*');
});

test('wire types, paired ports, peer filters and malformed observations stay isolated', async () => {
  const vlan = setup('countSiteMarvisConfigActions', 'vlan_ids', [{ vlan_ids: [0, 10, '12', 1.5, 10, null] }, { vlan_ids: 99 }]);
  assert.deepEqual(await vlan.load(), ['0', '10']);
  assert.equal(vlan.requests[0].qs.limit, 100);
  assert.deepEqual(vlan.preview(locator('0')), { vlan_ids: 0 });
  for (const invalid of [' ', '1e2', '1.2', '42,43', '9007199254740992']) assert.throws(() => vlan.preview(locator(invalid)));
  const synthetic = setup('searchSiteSyntheticTest', 'vlan_id', [{ vlan_id: 0 }, { vlan_id: '1' }]);
  assert.deepEqual(await synthetic.load(), ['0']);
  assert.deepEqual(synthetic.preview(locator('10')), { vlan_id: '10' });
  const wired = setup('searchOrgWiredClients', 'port_id', [{ port_id: ['p1', 'p2'], device_mac_port: [
    { device_mac: '001122334455', port_id: 'p1' }, { device_mac: '001122334466', port_id: 'p2' },
  ] }, { port_id: ['p1', 'p3', 'bad,csv'] }]);
  wired.params.queryParameters = { mac: 'aabb*' };
  assert.deepEqual(await wired.load(), ['p1', 'p2', 'p3']);
  assert.equal(wired.requests[0].qs.mac, 'aabb*');
  wired.params.queryParameters = { device_mac: '00:11:22:33:44:55' };
  assert.deepEqual(await wired.load(), ['p1']);
  const wan = setup('searchSiteWanUsage', 'peer_port_id', [{ port_id: '50000000-0000-4000-8000-000000000222', peer_mac: 'aa', peer_port_id: 'peer' },
    { peer_mac: 'bb', peer_port_id: 'wrong' }]);
  wan.params.queryParameters = { peer_mac: 'aa' };
  assert.deepEqual(await wan.load(), ['peer']);
});

test('gap dispositions keep intentional exclusions out of the follow-up count', () => {
  const count = (kind: string) => gaps.filter(row => row.disposition === kind).length;
  assert.deepEqual(['existing', 'override', 'editor', 'manual', 'restricted', 'external', 'value'].map(count),
    [0, 0, 0, 16, 6, 113, 204]);
  assert.equal(count('review'),0);
  assert.equal(gaps.filter(r=>r.disposition==='external' && /(?:vostio_network_id|map_maze_map\.(building|campus|floor)_id)$/.test(r.field)).length,7);
  assert.equal(gaps.filter(r=>r.disposition==='manual' && r.field==='routertemplate_id').length,2);
});

test('NAC counts use only the last VLAN and preserve active scope, time and text serialization', async () => {
  for (const action of ['countOrgNacClients', 'countSiteNacClients']) {
    const row = { org_id: '50000000-0000-4000-8000-000000000201', site_id: '50000000-0000-4000-8000-000000000200', mac: '001122334455', vlan: 999 };
    const { load, requests, preview, params } = setup(action, 'last_vlan_id', [
      ...[0, 20, 20, null, '30', 1.5].map(last_vlan => ({ ...row, last_vlan })),
      { ...row, mac: '001122334466', last_vlan: 40 },
    ]);
    params.queryParameters = { duration: '1d', mac: row.mac, last_vlan_id: '50', distinct: 'type',
      ...(action === 'countOrgNacClients' && { site_id_selection: locator('50000000-0000-4000-8000-000000000200') }) };
    assert.deepEqual(await load(), ['0', '20']);
    const { qs, url } = requests[0];
    assert.ok(url.endsWith('/nac_clients/search'));
    assert.equal(qs.site_id, action === 'countOrgNacClients' ? '50000000-0000-4000-8000-000000000200' : undefined);
    assert.equal(qs.mac, row.mac);
    assert.equal(qs.duration, '1d');
    for (const key of ['last_vlan_id', 'last_vlan', 'vlan', 'distinct']) assert.ok(!(key in qs));
    params.queryParameters = {};
    assert.deepEqual(preview(locator('0')), { last_vlan_id: '0' });
    assert.equal(requests.length, 1);
    const op = operation(action);
    const field = op.parameters.find(p => p.name === 'last_vlan_id')!;
    const discover = observedResolver(spec, catalog);
    assert.equal(discover(op, field, 'scalar'), undefined);
    assert.equal(discover(op, field, 'scalar', undefined, field.name,
      { result: 'vlan', type: 'integer', wire: 'scalar' }), undefined);
  }
});
