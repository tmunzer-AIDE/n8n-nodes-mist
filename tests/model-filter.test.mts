import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import { addResourceLookups } from '../scripts/resource-lookups.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import rules from '../oas/resource-lookups.json' with { type: 'json' };

const action = catalog.operations.find(op => op.id === 'upgradeOrgSsrs')!;
const field = action.bodyEditor!.fields.find(f => f.name === 'device_ids')!;
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'default' };
const params = { operation: action.id, scope: action.scope, resource: action.resource, bodyMode: 'fields',
  path_org_id: { mode: 'list', value: '50000000-0000-4000-8000-000000000201' } };

test('model filters verify the concrete variants, capability, safe sources and gateway statistics', () => {
  const filter = rules.filteredResources.ssr_id;
  const operations = catalog.operations.filter(o => [filter.statisticsSource, filter.modelFilter.source].includes(o.id));
  const discover = (ops = operations, schema: any = spec, config = filter) => {
    const data: any = { operations: ops };
    addResourceLookups(schema, data, { fallbacks: {}, filteredResources: { ssr_id: config } });
    return data.resourceLookups[0];
  };
  assert.equal(discover().modelFilter.capability, 't128_device');
  for (const op of operations) {
    assert.throws(() => discover(operations.map(o => o === op ? { ...o, api: { ...o.api, confirm: true } } : o)), /Unverified/);
  }
  assert.throws(() => discover(operations, spec, { ...filter, modelFilter: { ...filter.modelFilter, capability: 'model' } }), /Unverified/);
  for (const [variant, key] of [['const_device_gateway', 'type'], ['const_device_gateway', 't128_device'],
    ['stats_gateway', 'id'], ['stats_gateway', 'org_id'], ['stats_gateway', 'model']]) {
    const schemas: any = spec.components.schemas;
    const broken = structuredClone(schemas[variant]);
    delete broken.properties[key];
    assert.throws(() => discover(operations, { ...spec, components: { ...spec.components,
      schemas: { ...schemas, [variant]: broken } } }), /Unverified/);
  }
});

test('SSR lookup joins exact eligible models to scoped gateway pages and returns safe distinct identities', async () => {
  const values: any = { ...params };
  const lookup = new Mist().methods.listSearch[field.reference!.lookup];
  let models: any[] = [
    { type: 'gateway', model: 'Eligible', t128_device: true },
    { type: 'gateway', model: 'SSR123', t128_device: false },
    { type: 'gateway', model: 'Conflicting', t128_device: true },
    { type: 'gateway', model: 'Conflicting', t128_device: false },
    { type: 'switch', model: 'Switch', t128_device: true },
    { type: 'gateway', model: 'Malformed', t128_device: 'true' },
  ];
  let org: string | undefined = '50000000-0000-4000-8000-000000000201';
  const calls: string[] = [];
  const load = (filter = '') => lookup.call({
    getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
    getCredentials: async () => credentials,
    helpers: { httpRequest: async (req: any) => {
      assert.equal(req.method, 'GET');
      calls.push(req.url);
      if (req.url === 'https://api.eu.mist.com/api/v1/const/device_models') return { statusCode: 200, headers: {}, body: models };
      assert.equal(req.url, 'https://api.eu.mist.com/api/v1/orgs/50000000-0000-4000-8000-000000000201/stats/devices');
      const page = req.qs.page;
      assert.deepEqual(req.qs, { page, limit: 100, type: 'gateway' });
      const names = page === 1 ? ['Eligible', 'SSR123', 'Conflicting', 'Switch'] : ['Eligible', 'eligible', 'Malformed', 'Unknown'];
      return { statusCode: 200, headers: { 'x-page-total': '8', 'x-page-limit': '4', 'x-page-page': String(page) },
        body: names.map(model => ({ id: 'id-' + model, model, name: 'Branch', type: 'gateway', serial: 'serial-01',
          org_id: org, secret: 'SECRET', mac: 'aabbccddee00' })) };
    } },
  } as any, filter);
  await assert.rejects(load(), /Enable Load/);
  values.allowLiveLookups = true;
  values.bodyMode = 'json';
  await assert.rejects(load(), /does not belong/);
  values.bodyMode = 'fields';
  assert.equal(calls.length, 0);
  const choices = await load('SERIAL-01');
  assert.equal(calls.length, 3);
  assert.deepEqual(choices.results.map(row => row.value), ['id-Eligible']);
  assert.ok(!JSON.stringify(choices).includes('SECRET'));
  assert.deepEqual((await load('unknown')).results, []);
  for (org of ['other', undefined]) await assert.rejects(load(), /organization/);
  models = [];
  const before = calls.length;
  assert.deepEqual((await load()).results, []);
  assert.equal(calls.length, before + 1);
});

test('the SSR locator sends one ID in an array without changing saved arrays or JSON', () => {
  assert.equal(action.api.confirm, true);
  assert.equal(field.reference!.multiple, false);
  assert.equal(field.reference!.wire, 'array');
  const preview = (input: any) => createPreview(catalog, { ...params, ...input }, credentials).request.body;
  const select = (value: any) => ({ [field.parameter + '_selection']: value });
  assert.deepEqual(preview(select('00000000-0000-4000-8000-000000000001')), { device_ids: ['00000000-0000-4000-8000-000000000001'] });
  for (const value of ['', [], ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'], { selection: { ids: ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'] } }]) {
    assert.throws(() => preview(select(value)), /select a resource/);
  }
  const ids = ['00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002'];
  assert.deepEqual(preview({ [field.parameter]: ids }), { device_ids: ids });
  assert.deepEqual(preview({ bodyMode: 'json', body: { device_ids: ids }, ...select('ignored') }), { device_ids: ids });
});
