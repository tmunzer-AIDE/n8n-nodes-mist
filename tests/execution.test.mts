import assert from 'node:assert/strict';
import test from 'node:test';
import payloads from '../nodes/Mist/generated/payloads.json' with { type: 'json' };
import { sample } from './smoke/verify-conditions.cjs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { executeApi } from '../lib/api.ts';
import { apiContract } from '../scripts/api-contracts.mjs';

const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID' };
const node = new Mist();
const url = 'https://api.eu.mist.com/api/v1/orgs/example/clients/search';
const plan = { method: 'GET', url, query: { site_id: 'example' } };
const ok = (body: unknown) => ({ statusCode: 200, headers: {}, body });
const run = (parameters: any, httpRequest: any) => node.execute.call({
  getInputData: () => [{ json: {} }], getCredentials: async () => credentials,
  getNodeParameter: (key: string, _: number, fallback: unknown) => parameters[key] ?? fallback,
  getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
  helpers: { httpRequest, assertBinaryData: () => ({ fileName: 'test.png', mimeType: 'image/png' }),
    getBinaryDataBuffer: async () => Buffer.from('fake-file'), prepareBinaryData: async (bytes: Buffer) => ({ data: bytes.toString() }) },
} as any);

test('every pinned operation previews offline and dispatches the generated method, path and payload', async () => {
  for (const op of catalog.operations) {
    const values: any = { operation: op.id, resource: op.resource, scope: op.scope };
    for (const p of op.parameters.filter(p => p.required)) {
      const schema: any = p.schema;
      values[p.in + '_' + p.name] = schema.format === 'uuid' ? '50000000-0000-4000-8000-000000000223' : schema.pattern ? '020000000001' : schema.enum?.[0] ?? (schema.type === 'integer' ? schema.minimum ?? 1 : 'x'.repeat(schema.minLength || 1));
    }
    if (op.parameters.some(p => p.semantic?.rule === 'scope')) values.path_scope_id = values.path_site_id;
    if (op.parameters.some(p => p.semantic?.rule === 'target')) values.queryParameters = { mac:'020000000001' };
    if (op.api.pagination === 'emptyPage' || op.api.series) values.resultLimit = 1;
    if (op.hasBody) values.body = sample(payloads[op.id][op.contentTypes[0]]);
    const sent: any[] = [];
    const http = async (request: any) => {
      sent.push(request);
      if (op.api.series) return ok({ start: 1, end: 2, interval: 1, page: 1, limit: 1, rt: ['1970-01-01T00:00:01Z'],
        [Object.keys(op.api.series.columns)[0]]: [0] });
      if (op.api.pagination === 'emptyPage') return ok({ page: 1, limit: 1, results: [{ id: 'test' }] });
      if (op.api.pagination === 'nested') return ok({ page: 1, limit: 1, total: 1, start: 1, end: 2, interval: 1,
        results: [{ site_id: 'test', 'ap-availability': 1 }] });
      switch (op.api.response) {
        case 'binary': return ok(Buffer.from('test'));
        case 'array': return ok([{ id: 'test' }]);
        case 'results': return ok({ results: [{ id: 'test' }], total: 1, page: 1 });
        case 'auto': return { statusCode: 204, headers: {} };
        default: return ok({ id: 'test' });
      }
    };
    const [[preview]] = await run(values, http);
    assert.equal(preview.json.sentToMist, false, op.id);
    const [mock] = await run({ ...values, previewOutput: 'mock' }, http);
    assert.ok(mock.length && mock.every(item => item.pairedItem?.item === 0 && !item.binary), op.id);
    assert.ok(!JSON.stringify(mock).includes(credentials.token), op.id);
    const [[combined]] = await run({ ...values, previewOutput: 'both' }, http);
    assert.equal(combined.json.sentToMist, false);
    assert.deepEqual(combined.json.request, preview.json.request);
    assert.deepEqual(combined.json.mockResponse, mock.map(item => item.json));
    const [[full]] = await run({ ...values, previewOutput: 'mock', outputMode: 'full' }, http);
    assert.deepEqual(full.json.data, mock.map(item => item.json));
    const status = op.id === 'grantOauthAuthorization' ? 302 : 200;
    assert.equal((full.json.pages as any)[0].statusCode, status);
    if (op.api.response === 'auto') assert.deepEqual(mock[0].json, { statusCode: status });
    if (op.api.response === 'binary') assert.ok(mock[0].json.file);
    assert.equal(sent.length, 0, op.id);
    values.previewOutput = 'mock'; // A hidden Preview option must never change live execution.
    values.executionMode = 'request';
    if (op.api.previewOnly) {
      await assert.rejects(run(values, http), /Preview only/);
      assert.equal(sent.length,0);
      continue;
    }
    if (op.method !== 'GET' || op.api.confirm) {
      assert.equal(op.api.confirm, true);
      values.confirm_otherAction = true;
      await assert.rejects(run(values, http), /Confirm Action/, op.id);
      values['confirm_' + op.id] = true;
    }
    assert.equal(sent.length, 0, op.id);
    const [[item]] = await run(values, http);
    assert.equal(sent.length, 1, op.id);
    assert.equal(sent[0].method, op.method, op.id);
    const urlFor = (display:boolean) => 'https://' + credentials.cloud + (op.requestPath ?? op.path).replace(/\{([^}]+)\}/g,
      (_,name:string) => display && ['secret','token'].includes(name) ? '[REDACTED]' : encodeURIComponent(values['path_' + name]));
    assert.equal(sent[0].url, urlFor(false), op.id);
    assert.equal((preview.json.request as any).url, urlFor(true), op.id);
    assert.equal(sent[0].disableFollowRedirect, true);
    if (op.contentTypes[0] === 'multipart/form-data') assert.ok(sent[0].body.includes('fake-file'));
    else assert.deepEqual(sent[0].body, values.body, op.id);
    if (op.api.response === 'binary') assert.equal(item.binary?.data.data, 'test');
    assert.deepEqual(item.pairedItem, { item: 0 });
  }
});

