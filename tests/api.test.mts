import test from 'node:test';
import assert from 'node:assert/strict';
import type { IHttpRequestOptions } from 'n8n-workflow';
import { executeRead, requestJson, type HttpRequest } from '../lib/api.ts';
import { searchOrganizations, searchSites } from '../lib/lookups.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { MistTokenApi } from '../credentials/MistTokenApi.credentials.ts';
import { createRequire } from 'node:module';
const { Expression } = createRequire(import.meta.url)('n8n-workflow');
Expression.registerLegacyEvaluator(createRequire(import.meta.url)('@n8n/tournament').Tournament);

const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: '' };
const plan = { method: 'GET', url: 'https://api.eu.mist.com/api/v1/orgs/org/sites', query: {} };
const contract = { response: 'array', pagination: 'page' };
const page = (rows: unknown[], number: number, total: number, size = 2) => ({ statusCode: 200, headers: { 'X-Page-Total': String(total), 'X-Page-Limit': String(size), 'X-Page-Page': String(number) }, body: rows });

test('native transport attaches the token only to the selected HTTPS cloud and disables redirects', async () => {
  for (const cloud of catalog.clouds) {
    await requestJson(async options => {
      assert.equal(options.headers?.Authorization, `Token ${credentials.token}`);
      assert.equal(options.allowedDomains, cloud.host);
      assert.equal(options.disableFollowRedirect, true);
      assert.equal(options.sendCredentialsOnCrossOriginRedirect, false);
      assert.equal(options.skipSslCertificateValidation, false);
      assert.equal(options.returnFullResponse, true);
      return { statusCode: 200, headers: {}, body: { ok: true } };
    }, { ...credentials, cloud: cloud.host }, { ...plan, url: `https://${cloud.host}/api/v1/self` });
  }
  let sent = false;
  for (const url of ['https://evil.test/api/v1/self', 'http://api.eu.mist.com/api/v1/self', 'https://api.mist.com/api/v1/self']) {
    await assert.rejects(requestJson(async () => { sent = true; }, credentials, { ...plan, url }), /selected cloud/);
  }
  assert.equal(sent, false);
});

test('Return All follows real Mist header pagination, retains records and filter parameters', async () => {
  const requested: IHttpRequestOptions[] = [];
  const response = await executeRead(async options => {
    requested.push(options);
    return options.qs?.page === 1 ? page([{ id: 'a' }, { id: 'b' }], 1, 3) : page([{ id: 'c' }], 2, 3);
  }, credentials, { ...plan, query: { type: 'ap' } }, contract, { returnAll: true, fullResponse: true });
  assert.deepEqual(response.records.map(row => row.id), ['a', 'b', 'c']);
  assert.equal(response.complete, true);
  assert.equal(response.pages.length, 2);
  assert.deepEqual(requested.map(req => req.qs?.page), [1, 2]);
  assert.ok(requested.every(req => req.qs?.type === 'ap'));
});

test('Limit caps results, omits raw bodies by default, and never claims missing-header completeness', async () => {
  const response = await executeRead(async () => ({ statusCode: 200, headers: {}, body: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] }), credentials, plan, contract, { limit: 2 });
  assert.equal(response.records.length, 2);
  assert.equal(response.complete, false);
  assert.deepEqual(response.pages, []);
  const short = await executeRead(async () => ({ statusCode: 200, headers: {}, body: [{ id: 'a' }] }), credentials, plan, contract, { limit: 10 });
  assert.equal(short.complete, false);
});

test('Return All fails on missing, malformed, repeated-page, or empty-incomplete pagination', async () => {
  for (const response of [
    { statusCode: 200, headers: {}, body: [] },
    { statusCode: 200, headers: { 'x-page-total': 'invalid' }, body: [] },
    page([{ id: 'a' }], 2, 3),
    page([], 1, 3),
  ]) await assert.rejects(executeRead(async () => response, credentials, plan, contract, { returnAll: true }), /pagination|empty page/);
  await assert.rejects(executeRead(async options => options.qs?.page === 1 ? page([{ id: 'a' }, { id: 'b' }], 1, 3) : { statusCode: 503, headers: {}, body: {} }, credentials, plan, contract, { returnAll: true, sleep: async () => {} }), /HTTP 503/);
});

