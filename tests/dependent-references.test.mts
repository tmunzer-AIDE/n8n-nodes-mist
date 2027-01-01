import { scopedLabels } from './selection-labels.mts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import overrides from '../oas/object-references.json' with { type: 'json' };
import { dependentResolver } from '../scripts/dependent-references.mjs';
import { buildBodyFromFields } from '../lib/body.ts';
import example from '../examples/tunnel-sessions.local.json' with { type: 'json' };

const methods = new Mist().methods.listSearch;
const bindings = catalog.resourceLookups.filter(d => d.kind === 'dependent');
const locator = (value: string) => ({ __rl: true, mode: 'list', value });
const sessions = [
  { remote_id: 'staff', remote_session_id: 17, secret: 'private' },
  { remote_id: 'staff', use_ap_as_session_ids: false },
  { remote_id: 'ignore', use_ap_as_session_ids: true, ap_as_session_id: 'apmac' },
  { remote_id: 'ignore', use_ap_as_session_ids: true },
  { remote_id: 'ignore', use_ap_as_session_ids: 'false' },
  { remote_session_id: 10, remote_id: 10 },
];

test('dependent lists read only the current sibling and project the documented string IDs', async () => {
  assert.equal(bindings.length, 6);
  for (const definition of bindings) {
    const op = catalog.operations.find(o => definition.lookupId.startsWith('dependent_' + o.id + '_'))!;
    const container = definition.dependent!.container;
    const method = methods[container ? definition.lookupId : 'nested_' + definition.lookupId];
    const fields: Record<string, unknown> = { interface: 'wxtunnel', wxtunnel_id_selection: locator('tunnel') };
    const root = definition.parents[0];
    const params: Record<string, unknown> = { scope: op.scope, resource: op.resource, operation: op.id,
      ['path_' + root]: locator('selected'), bodyMode: 'fields', executionMode: 'preview',
      [op.bodyEditor!.collection]: container ? fields : { wxtunnel_id: 'wrong-row' } };
    let body: any = { id: 'tunnel', [root]: 'selected', sessions, secret: 'private' };
    let count = 0;
    const load = (filter = '') => method.call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCurrentNodeParameter: (key: string) => { assert.ok(!container && key.startsWith('&')); return fields[key.slice(1)]; },
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      helpers: { httpRequest: async ({ url, method }: any) => {
        count++;
        assert.equal(method, 'GET');
        assert.equal(new URL(url).pathname, '/api/v1/' + op.scope + '/selected/wxtunnels/' + body.expected);
        return { statusCode: 200, headers: {}, body };
      } },
    } as any, filter);
    await assert.rejects(load(), /Enable Load/);
    params.allowLiveLookups = true;
    fields.interface = 'eth0';
    await assert.rejects(load(), /interface/);
    fields.interface = 'wxtunnel';
    fields.wxtunnel_id = 'other';
    await assert.rejects(load(), /either/);
    delete fields.wxtunnel_id;
    assert.equal(count, 0);
    body.expected = 'tunnel';
    assert.deepEqual(scopedLabels((await load()).results), ['apmac', 'staff'].map(value => ({ value, name: value })));
    delete fields.wxtunnel_id_selection;
    await assert.rejects(load(), /wxtunnel_id/);
    assert.equal(count, 1);
    fields.wxtunnel_id = 'changed';
    body.expected = 'changed';
    await assert.rejects(load(), /different parent/);
    body.id = 'changed';
    body[root] = 'wrong';
    await assert.rejects(load(), /scope/);
    body[root] = 'selected';
    body.for_mgmt = true;
    await assert.rejects(load(), /cannot be used/);
    body.for_mgmt = false;
    assert.deepEqual((await load('STA')).results.map(r => r.value), ['staff']);
    body.sessions = [];
    assert.deepEqual((await load()).results, []);
  }
});

test('one mapping discovers independent scope-specific GETs and rejects unsafe or incompatible sources', () => {
  const operation = catalog.operations.find(o => o.id === 'createSiteWlan')!;
  const fields = operation.bodyEditor!.fields;
  const target = fields.find(f => f.name === 'wxtunnel_remote_id')!;
  const rule = overrides.dependentIdentifiers.wxtunnel_remote_id;
  const find = (mapping = rule, data: any = catalog) => dependentResolver(spec, data)(operation, '', target, fields, mapping);
  assert.equal(find()?.resolved.operationId, 'getSiteWxTunnel');
  assert.equal(find({ ...rule, then: 'remote_session_id' }), undefined);
  assert.equal(find({ ...rule, when: 'comment' }), undefined);
  const unsafe = catalog.operations.map(o => o.id === 'getSiteWxTunnel' ? { ...o, api: { ...o.api, confirm: true } } : o);
  assert.equal(find(rule, { ...catalog, operations: unsafe }), undefined);
});

test('the two-row demo serializes independent WLAN choices, nulls and raw values without lookup data', () => {
  const editor = catalog.operations.find(o => o.id === 'createOrgSecPolicy')!.bodyEditor!;
  const params: any = structuredClone(example.nodes[1].parameters);
  const body = () => (buildBodyFromFields(editor, params) as any).wlans;
  assert.deepEqual(body(), [
    { ssid: 'Staff', interface: 'wxtunnel', wxtunnel_id: '00000000-0000-4000-8000-000000001561', wxtunnel_remote_id: 'Tunnel-1-Staff' },
    { ssid: 'Guest', interface: 'wxtunnel', wxtunnel_id: '00000000-0000-4000-8000-000000001562', wxtunnel_remote_id: 'apmac' },
  ]);
  const row = params[editor.collection].wlans.entry[0]._optional;
  row.wxtunnel_remote_id_selection = null;
  assert.equal(body()[0].wxtunnel_remote_id, null);
  row.wxtunnel_remote_id = 'manual';
  assert.throws(body, /either/);
  delete row.wxtunnel_remote_id_selection;
  assert.equal(body()[0].wxtunnel_remote_id, 'manual');
});