test('confirmed actions never retry even on a transient failure or ambiguous timeout', async () => {
  for (const method of ['GET', 'POST', 'DELETE', 'PUT']) {
    let calls = 0;
    for (const timeout of [false, true]) {
      await assert.rejects(executeApi(async () => {
        calls++;
        if (timeout) throw new Error(credentials.token);
        return { statusCode: 503, headers: {} };
      }, credentials, { ...plan, method }, { confirm: true, response: 'auto' }, { confirmed: true }), timeout ? /outcome unknown/ : /503/);
    }
    assert.equal(calls, 2);
  }
});

test('next links are bounded to the selected operation, preserve cursor and reject loops', async () => {
  const api = { response: 'results', pagination: 'next' };
  const page = (next?: string) => ok({ results: [{ id: 'item' }], next, total: 2 });
  const result = await executeApi(async request => request.url === url ? page('?cursor=abc') : page(), credentials, plan, api, { returnAll: true });
  assert.equal(result.records.length, 2);
  assert.equal(result.complete, true);
  for (const link of ['https://evil.test/?cursor=x', '/api/v1/self?cursor=x', '?cursor=abc']) {
    let sent = 0;
    await assert.rejects(executeApi(async () => { sent++; return page(link); }, credentials, plan, api, { returnAll: true }), /Unsafe|Repeated/);
    assert.equal(sent, link.startsWith('?') ? 2 : 1);
  }
});

test('multipart alternatives accept binary input independently of JSON required fields', async () => {
  const op = catalog.operations.find(o => o.id === 'importOrgUserMacs')!;
  const params = { executionMode: 'request', operation: op.id, resource: op.resource, scope: op.scope,
    path_org_id: '50000000-0000-4000-8000-000000000201', binaryField: 'csv', confirm_importOrgUserMacs: true };
  const requests: any[] = [];
  await run(params, async (req: any) => { requests.push(req); return ok({}); });
  assert.match(requests[0].headers['Content-Type'], /^multipart\/form-data; boundary=/);
  assert.ok(requests[0].body.includes('fake-file'));
  await assert.rejects(run({ ...params, body: { file: 'conflict' } }, () => assert.fail()), /Input Binary Field/);
});

test('contract overrides cannot disable confirmation or turn writes into downloads', () => {
  for (const override of [{ confirm: false }, { response: 'binary' }, { method: 'GET' }]) {
    assert.throws(() => apiContract({}, 'post', { operationId: 'test' }, [], undefined, override), /Invalid API override/);
  }
});

test('numbered results preserve envelope metadata and reject repeated pages', async () => {
  const op = catalog.operations.find(o => o.id === 'listSelfAuditLogs')!;
  const params = { executionMode: 'request', operation: op.id, resource: op.resource, scope: op.scope, returnAll: true, outputMode: 'full' };
  const page = (page: number) => ok({ results: [{ id: page }], total: 2, page, limit: 1 });
  const [[item]] = await run(params, async (request: any) => page(request.qs.page));
  assert.deepEqual(item.json.data, [{ id: 1 }, { id: 2 }]);
  assert.equal(item.json.complete, true);
  assert.deepEqual((item.json.pages as any)[1].metadata, { total: 2, page: 2, limit: 1 });
  await assert.rejects(run(params, async () => page(1)), /pagination metadata/);
});

test('confirmed field-mode actions dispatch only selected fields and ignore hidden JSON', async () => {
  const op = catalog.operations.find(o => o.id === 'createOrgSite')!;
  const sent: any[] = [];
  await run({ scope: op.scope, resource: op.resource, operation: op.id, executionMode: 'request', confirm_createOrgSite: true,
    path_org_id: '50000000-0000-4000-8000-000000000201', bodyMode: 'fields', bodyField_createOrgSite_name: 'example', body: { address: 'hidden' },
    [op.bodyEditor!.collection]: { notes: null, sitegroup_ids: [] },
  }, async (request: any) => { sent.push(request.body); return ok({ id: 'result' }); });
  assert.deepEqual(sent, [{ name: 'example', notes: null, sitegroup_ids: [] }]);
});

test('confirmation switches are off by default and specific to the selected action', () => {
  const switches = node.description.properties.filter(property => property.name.startsWith('confirm_'));
  assert.equal(switches.length, catalog.operations.filter(op => op.api.confirm && !op.api.previewOnly).length);
  for (const property of switches) {
    assert.equal(property.default, false);
    assert.equal(property.noDataExpression, true);
    assert.deepEqual(property.displayOptions?.show?.executionMode, ['request']);
    assert.deepEqual(property.displayOptions?.show?.operation, [property.name.slice('confirm_'.length)]);
  }
});

