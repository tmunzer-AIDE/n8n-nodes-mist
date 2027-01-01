import test from 'node:test';
import assert from 'node:assert/strict';
import { selectionGuards } from '../scripts/selection-guards.mjs';
import { checkSelections, scopedList } from '../lib/selection-guards.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };

const credentials = { cloud: 'api.eu.mist.com', orgId: 'default', token: 'SYNTHETIC' };
const methods = new Mist().methods.listSearch;
const list = async () => ({ results: [{ name: 'Selected', value: 'child' }] });
const choose = async (op: any, method: string, p: any, row: any = {}) => {
  const { results: [result] } = await scopedList({
    getNodeParameter: (key: string, fallback: unknown) => p[key] ?? fallback,
    getCurrentNodeParameter: (key: string) => row[key.slice(1)],
    getCredentials: async () => credentials, getNode: () => ({ typeVersion: 1.1 }),
  } as any, op, method, list);
  assert.equal(result.value, 'child');
  assert.match(result.name, /^Selected \[Mist#[a-f0-9]{12}\]$/);
  return { __rl: true, mode: 'list', value: result.value, cachedResultName: result.name };
};

test('every generated dependent control detects changed context and preserves legacy IDs', async () => {
  let total = 0;
  for (const op of catalog.operations) for (const guard of op.selectionGuards ?? []) {
    total++;
    assert.ok(Object.hasOwn(methods, guard.method));
    const params: any = {};
    let group = params;
    for (const key of guard.path.slice(0, -1)) group = group[key] = {};
    const key = guard.path.at(-1)!;
    const locator = await choose(op, guard.method, params, group);
    group[key] = key === 'ids' ? [locator] : locator;
    checkSelections(op, params, credentials);
    if (key === 'lookupParent') continue;
    assert.throws(() => checkSelections(op, params, { ...credentials, cloud: 'api.mist.com' }), /Parent changed/);
    for (const input of guard.parents) {
      const [root, child] = input.split('.');
      const parent = input.startsWith('&') ? group : child ? (params[root] ??= {}) : params;
      const name = child ?? root.replace(/^&/, '');
      parent[name] = 'changed';
      assert.throws(() => checkSelections(op, params, credentials), /Reselect/, op.id + ' ' + input);
      delete parent[name];
    }
    for (const value of ['legacy', { ...locator, mode: 'id' }, { ...locator, cachedResultName: 'Legacy' }]) {
      group[key] = value;
      checkSelections(op, params, { ...credentials, cloud: 'api.mist.com' });
    }
  }
  assert.equal(total, 1429);
});

test('generated bindings reject ambiguous methods and do not depend on operation IDs', () => {
  const c = { operations: [{ id: 'newAction' }], resourceLookups: [] };
  const locator = (name: string) => ({ type: 'resourceLocator', name, displayOptions: { show: { operation: ['newAction'] } },
    modes: [{ name: 'list', typeOptions: { searchListMethod: 'newMethod' } }],
    typeOptions: { loadOptionsDependsOn: ['path_' + name] } });
  assert.equal(selectionGuards(c, [locator('one')]), 1);
  assert.throws(() => selectionGuards(c, [locator('one'), locator('two')]), /Ambiguous/);
});

test('active filters and repeated lookup parents stay isolated', async () => {
  const op = catalog.operations.find(o => o.id === 'searchOrgAssets')!;
  const fields: any = { site_id: 'chosen' };
  const p = { executionMode: 'request', apiFilters: fields, queryParameters: { site_id: 'hidden' } };
  const method = op.selectionGuards!.find(g => g.path.at(-1) === 'map_id_selection')!.method;
  fields.map_id_selection = await choose(op, method, p);
  const active = { path_org_id: 'default', queryParameters: fields };
  checkSelections(op, active, credentials);
  fields.site_id = 'different';
  assert.throws(() => checkSelections(op, active, credentials), /map_id_selection/);
  const invite = catalog.operations.find(o => o.id === 'inviteMspAdmin')!;
  const child = invite.selectionGuards!.find(g => g.path.at(-1) === 'ids' && g.parents.includes('&lookupParent'))!;
  const rows = [{ lookupParent: 'alpha' }, { lookupParent: 'beta' }];
  const form: any = { path_msp_id: 'msp' };
  for (const row of rows) Object.assign(row, { ids: [await choose(invite, child.method, form, row)] });
  form[child.path[0]] = { privileges: { entry: rows.map(selection => ({ _optional: { [child.path.at(-3)!]: { selection } } })) } };
  checkSelections(invite, form, credentials);
  rows[1].lookupParent = 'alpha';
  assert.throws(() => checkSelections(invite, form, credentials), /entry\[1\].*ids\[0\]/);
});