test('bounded retries honor Retry-After; authentication errors are not retried or leaked', async () => {
  let calls = 0;
  const delays: number[] = [];
  const response = await requestJson(async () => ++calls === 1 ? { statusCode: 429, headers: { 'Retry-After': '2' }, body: {} } : { statusCode: 200, headers: {}, body: {} }, credentials, plan, { sleep: async ms => { delays.push(ms); } });
  assert.equal(response.statusCode, 200);
  assert.equal(calls, 2);
  assert.deepEqual(delays, [2000]);
  for (const status of [401, 403, 404]) {
    calls = 0;
    await assert.rejects(requestJson(async () => { calls++; return { statusCode: status, headers: {}, body: { detail: credentials.token } }; }, credentials, plan), error => {
      assert.ok(!String(error).includes(credentials.token)); return true;
    });
    assert.equal(calls, 1);
  }
  await assert.rejects(requestJson(async () => ({ statusCode: 429, headers: { 'retry-after': '300' }, body: {} }), credentials, plan, { sleep: async () => assert.fail('Must not wait beyond retry budget') }), /rate limit/);
  await assert.rejects(requestJson(async () => { throw new Error(`headers Authorization Token ${credentials.token}`); }, credentials, plan), error => !String(error).includes(credentials.token));
});

test('cancellation stops requests and pagination; response shapes are validated', async () => {
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(executeRead(async () => assert.fail('Cancelled requests must not be sent'), credentials, plan, contract, { signal: controller.signal }), /cancelled/);
  const inFlight = new AbortController();
  await assert.rejects(requestJson(async () => { inFlight.abort(); return { statusCode: 200, headers: {}, body: {} }; }, credentials, plan, { signal: inFlight.signal }), /cancelled/);
  for (const body of [{ error: 'unexpected envelope' }, [null], ['text']]) await assert.rejects(executeRead(async () => ({ statusCode: 200, headers: {}, body }), credentials, plan, contract), /response shape/);
});

test('organization lookup handles scoped machine tokens and user privileges without sharing state', async () => {
  const scoped = await searchOrganizations(async options => {
    assert.equal(options.url, 'https://api.eu.mist.com/api/v1/orgs/org');
    return { statusCode: 200, headers: {}, body: { id: 'org', name: 'Synthetic Org' } };
  }, { ...credentials, orgId: 'org' }, 'synthetic');
  assert.deepEqual(scoped.results.map(result => result.value), ['org']);
  const user = await searchOrganizations(async () => ({ statusCode: 200, headers: {}, body: { privileges: [{ scope: 'org', org_id: 'other', name: 'Other Org' }, { scope: 'site', org_id: 'other', org_name: 'Other Org' }] } }), credentials);
  assert.deepEqual(user.results.map(result => result.value), ['other']);
  await assert.rejects(searchOrganizations(async () => ({ statusCode: 200, headers: {}, body: { privileges: [] } }), credentials), /explicit organization ID/);
});

test('site lookup scopes requests to the selected organization and searches names or IDs', async () => {
  const sites = await searchSites(async options => {
    assert.ok(options.url.endsWith('/orgs/selected-org/sites'));
    return page([{ id: 'paris', name: 'Paris Office' }, { id: 'lyon', name: 'Lyon Office' }], 1, 2);
  }, { ...credentials, orgId: 'default-org' }, { __rl: true, mode: 'list', value: 'selected-org' }, 'PARIS');
  assert.deepEqual(sites.results.map(result => result.value), ['paris']);
  await assert.rejects(searchSites(async () => assert.fail('Missing parent must not send requests'), credentials, ''), /Select an organization/);
});