const contractFor = (id: string) => catalog.operations.find(op => op.id === id)!.api;

test('all bounded single requests distinguish matching totals from returned counts and unknown coverage', async () => {
  const ops = catalog.operations.filter(o => o.api.singlePage);
  assert.equal(ops.length, 88);
  assert.equal(ops.filter(o => o.api.singlePage === 'matchingTotal').length, 6);
  for (const { id, api } of ops) {
    const body = api.response === 'array' ? [{}] : api.response === 'object' ? { rt: [1] } : { results: [{}], total: 1 };
    const request = (query = {}, headers = {}) => executeApi(async () => ({ ...ok(body), headers }), credentials, { ...plan, query }, api);
    assert.equal((await request()).complete, api.singlePage === 'matchingTotal', id);
    assert.equal((await request({ page: 2 })).complete, false, id);
    assert.equal((await request({}, { 'x-page-total': '3', 'x-page-page': '1', 'x-page-limit': '1' })).complete, false, id);
    assert.equal((await request({}, { 'x-page-total': '1', 'x-page-page': '1', 'x-page-limit': '1' })).complete,
      api.singlePage === 'matchingTotal' || api.response === 'array', id);
  }
});

test('direct cursor discovery requires matching readable continuation evidence and a safe GET', () => {
  const parameters = [{ in: 'query', name: 'limit', schema: { type: 'integer' } },
    { in: 'query', name: 'resume', schema: { type: 'string' }, description: 'Pagination cursor' }];
  const discover = (field: object, confirm = false) => apiContract({}, 'get', { operationId: 'renamed',
    responses: { 200: { content: { 'application/json': { schema: { type: 'object', properties: {
      results: { type: 'array', items: { type: 'object' } }, total: { type: 'integer', description: 'Matching rows' },
      resume: field,
    } } } } } } }, parameters, undefined, confirm ? { confirm } : {});
  const token = { type: 'string', description: 'Cursor for next page' };
  assert.equal(discover(token).cursorKey, 'resume');
  assert.equal(discover(token, true).pagination, undefined);
  for (const changes of [{ type: 'integer' }, { writeOnly: true }, { description: 'Client identifier' }]) {
    assert.equal(discover({ ...token, ...changes }).pagination, undefined);
  }
});

test('numbered discovery verifies every branch and ignores operation names', () => {
  const branch = (key: string) => ({ type: 'object', required: ['page','limit','total','results'], properties: {
    page: { type: 'integer' }, limit: { type: 'integer' }, total: { type: 'integer', description: 'Overall count' },
    results: { type: 'array', items: { type: 'object', required: [key], properties: { [key]: { type: 'number' } } } },
  } });
  const second = branch('two');
  const discover = () => apiContract({}, 'get', { operationId: 'anything', responses: {
    200: { content: { 'application/json': { schema: { anyOf: [branch('one'), second] } } } },
  } }, ['page','limit'].map(name => ({ name, in: 'query', schema: { type: 'integer' } })));
  assert.equal(discover().pagination, 'nested');
  second.required.splice(2, 1);
  assert.equal(discover().pagination, undefined);
});

test('nested pagination rejects changed variants, shifted windows, missing rows and inconsistent totals', async () => {
  const api = contractFor('getOrgSitesSle');
  const first = { start: 10, end: 20, interval: 1, limit: 1, page: 1, total: 2, results: [{ site_id: 'a', 'switch-health': 80 }] };
  for (const changes of [{ start: 11 }, { interval: 2 }, { total: 3 }, { limit: 2 }, { page: 1 },
    { results: [] }, { results: [{ site_id: 'b', 'gateway-health': 88 }] }]) {
    await assert.rejects(executeApi(async req => ok(req.qs?.page === 1 ? first : {
      ...first, page: 2, results: [{ site_id: 'b', 'switch-health': 85 }], ...changes,
    }), credentials, plan, api, { returnAll: true }), /variant|pagination/);
  }
  const empty = await executeApi(async () => ok({ ...first, total: 0, results: [] }), credentials, plan, api, { returnAll: true });
  assert.equal(empty.complete, true);
  assert.deepEqual(empty.records[0].results, []);
});

test('opaque cursor paging never follows URLs or accepts loops, malformed tokens or premature termination', async () => {
  const api = contractFor('searchSiteDeviceFlows');
  const token = 'https://other.invalid/?opaque=+&';
  const row = { results: [{}], total: 3, start: 10 };
  for (const change of [{}, { total: 4 }, { start: 11 }, { search_after: token }, { search_after: {} }, { search_after: ' '.repeat(2) },
    { search_after: 'a'.repeat(8193) }, { results: [], search_after: 'another' }]) {
    let calls = 0;
    await assert.rejects(executeApi(async req => {
      assert.equal(req.url, url);
      assert.equal(req.qs?.site_id, 'example');
      assert.equal(req.qs?.page, undefined);
      assert.equal(req.qs?.search_after, calls ? token : undefined);
      return ok(calls++ ? { ...row, ...change } : { ...row, search_after: token });
    }, credentials, { ...plan, query: { ...plan.query, search_after: 'stale' } }, api, { returnAll: true }), /cursor|empty page/);
    assert.equal(calls, 2);
  }
  assert.equal((await executeApi(async () => ok(row), credentials, plan, api)).complete, false);
});

