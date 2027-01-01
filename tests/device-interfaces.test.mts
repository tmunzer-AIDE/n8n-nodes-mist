import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import overrides from '../oas/object-references.json' with { type: 'json' };
import { interfaceResolver } from '../scripts/device-interfaces.mjs';

const bindings = coverage.filter(row => row.lookup.startsWith('interface_'));
const methods = new Mist().methods.listSearch as any;
const device = { site_id: 'site', id: 'target', type: 'gateway', mac: '001122334455' };

function setup(action: string, respond: (req: any) => unknown, field = 'port_id') {
  const op = catalog.operations.find(o => o.id === action)!;
  const row = bindings.find(r => r.operation === action && r.field.split('.').at(-1) === field)!;
  const method = (row.field.includes('.') ? 'nested_' : '') + row.lookup;
  const params: any = { operation: op.id, resource: op.resource, scope: op.scope, bodyMode: 'fields',
    path_device_id: 'target', path_device_mac: device.mac, path_site_id: 'site', allowLiveLookups: true };
  const requests: any[] = [];
  const load = (filter = '') => methods[method].call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
    helpers: { httpRequest: async (req: any) => {
      requests.push(req);
      assert.equal(req.method, 'GET');
      assert.ok(req.url.startsWith('https://api.eu.mist.com/api/v1/sites/site/stats/'));
      return { statusCode: 200, headers: {}, body: respond(req) };
    } },
  }, filter).then((list: any) => list.results.map((r: any) => r.value));
  return { params, load, requests };
}

test('interface sources require safe reads, compatible variants and explicit diagnostics', () => {
  assert.equal(bindings.length, 12);
  assert.equal(new Set(bindings.map(r => r.operation)).size, 11);
  const policy = overrides.interfaceSources;
  assert.throws(() => interfaceResolver(spec, catalog, { ...policy, detail: 'getSiteDevice' }), /Invalid interface source/);
  const operations = catalog.operations.map(o => o.id === policy.peers ? { ...o, api: { ...o.api, confirm: true } } : o);
  assert.throws(() => interfaceResolver(spec, { operations }, policy), /Invalid interface source/);
  const resolve = interfaceResolver(spec, catalog, policy);
  for (const id of ['clearSiteDeviceMacTable', 'clearSiteSsrArpCache', 'releaseSiteDeviceDhcpLease',
    'releaseSiteSsrDhcpLease', 'triggerSiteDeviceSyntheticTest']) {
    const op = operations.find(o => o.id === id)!;
    assert.equal(resolve(op, 'body', 'port_id', op.bodyEditor!.fields.find(f => f.name === 'port_id'), 'scalar'), undefined);
  }
});

test('both mirror lists isolate physical gateway ports and honor opt-in, ownership and mode', async () => {
  for (const field of ['ingress_port_ids', 'output_port_id']) {
    const row = { ...device, ports: [null, { port_id: 'ge-1' }, { port_id: 'ge-1' }, { port_id: 'ge-2' }],
      if_stat: { other: { port_id: 'ge-1.0' } } };
    const { load, requests, params } = setup('updateSiteDevice', () => row, field);
    params.allowLiveLookups = false;
    await assert.rejects(load(), /Enable Load/);
    params.allowLiveLookups = true;
    params.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    assert.equal(requests.length, 0);
    params.bodyMode = 'fields';
    assert.deepEqual(await load('GE-1'), ['ge-1']);
    assert.deepEqual(requests[0].qs, { fields: 'ports' });
    row.type = 'switch';
    assert.deepEqual(await load(), []);
    row.id = 'other';
    await assert.rejects(load(), /ownership/);
  }
});

test('MAC lookups verify detail ownership, reject ambiguous matches and project dictionary keys only', async () => {
  const ap = { ...device, type: 'ap', port_stat: { eth0: { secret: 'SECRET' }, bad: null } };
  const records = [ap];
  const { load, params } = setup('getSiteInsightMetricsForDevice', req =>
    req.url.endsWith('/target') ? { ...ap, site_id: params.path_site_id } : records);
  assert.deepEqual(await load(), ['eth0']);
  records.push(ap);
  await assert.rejects(load(), /uniquely/);
  params.path_device_mac = 'bad';
  await assert.rejects(load(), /MAC/);
  const wrong = setup('getSiteInsightMetricsForSwitch', req => req.url.endsWith('/target')
    ? { ...device, type: 'switch', site_id: 'other' } : [{ ...device, type: 'switch' }]);
  await assert.rejects(wrong.load(), /ownership/);
});

test('diagnostics retain reported units and never infer HA roles or mix OSPF neighbors', async () => {
  const row = { ...device, is_ha: false, if_stat: { key: { port_id: 'ge-0/0/1.10' } } };
  const arp = setup('showSiteDeviceArpTable', () => row);
  assert.deepEqual(await arp.load(), ['ge-0/0/1.10']);
  row.is_ha = true;
  assert.deepEqual(await arp.load(), []);
  const peer = { site_id: 'site', mac: device.mac, port_id: 'ge-2', vrf_name: 'lan', neighbor: '192.0.2.1' };
  const ospf = setup('showSiteGatewayOspfNeighbors', req => req.url.endsWith('/target') ? device : {
    results: [peer, ...[{ mac: 'other' }, { site_id: 'other' }, { neighbor: 'other' }, { vrf_name: 'other' }]
      .map(change => ({ ...peer, ...change, port_id: 'wrong' }))], total: 5,
  });
  ospf.params.bodyFields_showSiteGatewayOspfNeighbors = { vrf: 'lan', neighbor: peer.neighbor };
  assert.deepEqual(await ospf.load(), ['ge-2']);
  assert.equal(ospf.requests[1].qs.mac, device.mac);
  assert.equal(ospf.requests[1].qs.vrf_name, 'lan');
});
