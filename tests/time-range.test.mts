import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { apiContract } from '../scripts/api-contracts.mjs';
import { createPreview } from '../lib/preview.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };

const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const node = new Mist();
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC' };
const op = catalog.operations.find(o => o.id === 'searchOrgDevices')!;
const base = { operation: op.id, scope: op.scope, resource: op.resource, path_org_id: '50000000-0000-4000-8000-000000000207' };
const dates = { timeRange: 'dates', timeStart: '2025-01-01T01:00:00.900+01:00', timeEnd: '2025-01-01T01:00:00Z' };
const bounds = { start: '1735689600', end: '1735693200' };
const preview = (values: Record<string, unknown>) => createPreview(catalog, { ...base, ...values }, credentials).request.query;

test('discovery requires the whole optional OAS time contract on a safe GET', () => {
  const params = op.parameters.filter(p => ['start','end','duration'].includes(p.name));
  const discover = (fields: any, override = {}, method = 'get') =>
    apiContract({}, method, { operationId: 'another' }, fields, undefined, override).timeRange;
  assert.equal(discover(params), true);
  assert.equal(discover(params, { timeRange: false }), undefined);
  assert.throws(() => discover(params, { timeRange: true }), /Invalid API override/);
  assert.equal(discover(params, { confirm: true }), undefined);
  assert.equal(discover(params, {}, 'post'), undefined);
  assert.equal(discover(params.slice(1)), undefined);
  for (const change of [{ required: true }, { in: 'path' }, { description: 'timestamp in milliseconds' },
    { schema: { type: 'number' } }, { schema: { type: 'string', enum: ['now'] } }]) {
    assert.equal(discover([{ ...params[0], ...change }, ...params.slice(1)]), undefined);
  }
  assert.equal(catalog.operations.filter(o => o.api.timeRange).length, 180);
  assert.equal(catalog.resourceLookups.filter(o => o.observed?.timeRange).length, 27);
});

test('manual fields stay optional, preserve relative bounds and yield to the active range alone', () => {
  const queryParameters = { start: '-1w', end: 'now', type: 'ap' };
  assert.deepEqual(preview({}), {});
  assert.deepEqual(preview({ queryParameters }), queryParameters);
  for (const timeRange of ['15m','1h','1d','7d']) {
    assert.deepEqual(preview({ timeRange, queryParameters, timeAmount: -1 }), { type: 'ap', duration: timeRange });
  }
  for (const timeUnit of ['m','h','d','w']) {
    assert.deepEqual(preview({ timeRange: 'custom', timeAmount: 2, timeUnit, queryParameters }),
      { type: 'ap', duration: '2' + timeUnit });
  }
  assert.deepEqual(preview({ ...dates, queryParameters: { duration: '7d', type: 'ap' } }), { ...bounds, type: 'ap' });
  assert.equal(queryParameters.start, '-1w');
  for (const timeAmount of [0, -1, 0.5, '2', Infinity, 2 ** 54]) {
    assert.throws(() => preview({ timeRange: 'custom', timeAmount, timeUnit: 'm' }), /Duration/);
  }
  assert.throws(() => preview({ timeRange: 'custom', timeAmount: 1, timeUnit: 'x' }), /unit/);
  assert.throws(() => preview({ timeRange: 'invalid' }), /Time Range/);
  for (const timeEnd of ['', '2025-02-29T01:00:00Z', '2025-01-01T01:00:00',
    '2025-01-01T00:00:00.999Z', '2024-12-31T23:59:00Z']) {
    assert.throws(() => preview({ ...dates, timeEnd }), /date|after/);
  }
});

test('n8n shows raw time options only for manual mode and keeps unrelated filters visible', () => {
  for (const executionMode of ['preview','request']) {
    for (const timeRange of ['manual','15m','dates','custom']) {
      const params = { ...base, executionMode, timeRange };
      const visible = node.description.properties.filter(p => NodeHelpers.displayParameter(params, p, {}, node.description));
      const collection = visible.find(p => p.name === (executionMode === 'request' ? 'apiFilters' : 'queryParameters'))!;
      const shown = collection.options!.filter(p => NodeHelpers.displayParameter({}, p, {}, node.description, params)).map(p => p.name);
      assert.ok(shown.includes('type'));
      for (const key of ['start','end','duration']) assert.equal(shown.includes(key), timeRange === 'manual');
      for (const key of ['timeStart','timeEnd']) assert.equal(visible.some(p => p.name === key), timeRange === 'dates');
      for (const key of ['timeAmount','timeUnit']) assert.equal(visible.some(p => p.name === key), timeRange === 'custom');
    }
  }
});

test('observed device searches use the active range and the active query collection only', async () => {
  const params: any = { ...base, ...dates, executionMode: 'request', apiFilters: { type: 'ap', duration: '7d' },
    queryParameters: { type: 'ap', hostname: 'other' } };
  const sent: any[] = [];
  const load = () => node.methods.listSearch.observed_searchOrgDevices_lldp_port_id.call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => credentials,
    helpers: { httpRequest: async ({ qs }: any) => {
      sent.push(qs);
      return { statusCode: 200, headers: {}, body: { results: [], total: 0 } };
    } },
  } as any, '');
  await load();
  assert.deepEqual(sent[0], { type: 'ap', limit: 100, ...bounds });
  params.executionMode = 'preview';
  await assert.rejects(load(), /Enable Load/);
  params.allowLiveLookups = true;
  params.timeRange = '15m';
  await load();
  assert.deepEqual(sent[1], { type: 'ap', hostname: 'other', limit: 100, duration: '15m' });
});