test('emptyPage requires an explicit policy and a compatible numbered OAS row envelope', () => {
  const parameters = ['page','limit'].map(name => ({ name, in: 'query', schema: { type: 'integer', default: 1 } }));
  const properties = { page: { type: 'integer' }, limit: { type: 'integer' },
    results: { type: 'array', items: { type: 'object' } } };
  const discover = (changes = {}, override = { termination: 'emptyPage' }, method = 'get', inputs = parameters) =>
    apiContract({}, method, { operationId: 'unrelated', responses: { 200: { content: {
      'application/json': { schema: { type: 'object', properties: { ...properties, ...changes } } },
    } } } }, inputs, undefined, override);
  assert.equal(discover().pagination, 'emptyPage');
  assert.equal(discover({}, {}).pagination, undefined);
  for (const change of [{ page: { type: 'string' } }, { limit: { type: 'integer', writeOnly: true } },
    { results: { type: 'array', items: { type: 'number' } } }, { total: { type: 'integer' } }, { next: { type: 'string' } }]) {
    assert.throws(() => discover(change), /Invalid API override/);
  }
  assert.throws(() => discover({}, { termination: 'shortPage' }), /Invalid API override/);
  assert.throws(() => discover({}, { confirm: true, termination: 'emptyPage' }), /Invalid API override/);
  assert.throws(() => discover({}, undefined, 'post'), /Invalid API override/);
  assert.throws(() => discover({}, undefined, 'get', parameters.slice(1)), /Invalid API override/);
  assert.deepEqual(catalog.operations.filter(o => o.api.pagination === 'emptyPage').map(o => o.id), []);
  assert.equal(contractFor('listOrgIssuedClientCertificates').pagination, 'total');
});

test('emptyPage probes past short pages, preserves filters and only claims confirmed exhaustion', async () => {
  const api = { pagination:'emptyPage', response:'results' };
  for (const limit of [undefined, 1, 2, 3]) {
    const calls: number[] = [];
    const result = await executeApi(async req => {
      const page = calls.push(Number(req.qs?.page));
      assert.deepEqual(req.qs, { site_id: 'example', page, limit: limit ?? 100 });
      return ok({ page, limit: limit ?? 100, results: page < 3 ? [{ serial_number: String(page) }] : [] });
    }, credentials, plan, api, { returnAll: limit === undefined, limit, fullResponse: true });
    assert.deepEqual(calls, [1,2,3].slice(0, limit));
    assert.equal(result.pages.length, calls.length);
    assert.equal(result.complete, calls.length === 3);
    assert.deepEqual(result.records.map(r => r.serial_number), ['1','2'].slice(0, limit));
  }
  const empty = await executeApi(async () => ok({ results: [], page: 1, limit: 100 }), credentials, plan, api, { returnAll: true });
  assert.equal(empty.complete, true);
  assert.deepEqual(empty.records, []);
});

test('emptyPage rejects replay, malformed or conflicting evidence and exhaustion of the request budget', async () => {
  const api = { pagination:'emptyPage', response:'results' };
  for (const change of [{ page: 1 }, { page: undefined }, { limit: 3 }, { limit: undefined }, { results: null },
    { results: [{ b: 2, a: 1 }] }, { results: [], total: 3 }, { results: [], next: '?page=3' }]) {
    await assert.rejects(executeApi(async req => ok(req.qs?.page === 1 ?
      { page: 1, limit: 2, results: [{ a: 1, b: 2 }] } : { page: 2, limit: 2, results: [], ...change }),
      credentials, plan, api, { returnAll: true }), /pagination|shape|empty page/);
  }
  let calls = 0;
  await assert.rejects(executeApi(async () => ok({ page: ++calls, limit: 1, results: [{ id: calls }] }),
    credentials, plan, api, { returnAll: true }), /100 pages/);
  assert.equal(calls, 100);
});

test('series require schema approval, numbered GET fields and documented alignment independent of names', () => {
  const parameters = ['page','limit'].map(name => ({ name, in: 'query', schema: { type: 'integer', default: 1 } }));
  const properties = {
    ...Object.fromEntries(['start','end','interval','page','limit'].map(name => [name, { type: 'integer' }])),
    times: { type: 'array', items: { type: 'string' }, description: 'Sample timestamps' },
    scores: { type: 'array', items: { type: 'number' }, description: 'Aligned by position with `times`' },
  };
  const discover = (changes = {}, policies = { readings: { termination: 'emptyPage' } }, override = {}) =>
    apiContract({ components: { schemas: { readings: { type: 'object', properties: { ...properties, ...changes } } } } },
      'get', { operationId: 'unrelated', responses: { 200: { content: {
        'application/json': { schema: { $ref: '#/components/schemas/readings' } },
      } } } }, parameters, undefined, override, policies);
  assert.deepEqual(discover().series, { axis: 'times', columns: { scores: ['number'] }, required: [] });
  assert.equal(discover({}, {}).pagination, undefined);
  for (const change of [{ times: { ...properties.times, writeOnly: true } }, { another: properties.times },
    { scores: { ...properties.scores, description: '' } }, { limit: { type: 'string' } }, { total: { type: 'integer' } }]) {
    assert.throws(() => discover(change), /Invalid API override/);
  }
  assert.throws(() => discover({}, undefined, { confirm: true }), /Invalid API override/);
  assert.throws(() => discover({}, { readings: { termination: 'short' } }), /Invalid API override/);
});

