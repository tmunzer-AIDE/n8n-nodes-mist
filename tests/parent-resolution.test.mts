import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };

const methods = new Mist().methods.listSearch as any;
const plans = catalog.resourceLookups.filter(d => d.kind === 'resolved' && d.plan?.mode !== 'lookup');
const pick = (id: string, field: string) => plans.find(d => d.lookupId.startsWith('resolved_' + id + '_') && d.parameter === field)!;
const site = { id: 's', org_id: 'o', name: 'Paris' };
const org = { id: 'o', msp_id: 'm' };
const asset = { id: 'a', org_id: 'o', site_id: 's' };
const locator = (value: string) => ({ __rl: true, mode: 'list', value });

function setup(d: typeof plans[number]) {
  const operation = catalog.operations.find(o => d.lookupId.startsWith('resolved_' + o.id + '_'))!;
  const nested = 'nested_' + d.lookupId;
  const method = methods[nested] ?? methods[d.lookupId];
  const values: Record<string, any> = { operation: operation.id, scope: operation.scope, resource: operation.resource,
    bodyMode: 'fields', path_org_id: locator('o'), path_msp_id: locator('m'), path_asset_id: locator('a'),
    path_site_name: locator('Paris'), queryParameters: { site_id_selection: locator('s') },
    bodyFields_provisionInstallerDevices: { site_id: 's' }, allowLiveLookups: true };
  const responses: Record<string, unknown> = {
    '/orgs/o': org, '/orgs/o/assets/a': asset, '/installer/orgs/o/sites': [site], '/sites/s': site,
    '/sites/s/maps': [{ id: 'map', site_id: 's', org_id: 'o' }],
    '/sites/s/mapstacks': [{ id: 'stack', site_id: 's' }],
    '/msps/m/orggroups': [{ id: 'group', msp_id: 'm' }],
  };
  const calls: string[] = [];
  const load = () => method.call({
    getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
    getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
    helpers: { httpRequest: async ({ url, method }: any) => {
      assert.equal(method, 'GET');
      const path = new URL(url).pathname.slice('/api/v1'.length);
      calls.push(path);
      assert.ok(Object.hasOwn(responses, path), path);
      return { statusCode: 200, headers: { 'X-Page-Total': '1', 'X-Page-Limit': '100', 'X-Page-Page': '1' }, body: responses[path] };
    } },
  });
  return { load, calls, responses, values };
}

test('all 22 generated parent lookups honor opt-in, scope, and wire identity', async () => {
  assert.equal(plans.length, 22);
  const expected: Record<string, string> = { org_id: 'o', msp_id: 'm', orggroup_id: 'group', map_id: 'map', mapstack_id: 'stack' };
  for (const d of plans) {
    const { load, values, calls } = setup(d);
    values.allowLiveLookups = false;
    await assert.rejects(load(), /Enable Load/);
    assert.deepEqual(calls, []);
    values.allowLiveLookups = true;
    assert.equal((await load()).results[0].value, expected[d.parameter], d.lookupId);
    if (d.plan?.mode === 'selected') assert.deepEqual(calls, []);
  }
});

test('sibling site uses the active input, accepts installer names and rejects conflicting IDs', async () => {
  const q = setup(pick('searchOrgAssets', 'map_id'));
  q.values.executionMode = 'request';
  await assert.rejects(q.load(), /unique parent/);
  q.values.apiFilters = { site_id: 's' };
  q.values.queryParameters.site_id = 'stale';
  assert.equal((await q.load()).results[0].value, 'map');
  const b = setup(pick('provisionInstallerDevices', 'map_id'));
  b.values.bodyFields_provisionInstallerDevices = { site_name: 'Paris' };
  assert.equal((await b.load()).results[0].value, 'map');
  b.values.bodyFields_provisionInstallerDevices = { site_id: 's', site_id_selection: locator('other') };
  await assert.rejects(b.load(), /unique parent/);
});

test('missing ownership, mismatched identities and ambiguous sites stop before the child list', async () => {
  for (const [action, field, path, body] of [
    ['updateOrg', 'orggroup_id', '/orgs/o', { id: 'o' }],
    ['inviteOrgAdmin', 'msp_id', '/orgs/o', { ...org, id: 'other' }],
    ['updateOrgAsset', 'map_id', '/orgs/o/assets/a', { ...asset, org_id: 'other' }],
    ['searchOrgAssets', 'map_id', '/sites/s', { ...site, org_id: 'other' }],
    ['createInstallerMap', 'mapstack_id', '/installer/orgs/o/sites', [site, { ...site, id: 'duplicate' }]],
  ] as const) {
    const { load, calls, responses } = setup(pick(action, field));
    responses[path] = body;
    await assert.rejects(load(), /unique parent/);
    assert.deepEqual(calls, [path]);
  }
});

test('lookup-only parents are scoped, row-relative, opt-in and verified before loading children', async () => {
  const lookups = catalog.resourceLookups.filter(d => d.plan?.mode === 'lookup');
  assert.equal(lookups.length, 12);
  for (const d of lookups) {
    const op = catalog.operations.find(o => d.lookupId.startsWith('resolved_' + o.id + '_') || d.lookupId.startsWith('scoped_' + o.id + '_'))!;
    const method = methods['nested_' + d.lookupId] ? 'nested_' + d.lookupId : d.lookupId;
    const values: Record<string, unknown> = { operation: op.id, scope: op.scope, resource: op.resource,
      bodyMode: 'fields', path_msp_id: 'm', path_org_id: 'o', path_site_id: 's', allowLiveLookups: false };
    const condition = op.bodyEditor?.fields.find(f => f.reference?.lookup === d.lookupId)?.reference?.condition;
    if (condition) values[condition.parameter] = condition.equals;
    const calls: string[] = [];
    let parent = '';
    const ctx = {
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
      getCurrentNodeParameter: (key: string) => { assert.equal(key, '&lookupParent'); return locator(parent); },
      helpers: { httpRequest: async ({ url }: any) => {
        calls.push(url);
        return { statusCode: 200, headers: {}, body: { id: parent, [d.parents[0]]: 'wrong' } };
      } },
    };
    await assert.rejects(methods['parent_' + method].call(ctx), /Enable Load/);
    await assert.rejects(methods[method].call(ctx), /Enable Load/);
    values.allowLiveLookups = true;
    await assert.rejects(methods[method].call(ctx), /lookup parent/);
    assert.deepEqual(calls, []);
    parent = 'chosen';
    await assert.rejects(methods[method].call(ctx), /unique parent/);
    assert.equal(calls.length, 1);
    assert.ok(calls[0].endsWith(d.parents[0] === 'site_id' ? '/sites/s/maps/chosen' : d.parents[0] === 'msp_id' ? '/msps/m/orgs/chosen' : '/sites/chosen'));
    if (op.hasBody) {
      values.bodyMode = 'json';
      await assert.rejects(methods['parent_' + method].call(ctx), /does not belong/);
      await assert.rejects(methods[method].call(ctx), /does not belong/);
    }
  }
});
