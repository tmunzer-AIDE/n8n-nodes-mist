import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { apiContract } from '../scripts/api-contracts.mjs';
import { requestInputs } from '../lib/saved-query.ts';

const { NodeHelpers, Expression } = createRequire(import.meta.url)('n8n-workflow');
Expression.registerLegacyEvaluator(createRequire(import.meta.url)('@n8n/tournament').Tournament);
const node = new Mist();
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC' };
const certs = catalog.operations.find(o => o.id === 'listOrgIssuedClientCertificates')!;
const base = { scope: certs.scope, resource: certs.resource, operation: certs.id, executionMode: 'request', path_org_id: '50000000-0000-4000-8000-000000000207' };

test('only the newly paginated OAS shapes had single-query v1 controls', () => {
  const compatible = catalog.operations.filter(o => o.api.savedQuery);
  assert.equal(compatible.length, 10);
  assert.equal(compatible.filter(o => o.api.savedQuery?.allowValues).length, 5);
  for (const op of catalog.operations) {
    const saved = op.api.savedQuery;
    if (saved) {
      assert.equal(op.method, 'GET');
      assert.equal(op.api.confirm, false);
      for (const name of saved.controls) assert.ok(op.parameters.some(p => p.in === 'query' && p.name === name && !p.required));
    } else assert.ok(!['aligned','emptyPage','cursor','nested'].includes(op.api.pagination ?? ''));
  }
  const op = { operationId: 'anotherList', responses: { 200: { content: { 'application/json': { schema: {
    type: 'object', properties: { page: { type: 'integer' }, limit: { type: 'integer' },
      results: { type: 'array', items: { type: 'object' } } },
  } } } } } };
  const paged = apiContract({}, 'get', op, certs.parameters, undefined, { termination: 'emptyPage' });
  assert.deepEqual(paged.savedQuery.controls, ['page','limit']);
  assert.equal(apiContract({}, 'get', op, certs.parameters).savedQuery, undefined);
});

test('native normalization retains expressions for v1 only and isolates Preview and new request controls', () => {
  assert.equal(node.description.defaultVersion, 1.1);
  for (const op of catalog.operations.filter(o => o.api.savedQuery)) {
    const key = op.api.cursorKey ?? 'page';
    const queryParameters = { limit: '={{ $json.size }}', [key]: '={{ $json.position }}' };
    for (const typeVersion of [1,1.1]) for (const executionMode of ['request','preview']) {
      const values = { scope: op.scope, resource: op.resource, operation: op.id, executionMode, queryParameters };
      const step = { typeVersion, parameters: values };
      const normalize = (params: object, defaults: boolean) =>
        NodeHelpers.getNodeParameters(node.description.properties, params, defaults, false, step, node.description);
      const saved = normalize(normalize(values, false), true);
      assert.deepEqual(saved.queryParameters, typeVersion === 1 || executionMode === 'preview' ? queryParameters : undefined, op.id);
    }
  }
});

test('empty defaults, manual paging, explicit automatic controls and modern filter precedence', () => {
  const saved = { created_time: 0, page: 2, limit: 0 };
  const choose = (params: any, version = 1) => requestInputs(certs.api, version, (key, fallback) => params[key] ?? fallback);
  assert.equal(choose({ queryParameters: {} }).contract, certs.api);
  assert.deepEqual(choose({ queryParameters: saved, apiFilters: {}, resultLimit: 50, returnAll: false }).fields, saved);
  assert.equal(choose({ queryParameters: saved }).contract.pagination, undefined);
  assert.deepEqual(choose({ queryParameters: saved }, 1.1).fields, {});
  const current = { cert_provider: 'new' };
  assert.deepEqual(choose({ queryParameters: saved, apiFilters: current }), { fields: current, contract: certs.api });
  for (const controls of [{ returnAll: true }, { resultLimit: 5 }]) {
    assert.throws(() => choose({ queryParameters: saved, ...controls }), /Remove saved/);
    assert.deepEqual(choose({ queryParameters: current, ...controls }), { fields: current, contract: certs.api });
  }
  const old = catalog.operations.find(o => o.id === 'listOrgSites')!;
  assert.equal(requestInputs(old.api, 1, (key, fallback) => {
    assert.equal(key, 'apiFilters'); return fallback;
  }).contract, old.api);
});

test('saved certificate queries resolve per item and never broaden mixed raw and selector inputs', async () => {
  const expression = new Expression('UTC');
  const sent: any[] = [];
  const execute = (query: any) => node.execute.call({
    getNode: () => ({ typeVersion: 1 }), getInputData: () => [{ json: {} }, { json: {} }],
    getCredentials: async () => credentials, continueOnFail: () => false,
    getNodeParameter: (key: string, i: number, fallback: unknown) => key === 'queryParameters' ?
      Object.fromEntries(Object.entries(query).map(([name, value]) =>
        [name, expression.resolveSimpleParameterValue(value, { $json: { n: i + 2 } })])) : (base as any)[key] ?? fallback,
    helpers: { httpRequest: async ({ qs }: any) => {
      sent.push(qs);
      return { statusCode: 200, headers: {}, body: { results: [{ stored: true }] } };
    } },
  } as any);
  const [rows] = await execute({ page: '={{ $json.n }}', limit: 2, created_time: 0 });
  assert.deepEqual(sent, [2,3].map(page => ({ page, limit: 2, created_time: 0 })));
  assert.deepEqual(rows.map(row => row.pairedItem), [{ item: 0 }, { item: 1 }]);
  await assert.rejects(execute({ device_id: 'one', device_id_selection: { selection: { ids: ['two'] } } }), /either/);
  assert.equal(sent.length, 2);
});

test('observed certificate selector honors the active saved filters and never scans later pages', async () => {
  const params = { ...base, queryParameters: { cert_provider: 'saved', page: 3, limit: 1 }, apiFilters: {} };
  const sent: any[] = [];
  for (const typeVersion of [1,1.1]) {
    await node.methods.listSearch.observed_listOrgIssuedClientCertificates_device_id.call({
      getNode: () => ({ typeVersion }), getCredentials: async () => credentials,
      getNodeParameter: (name: string, fallback: unknown) => (params as any)[name] ?? fallback,
      helpers: { httpRequest: async ({ qs }: any) => {
        sent.push(qs);
        return { statusCode: 200, headers: {}, body: { page:1, total:0, limit:100, results: [] } };
      } },
    } as any, '');
  }
  assert.deepEqual(sent, [{ cert_provider: 'saved', page: 1, limit: 100 }, { page: 1, limit: 100 }]);
});