test('aligned samples retain zeros, repeated values and order and reject incomplete or changing columns', async () => {
  const api = contractFor('getOrgMarvisClientInsights');
  const first = { start: 0, end: 600, interval: 60, page: 1, limit: 2,
    rt: ['1970-01-01T00:00:00Z'], avg_cpu: [0], avg_memory: [1.5] };
  const second = { ...first, page: 2, rt: ['1970-01-01T00:01:00Z'] };
  const last = { ...first, page: 3, rt: [], avg_cpu: [], avg_memory: [] };
  const read = (change = {}) => executeApi(async req => ok([first, { ...second, ...change }, last][Number(req.qs?.page) - 1]),
    credentials, plan, api, { returnAll: true });
  const result = await read();
  assert.deepEqual(result.records, [{ ...first, rt: [...first.rt, ...second.rt], avg_cpu: [0,0], avg_memory: [1.5,1.5] }]);
  assert.equal(result.complete, true);
  for (const change of [{ start: 1 }, { end: 700 }, { interval: 120 }, { limit: 1 }, { page: 1 }, { rt: first.rt },
    { rt: ['invalid'] }, { rt: ['1969-12-31T23:59:00Z', '1970-01-01T00:00:00Z'], avg_cpu: [1,2], avg_memory: [1,2] },
    { avg_memory: [] }, { avg_cpu: ['1'] }, { avg_wifi_rssi: [2] }, { avg_cpu: null }, { results: [] }]) {
    await assert.rejects(read(change), /time-series|pagination/);
  }
  await assert.rejects(executeApi(async () => assert.fail('transport'), credentials, plan,
    { ...api, termination: undefined }), /Invalid pagination contract/);
});

test('all six insight mocks slice every series with its timestamp axis in one linked item', async () => {
  const ops = catalog.operations.filter(o => o.api.series);
  assert.equal(ops.length, 6);
  for (const op of ops) {
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, previewOutput: 'mock' };
    for (const p of op.parameters.filter(p => p.required)) params[p.in + '_' + p.name] = p.schema.format === 'uuid' ? '50000000-0000-4000-8000-000000000233' : p.schema.pattern ? '020000000001' : 'demo';
    const preview = async (queryParameters = {}) => {
      const [items] = await run({ ...params, queryParameters }, () => assert.fail('Offline'));
      assert.equal(items.length, 1);
      assert.equal(items[0].pairedItem.item, 0);
      return items[0].json as any;
    };
    const full = await preview();
    const partial = await preview({ page: 2, limit: 1 });
    const empty = await preview({ page: 4, limit: 1 });
    for (const key of ['rt', ...Object.keys(op.api.series!.columns)]) {
      assert.equal(full[key].length, 3);
      assert.deepEqual(partial[key], [full[key][1]]);
      assert.deepEqual(empty[key], []);
    }
  }
});

test('reviewed empty response policies require matching OAS evidence and safe GETs', () => {
  const policies = catalog.operations.filter(o => o.api.emptyResponse);
  assert.equal(policies.length, 4);
  const op = { operationId:'renamed', responses:{200:{content:{'application/json':{schema:{$ref:'#/components/schemas/summary'}}}}} };
  const discover = (schema: object, kind='emptyArray', method='get') =>
    apiContract({components:{schemas:{summary:schema}}},method,op,[],undefined,{emptyResponse:{schema:'summary',kind}});
  const summary = {type:'object',properties:{count:{type:'number'}}};
  assert.deepEqual(discover(summary).emptyResponse,{kind:'emptyArray'});
  assert.throws(()=>discover({...summary,required:['count']}),/Invalid API override/);
  assert.throws(()=>discover(summary,'emptyArray','post'),/Invalid API override/);
  assert.throws(()=>discover(summary,'zeroBytes'),/Invalid API override/);
  assert.throws(()=>discover(summary,'identityRows'),/Invalid API override/);
});

test('reviewed no-data responses preserve object and collection boundaries', async () => {
  const summary = contractFor('getSiteCallsSummary');
  const assets = contractFor('listSiteDiscoveredAssets');
  const read = (contract: any, response: any, returnAll=false) =>
    executeApi(async()=>response,credentials,plan,contract,{returnAll,fullResponse:true});
  const result = await read(summary,ok([]));
  assert.deepEqual(result.records,[]);
  assert.equal(result.complete,true);
  assert.deepEqual((await read(summary,ok({total:0}))).records,[{total:0}]);
  for(const body of [[{}],null,'']) await assert.rejects(read(summary,ok(body)),/unexpected object/);
  await assert.rejects(read(contractFor('getOrg'),ok([])),/unexpected object/);
  const zero = {...ok(''),headers:{'Content-Length':'0'}};
  const map = contractFor('getSiteDiscoveredAssetByMap');
  const absent = await read(map,zero);
  assert.deepEqual(absent.records,[]);
  assert.equal(absent.complete,false);
  assert.equal((await read(map,ok([]))).complete,true);
  for (const response of [ok(''),ok(null),{...zero,headers:{...zero.headers,'x-page-total':'1'}}])
    await assert.rejects(read(map,response),/unexpected array/);
  const page = await read(assets,zero);
  assert.deepEqual(page.records,[]);
  assert.equal(page.complete,false);
  assert.equal(page.pages.length,1);
  await assert.rejects(read(assets,zero,true),/cannot verify completeness/);
  await assert.rejects(read(contractFor('listOrgSites'),zero),/Missing paginated/);
  for(const response of [ok(''),{...zero,statusCode:204},{...zero,headers:{...zero.headers,'x-page-total':'1'}},ok(null)])
    await assert.rejects(read(assets,response));
  let calls=0;
  await assert.rejects(executeApi(async()=>++calls===1 ?
    {...ok([{}]),headers:{'x-page-total':'2','x-page-page':'1','x-page-limit':'1'}}:zero,
    credentials,plan,assets,{returnAll:true}),/Missing paginated/);
});

