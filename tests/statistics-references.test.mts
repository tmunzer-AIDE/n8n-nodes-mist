import { scopedLabels } from './selection-labels.mts';
import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import overrides from '../oas/object-references.json' with { type: 'json' };
import demo from '../examples/sdk-recordings.local.json' with { type: 'json' };
import { scopedResolver } from '../scripts/scoped-references.mjs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';

const methods = new Mist().methods.listSearch;
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' };
const source = overrides.statisticsSources.sdkclient_id;
const operations = catalog.operations.filter(o => ['startSiteRecording', 'updateSiteRfdiagRecording'].includes(o.id));

test('statistics discovery requires an explicit source, scoped map reads, compatible IDs and a documented condition', () => {
  assert.equal(operations.length, 2);
  for (const op of operations) {
    const field = op.bodyEditor!.fields.find(f => f.name === 'sdkclient_id')!;
    const discover = (data: any, schema: any = spec, reviewed?: string) =>
      scopedResolver(schema, data)(op, 'body', field, 'scalar', '', reviewed);
    assert.equal(discover(catalog), undefined);
    const result = discover(catalog, spec, source);
    assert.equal(result.resolved.plan.bridge, 'lookup_listSiteMaps_map_id');
    assert.equal(result.resolved.plan.read, '/api/v1/sites/{site_id}/maps/{map_id}');
    assert.equal(result.condition.equals, 'sdkclient');
    for (const id of [source, 'getSiteMap']) {
      const unsafe = catalog.operations.map(o => o.id === id ? { ...o, api: { ...o.api, confirm: true } } : o);
      assert.equal(discover({ ...catalog, operations: unsafe }, spec, source), undefined);
    }
    const schemas = spec.components.schemas;
    const broken = { ...spec, components: { ...spec.components, schemas: { ...schemas, stats_sdkclient: {
      ...schemas.stats_sdkclient, properties: { ...schemas.stats_sdkclient.properties, id: { type: 'integer' } },
    } } } };
    assert.equal(discover(catalog, broken, source), undefined);
    assert.equal(discover(catalog, spec, 'listSiteMaps'), undefined);
  }
});

test('both recording selectors verify the map and isolate client IDs from application UUIDs and private fields', async () => {
  for (const op of operations) {
    const params: any = structuredClone(demo.nodes.find(n => n.parameters.operation === op.id)!.parameters);
    const editor = op.bodyEditor!;
    const ref = editor.fields.find(f => f.name === 'sdkclient_id')!.reference!;
    const driver = ref.condition!.parameter;
    const preview = () => createPreview(catalog, params, credentials).request.body;
    assert.deepEqual(preview(), { name: 'Lobby Tablet', type: 'sdkclient', sdkclient_id: '00000000-0000-4000-8000-000000000119' });
    const calls: string[] = [];
    let records: unknown = [
      { map_id: 'lobby', id: 'client', name: 'Phone', uuid: 'application', network_connection: { secret: 'private' } },
      { map_id: 'lobby', id: 'client', name: 'duplicate' }, { map_id: null, id: 'unlocated' },
      { map_id: 'lobby', uuid: 'app-only' },
    ];
    const ctx = {
      getCredentials: async () => credentials,
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCurrentNodeParameter: (key: string) => { assert.equal(key, '&lookupParent'); return 'lobby'; },
      helpers: { httpRequest: async ({ url, method }: any) => {
        assert.equal(method, 'GET');
        const path = new URL(url).pathname;
        calls.push(path);
        assert.equal(path, '/api/v1/sites/50000000-0000-4000-8000-000000000001/' +
          (calls.length % 2 ? 'maps/lobby' : 'stats/maps/lobby/sdkclients'));
        return { statusCode: 200, headers: {}, body: calls.length % 2 ? { id: 'lobby', site_id: '50000000-0000-4000-8000-000000000001' } : records };
      } },
    };
    const load = (filter = '') => methods[ref.lookup].call(ctx as any, filter);
    params[driver] = 'asset';
    await assert.rejects(methods['parent_' + ref.lookup].call(ctx as any), /sdkclient/);
    await assert.rejects(load(), /sdkclient/);
    assert.throws(preview, /sdkclient/);
    assert.deepEqual(calls, []);
    params[driver] = 'sdkclient';
    assert.deepEqual(scopedLabels((await load()).results), [{ value: 'client', name: 'Phone', description: 'client' }]);
    assert.equal((await load('PHO')).results.length, 1);
    assert.deepEqual((await load('application')).results, []);
    records = [{ id: 'other', map_id: 'elsewhere' }];
    await assert.rejects(load(), /unique parent/);
    records = { results: [] };
    await assert.rejects(load(), /statistics collection/);
    params[editor.collection] = { sdkclient_id: '00000000-0000-4000-8000-000000000009' };
    assert.deepEqual(preview(), { name: 'Lobby Tablet', type: 'sdkclient', sdkclient_id: '00000000-0000-4000-8000-000000000009' });
  }
});