test('locator values and legacy IDs produce identical request paths', () => {
  const params = { scope: 'sites', resource: 'sites:devices', operation: 'listSiteDevices' };
  const legacy = createPreview(catalog, { ...params, path_site_id: '50000000-0000-4000-8000-000000000200' }, credentials);
  const locator = createPreview(catalog, { ...params, path_site_id: { __rl: true, mode: 'list', value: '50000000-0000-4000-8000-000000000200', cachedResultName: 'Synthetic Site' } }, credentials);
  assert.equal(legacy.request.url, locator.request.url);
});

function context(parameters: Record<string, unknown>, http: HttpRequest) {
  return {
    getInputData: () => [{ json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, _index: unknown, fallback?: unknown) => parameters[name] ?? fallback,
    getNode: () => ({ name: 'Mist Prototype', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: http }, getExecutionCancelSignal: () => undefined,
  };
}

test('n8n API execution returns one linked item per resource and safe full-response metadata', async () => {
  const params = { executionMode: 'request', scope: 'sites', resource: 'sites:devices', operation: 'listSiteDevices', path_site_id: { __rl: true, mode: 'id', value: '50000000-0000-4000-8000-000000000200' }, resultLimit: 2 };
  const http: HttpRequest = async () => ({ ...page([{ id: 'a' }, { id: 'b' }], 1, 2), headers: { ...page([], 1, 2).headers, 'set-cookie': credentials.token, 'x-secret': credentials.token } });
  const [items] = await new Mist().execute.call(context(params, http) as any);
  assert.deepEqual(items.map(item => item.json.id), ['a', 'b']);
  assert.deepEqual(items.map(item => item.pairedItem), [{ item: 0 }, { item: 0 }]);
  const [full] = await new Mist().execute.call(context({ ...params, outputMode: 'full', returnAll: true }, http) as any);
  assert.equal(full.length, 1);
  assert.equal(full[0].json.complete, true);
  assert.ok(!JSON.stringify(full).includes(credentials.token));
});

test('unconfirmed writes and Preview never send HTTP requests', async () => {
  await assert.rejects(new Mist().execute.call(context({ executionMode: 'request', scope: 'sites', resource: 'sites:devices', operation: 'updateSiteDevice' }, async () => assert.fail('Unconfirmed operation')) as any), /Confirm Action/);
  const [result] = await new Mist().execute.call(context({ scope: 'orgs', resource: 'orgs:sites', operation: 'listOrgSites', path_org_id: '50000000-0000-4000-8000-000000000201' }, async () => assert.fail('Preview network access')) as any);
  assert.equal(result[0].json.sentToMist, false);
});

test('native credential-test expressions pin the cloud before HTTP and choose token-appropriate reads', () => {
  const request = new MistTokenApi().test.request;
  const evaluate = (value: unknown, creds: Record<string, unknown>) => new Expression('UTC').resolveSimpleParameterValue(value, { $credentials: creds });
  for (const cloud of catalog.clouds) {
    assert.equal(evaluate(request.url, { ...credentials, cloud: cloud.host }), `https://${cloud.host}/api/v1/self`);
    assert.equal(evaluate(request.url, { ...credentials, cloud: cloud.host, orgId: 'org/space value' }), `https://${cloud.host}/api/v1/orgs/org%2Fspace%20value`);
  }
  for (const cloud of ['evil.test', 'api.eu.mist.com.evil.test', 'http://api.eu.mist.com', 'api.eu.mist.com:8443']) {
    // n8n may wrap expression errors; it must never yield a token-bearing target URL.
    let result: unknown;
    let failed = false;
    try { result = evaluate(request.url, { ...credentials, cloud }); } catch (error) { failed = true; assert.ok(!String(error).includes(credentials.token)); }
    assert.ok(failed || result === undefined || result === null, `Unsafe credential-test URL: ${result}`);
  }
  assert.equal(request.disableFollowRedirect, true);
  assert.equal(request.sendCredentialsOnCrossOriginRedirect, false);
  assert.equal(request.skipSslCertificateValidation, false);
});