test('sparse nested pages keep only UUID rows, stable context and unique identities',async()=>{
  const contract=contractFor('getOrgSitesSle');
  const a={site_id:'10000000-0000-4000-8000-000000000001'};
  const b={site_id:'10000000-0000-4000-8000-000000000002'};
  const first={page:1,limit:1,total:2,start:10,end:20,results:[a]};
  const follow=(changes:object)=>executeApi(async req=>ok(req.qs?.page===1?first:
    {...first,page:2,results:[b],...changes}),credentials,plan,contract,{returnAll:true});
  const combined=await follow({});
  assert.equal(combined.complete,true);
  assert.deepEqual(combined.records,[{...first,results:[a,b]}]);
  for(const changes of [{results:[a]},{results:[{site_id:'invalid'}]},{results:[{...b,other:1}]},
    {start:11},{end:undefined},{interval:1,results:[{...b,'gateway-health':80}]},{total:3},{page:1},{limit:2}])
    await assert.rejects(follow(changes),/identity|pagination/);
});

test('derived list exception needs matching scoped OAS schema and preserves object responses', async () => {
  const ref = { $ref:'#/components/schemas/template' };
  const get = (schema:any) => ({description:'Get the list of templates',operationId:'renamed',
    responses:{200:{content:{'application/json':{schema}}}}});
  const uuid = {type:'string',format:'uuid'};
  const discover = (items:any, method='get') => apiContract({
    components:{schemas:{template:{type:'object',properties:{id:uuid,org_id:uuid}}}},
    paths:{'/api/v1/orgs/{org_id}/templates':{get:get({type:'array',items})}}
  },method,get(ref),[],undefined,{derivedArray:'template'},{},new Set(),'/api/v1/sites/{site_id}/templates/derived');
  assert.equal(discover(ref).derivedArray,true);
  assert.throws(()=>discover({type:'object'}),/incompatible derived/);
  assert.throws(()=>discover(ref,'put'),/incompatible derived/);
  const c = contractFor('listSiteNetworkTemplatesDerived');
  const row = {id:'12345678-1234-4234-8234-123456789abc',org_id:'12345678-1234-4234-8234-123456789abd'};
  const read = (body:unknown,statusCode=200,contract:any=c) =>
    executeApi(async()=>({...ok(body),statusCode}),credentials,plan,contract,{fullResponse:true});
  for (const body of [row,[row],[]]) assert.deepEqual((await read(body)).records,Array.isArray(body)?body:[body]);
  for (const body of [[null],[row,row],[{id:row.id}],[{...row,id:'bad'}]]) await assert.rejects(read(body),/invalid derived/);
  await assert.rejects(read([row],201),/unexpected object/);
  await assert.rejects(read([row],200,contractFor('getOrgNetworkTemplate')),/unexpected object/);
});

test('reviewed opaque rows accept only bounded numeric dictionaries or documented arrays',async()=>{
  const contract=contractFor('getSiteDefaultPlfForModels');
  const read=(body:unknown,statusCode=200,c:any=contract)=>executeApi(
    async()=>({...ok(body),statusCode}),credentials,plan,c,{fullResponse:true});
  const sample={'Example model':{loss:0,offset:-1.5}};
  assert.deepEqual((await read(sample)).records,[sample]);
  assert.deepEqual((await read([{other:'regular row'}])).records,[{other:'regular row'}]);
  for(const body of [{},{model:{}},{model:{number:'0'}},{model:{x:Infinity}},{model:[]},
    {' ':sample['Example model']},{constructor:sample['Example model']},JSON.parse('{"model":{"__proto__":1}}')])
    await assert.rejects(read(body),/invalid numeric dictionary/);
  await assert.rejects(read(sample,201),/unexpected array/);
  await assert.rejects(read(sample,200,contractFor('getSiteMachineLearningCurrentStat')),/unexpected array/);
  const schema={$ref:'#/components/schemas/rows'};
  const discover=(items:object,method='get')=>apiContract({components:{schemas:{rows:{type:'array',items}}}},
    method,{operationId:'renamed',responses:{200:{content:{'application/json':{schema}}}}},[],undefined,{numericDictionary:'rows'});
  const opaque={type:'object',additionalProperties:true};
  assert.equal(discover(opaque).numericDictionary,true);
  assert.throws(()=>discover({...opaque,properties:{id:{type:'string'}}}),/incompatible numeric/);
  assert.throws(()=>discover(opaque,'post'),/incompatible numeric/);
});
test('derived UI accepts the documented object and empty array without broadening the detail GET',async()=>{
  const c=contractFor('listSiteUiSettingDerived');
  const read=(value:unknown)=>executeApi(async()=>ok(value),credentials,plan,c);
  assert.deepEqual((await read([])).records,[]);
  const obj={description:'Test',purpose:'sample'};
  assert.deepEqual((await read(obj)).records,[obj]);
  await assert.rejects(read([obj]),/invalid derived/);
});

test('alternate metric windows require matching optional or paged OAS evidence',()=>{
  const ref = {$ref:'#/components/schemas/window'};
  const integer = {type:'integer'};
  const discover = (required:string[],method='get') => apiContract(
    {components:{schemas:{window:{type:'object',required,properties:{
      start:integer,end:integer,limit:integer,interval:integer,results:{type:'array',items:{type:'number'}}
    }}}}},method,{operationId:'renamed',responses:{200:{content:{'application/json':{schema:ref}}}}},
    [{name:'metric',in:'path',required:true,schema:{type:'string'}}],undefined,
    {metricWindow:{schema:'window',axis:'rt'}},{},new Set(),'/insights/{metric}');
  const required=['start','end','interval'];
  assert.equal(discover(required).metricWindow,'series');
  assert.throws(()=>discover(['start','end']),/incompatible metric window/);
  assert.throws(()=>discover([...required,'results']),/incompatible metric window/);
  assert.throws(()=>discover(required,'post'),/incompatible metric window/);
});

test('missing metric results require a strict window, with aligned numeric series only for reviewed reads',async()=>{
  const org=contractFor('getOrgSle'),site=contractFor('listSiteAnomalyEvents');
  const read=(body:unknown,c:any=org,statusCode=200)=>executeApi(async()=>({...ok(body),statusCode}),
    credentials,plan,c,{fullResponse:true});
  const window={start:0,end:7200,interval:3600};
  const base={...window,limit:168};
  for(const r of [await read(window,site),await read(base)]){
    assert.equal(r.complete,false);
    assert.deepEqual(r.records,[]);
  }
  const series={...base,page:1,rt:['1970-01-01T00:00:00Z','1970-01-01T01:00:00Z'],num_aps:[null,0]};
  const r=await read(series);
  assert.deepEqual(r.records,[series]);
  assert.equal(r.complete,false);
  assert.deepEqual(r.pages[0].body,{...base,page:1});
  assert.deepEqual((await read({...base,results:[0,1]})).records,[{value:0},{value:1}]);
  for(const bad of [{},{...base,error:'no'},{...base,limit:null},{...base,interval:0},{...base,end:0},
    {...series,page:2},{...series,num_aps:[0]},{...series,num_aps:[{},0]},{...series,rt:series.rt.slice().reverse()},
    {...series,rt:['bad','time']},{...base,results:null},{...base,unrelated:[]}])await assert.rejects(read(bad));
  await assert.rejects(read(series,site));
  await assert.rejects(read(base,org,201));
  await assert.rejects(read(series,contractFor('getSiteInsightMetrics')));
});

test('header coverage separates structural evidence from reviewed empty first array authorization',async()=>{
  const {default:report}=await import('../generated/header-pagination.json',{with:{type:'json'}});
  const numbered=catalog.operations.filter(o=>o.api.pagination==='page');
  assert.equal(report.operations.length,80);
  assert.deepEqual(report.operations.map(r=>r.id),numbered.map(o=>o.id));
  assert.ok(report.operations.every(r=>!r.declared.length));
  assert.deepEqual(report.operations.filter(r=>r.termination!=='headers').map(r=>r.id),['getSiteWirelessClientsStatsByMap','listOrgApsMacs','listSiteBeaconsStats']);
  const params=numbered.find(o=>o.id==='listSiteBeaconsStats').parameters;
  const policy={termination:'emptyArrayPage'};
  const discover=(array={},parameters=params,headers={},override=policy,method='get')=>{
    const schema={type:'array',items:{type:'object'},...array};
    const content={'application/json':{schema},'application/vendor+json':{schema}};
    return apiContract({},method,{operationId:'renamed',responses:{200:{content,headers}}},parameters,undefined,override);
  };
  assert.equal(discover().termination,'emptyArrayPage');
  assert.equal(discover({},params,{},{}).termination,undefined);
  for(const schema of [{minItems:1},{writeOnly:true},{items:{type:'integer'}},{items:{type:'object',writeOnly:true}}])
    assert.throws(()=>discover(schema),/emptyArrayPage/);
  assert.throws(()=>discover({},params.filter(p=>p.name!=='limit')),/emptyArrayPage/);
  assert.throws(()=>discover({},params.map(p=>p.name==='page'?{...p,schema:{...p.schema,default:0}}:p)),/emptyArrayPage/);
  assert.throws(()=>discover({},params,{'X-Page-Total':{}}),/emptyArrayPage/);
  assert.throws(()=>discover({},params,{},policy,'post'),/emptyArrayPage/);
  assert.throws(()=>discover({},params,{},{...policy,confirm:true}),/emptyArrayPage/);
});

test('headerless completeness requires an explicit reviewed empty first array and HTTP 200',async()=>{
  const api=contractFor('listSiteBeaconsStats');
  for(const returnAll of [false,true]){
    const options={returnAll,fullResponse:true,limit:1};
    let calls=0;
    const r=await executeApi(async req=>{
      calls++;assert.deepEqual(req.qs,{site_id:'example',page:1,limit:returnAll?100:1});return ok([]);
    },credentials,plan,api,options);
    assert.ok(r.complete&&calls===1&&r.pages.length===1&&!r.records.length);
    for(const headers of [{'X-Page-Page':'1'},{Link:'next'},{'Content-Range':'items 0-0/5'},{'X-Page-Next':'2'},
      {'x-page-page':'1','x-page-limit':'2','x-page-total':'1'}]){
      await assert.rejects(executeApi(async()=>({...ok([]),headers}),credentials,plan,api,options),/pagination|empty page/);
    }
    for(const body of [null,undefined,'',{},[3]])await assert.rejects(executeApi(async()=>ok(body),credentials,plan,api,options));
    for(const [contract,response] of [[api,ok([{id:1}])],[api,{...ok([]),statusCode:206}],[contractFor('listSiteAssetsStats'),ok([])]]){
      const read=executeApi(async()=>response,credentials,plan,contract,options);
      if(returnAll)await assert.rejects(read,/omitted pagination headers/);
      else assert.equal((await read).complete,false);
    }
  }
  for(const patch of [{allowValues:true},{pagination:'total'},{response:'object'},{termination:'other'}]){
    let calls=0;
    await assert.rejects(executeApi(async()=>{calls++;return ok([])},credentials,plan,{...api,...patch}),/Invalid pagination/);
    assert.equal(calls,0);
  }
});

test('reviewed arrays reject page replays, changed totals and later missing headers',async()=>{
  const api=contractFor('listSiteBeaconsStats');
  const response=(page,total,id)=>({...ok([{id}]),headers:{'X-Page-Page':page,'X-Page-Limit':1,'X-Page-Total':total}});
  const read=second=>executeApi(async req=>req.qs.page===1?response(1,2,1):second,credentials,plan,api,{returnAll:true});
  assert.deepEqual((await read(response(2,2,2))).records,[{id:1},{id:2}]);
  await assert.rejects(read(response(2,2,1)),/Repeated pagination/);
  await assert.rejects(read(response(2,3,2)),/Conflicting pagination/);
  await assert.rejects(read(ok([])),/Missing or conflicting/);
});

test('alternate search envelopes preserve documented arrays and validate stable paging evidence',async()=>{
  const api=contractFor('searchOrgUserMacs');
  assert.equal(api.searchEnvelope,'id');
  assert.deepEqual(catalog.operations.filter(o=>o.api.searchEnvelope).map(o=>o.id),['searchOrgUserMacs']);
  const rows=[1,2,3].map(i=>({id:'10000000-0000-4000-8000-00000000000'+i,mac:'00005e00530'+i}));
  const request={...plan,query:{labels:['synthetic']}};
  const link=n=>'?page=1&limit=1&start=1&end=10&labels=ignored&search_after='+n;
  const page=n=>ok({results:[rows[n-1]],start:1,end:10,limit:1,total:3,...(n<3&&{next:link(n+1)})});
  const read=(fn,options={returnAll:true})=>executeApi(async req=>{
    assert.deepEqual(req.qs.labels,['synthetic']);
    assert.equal(req.url,url);
    return fn(Number(req.qs.search_after??req.qs.page));
  },credentials,request,api,{...options,fullResponse:true});
  const all=await read(page);
  assert.deepEqual(all.records,rows);
  assert.deepEqual(all.pages[0].searchMetadata,{start:1,end:10,limit:1,total:3});
  assert.equal(all.complete,true);
  const probe=n=>n===4?ok({results:[],start:1,end:10,limit:1,total:3}):ok({...page(n).body,next:link(n+1)});
  const terminal=await read(probe);
  assert.equal(terminal.pages.length,4);
  assert.equal(terminal.complete,true);
  assert.deepEqual(terminal.records,rows);
  assert.equal((await read(probe,{limit:3})).complete,false);
  await assert.rejects(read(n=>n===4?ok({...probe(n).body,next:link(5)}):probe(n)));
  const limit=await read(page,{limit:2});
  assert.deepEqual(limit.records,rows.slice(0,2));
  assert.equal(limit.complete,false);
  const documented=await read(n=>({...ok([rows[n-1]]),headers:{'x-page-page':n,'x-page-total':3,'x-page-limit':1}}));
  assert.deepEqual(documented.records,rows);
  const empty=await read(()=>ok({start:0,end:1,limit:100,total:0,results:[]}));
  assert.equal(empty.complete,true);
  for(const patch of [{total:4},{results:[rows[0]]},{limit:2},{results:[{}]},{results:[]},{end:0},{page:2},{next:'private'},{next:undefined},{next:link(2)},{next:'https://invalid.example/'+link(3)},{next:link(3)+'&limit=2'},{total:1}]){
    await assert.rejects(read(n=>n===2?ok({...page(n).body,...patch}):page(n)));
  }
  await assert.rejects(read(n=>n===2?ok([]):page(n)),/shape changed/);
  await assert.rejects(read(n=>({...page(n),headers:{'x-page-total':'3'}})),/pagination/);
  await assert.rejects(executeApi(async()=>ok([]),credentials,request,{...api,pagination:'next'}),/alternate/);
});
