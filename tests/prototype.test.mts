import composites from '../nodes/Mist/generated/composites.json' with {type:'json'};
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import ts from 'typescript';
const { NodeHelpers, checkConditions } = createRequire(import.meta.url)('n8n-workflow');
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { createPreview } from '../lib/preview.ts';
import { createCatalog } from '../scripts/generate.mjs';
import { bodyGuidance } from '../scripts/oas-schema.mjs';
import { MistTokenApi } from '../credentials/MistTokenApi.credentials.ts';
import { authenticateMistRequest } from '../lib/credential-auth.ts';

const description = new Mist().description;
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: '' };
const base = { scope: 'orgs', resource: 'orgs:sites', operation: 'listOrgSites', path_org_id: '50000000-0000-4000-8000-000000000021', queryParameters: { limit: 10, page: 1 } };

test('every OAS operation is represented exactly once, with all path inputs', () => {
  const spec = JSON.parse(readFileSync('oas/mist.openapi.json', 'utf8'));
  const verbs = ['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace'];
  const expected = Object.entries(spec.paths).flatMap(([path, item]: [string, any]) =>
    Object.entries(item).filter(([method]) => verbs.includes(method)).map(([method, op]: [string, any]) => [op.operationId, `${method.toUpperCase()} ${path}`]));
  assert.equal(catalog.operations.length, expected.length);
  assert.equal(new Set(catalog.operations.map((o) => o.id)).size, expected.length);
  for (const [id, endpoint] of expected) {
    const op = catalog.operations.find((o) => o.id === id)!;
    assert.equal(`${op.method} ${op.path}`, endpoint);
    const declared = new Set(op.parameters.filter((p) => p.in === 'path').map((p) => p.name));
    for (const [, name] of op.path.matchAll(/\{([^}]+)\}/g)) assert.ok(declared.has(name), `${id}: missing ${name}`);
  }
});

test('n8n displays exactly one resource and operation selector for every operation', () => {
  for (const op of catalog.operations) {
    const values = { scope: op.scope, resource: op.resource, operation: op.id, executionMode: 'preview' };
    const visible = description.properties.filter((p) => NodeHelpers.displayParameter(values, p, { typeVersion: 1 }, description));
    const resources = visible.filter((p) => p.name === 'resource');
    const operations = visible.filter((p) => p.name === 'operation');
    assert.equal(resources.length, 1, op.id);
    assert.equal(operations.length, 1, op.id);
    assert.ok(resources[0].options?.some((o) => 'value' in o && o.value === op.resource), op.id);
    assert.ok(operations[0].options?.some((o) => 'value' in o && o.value === op.id), op.id);
  }
});

test('actual n8n 2.44.6 picker parser discovers all actions with scope and resource preselection', () => {
  // Execute the real pinned parser, not a reimplementation of its matching behavior.
  const source = readFileSync('tests/fixtures/n8n-useActionsGeneration.upstream.ts.txt', 'utf8');
  const ast = ts.createSourceFile('upstream.ts', source, ts.ScriptTarget.Latest, true);
  const wanted = new Set(['getDefaultNodeVersion', 'isPropertyForVersion', 'resourceCategories']);
  const functions = ast.statements.filter((s) => ts.isFunctionDeclaration(s) && wanted.has(s.name?.text ?? '')).map((s) => s.getText(ast));
  assert.equal(functions.length, wanted.size);
  const js = ts.transpileModule(functions.join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const context = vm.createContext({
    CUSTOM_API_CALL_KEY: '__CUSTOM_API_CALL__', checkConditions,
    cachedBaseText: () => 'Actions', startCase: (s: string) => s,
    getNodeTypeBase: (_node: unknown, label: string) => ({ codex: { label } }),
  });
  vm.runInContext(js, context);
  const actions = context.resourceCategories(description);
  const expected = [...catalog.operations, ...composites.flatMap(({scope,resource,actions}) =>
    actions.map(({id})=>({scope,resource,id})))];
  assert.equal(actions.length, expected.length);
  assert.equal(new Set(actions.map((a: any) => a.actionKey)).size, expected.length);
  for (const action of actions) {
    const op = expected.find(o => o.id === action.actionKey)!;
    assert.deepEqual(Array.from(action.displayOptions?.show?.scope ?? []), [op.scope], op.id);
    assert.deepEqual(Array.from(action.displayOptions?.show?.resource ?? []), [op.resource], op.id);
    assert.equal(action.values.operation, op.id);
  }
});

test('stale selections display recovery guidance and cannot produce a request', () => {
  const stale = { ...base, scope: 'sites', resource: 'sites:devices' };
  const notices = description.properties.filter((p) => p.name === 'selectionNotice' && NodeHelpers.displayParameter(stale, p, { typeVersion: 1 }, description));
  assert.equal(notices.length, 1);
  assert.throws(() => createPreview(catalog, stale, credentials), /belonging to the selected Scope/);
  assert.throws(() => createPreview(catalog, { ...base, resource: 'orgs:inventory' }, credentials), /belonging/);
});

test('request preview builds a real OAS endpoint on every documented cloud', () => {
  for (const cloud of catalog.clouds) {
    const preview = createPreview(catalog, { ...base, path_org_id: '50000000-0000-4000-8000-000000000220' }, { ...credentials, cloud: cloud.host });
    assert.equal(preview.request.url, `https://${cloud.host}/api/v1/orgs/50000000-0000-4000-8000-000000000220/sites`);
    assert.equal(preview.request.method, 'GET');
    assert.deepEqual(preview.request.query, { limit: 10, page: 1 });
    assert.equal(preview.sentToMist, false);
  }
});

test('invalid credential clouds, missing path inputs, and invalid query values fail clearly', () => {
  for (const cloud of ['api.eu.mist.com.evil.test', 'https://api.eu.mist.com', 'api.eu.mist.com:443', 'unknown.mist.com']) {
    assert.throws(() => createPreview(catalog, base, { ...credentials, cloud }), /documented Mist cloud/);
  }
  assert.throws(() => createPreview(catalog, { ...base, path_org_id: '' }, credentials), /path parameter org_id/);
  for (const queryParameters of [null, [], 'json-blob']) assert.throws(() => createPreview(catalog, { ...base, queryParameters }, credentials), /Add Query Parameter/);
  assert.throws(() => createPreview(catalog, { ...base, queryParameters: { unknown: 'x' } }, credentials), /unsupported query parameter unknown/);
  assert.throws(() => createPreview(catalog, { ...base, queryParameters: { limit: '10' } }, credentials), /integer/);
  assert.throws(() => createPreview(catalog, { ...base, queryParameters: { page: 0 } }, credentials), /at least 1/);
});

test('complex write bodies remain intact, and irrelevant stale bodies are excluded', () => {
  const body = { ssid: 'Synthetic WiFi', bands: ['24', '5'], nested: { enabled: true } };
  const op = catalog.operations.find((o) => o.id === 'updateSiteWlan')!;
  assert.ok(op);
  const write = createPreview(catalog, { scope: op.scope, resource: op.resource, operation: op.id, path_site_id: '50000000-0000-4000-8000-000000000022', path_wlan_id: '50000000-0000-4000-8000-000000000037', body: JSON.stringify(body) }, credentials);
  assert.equal(write.request.method, 'PUT');
  assert.deepEqual(write.request.body, body);
  assert.ok(!('body' in createPreview(catalog, { ...base, body }, credentials).request));
});

test('unknown prefixes and ambiguous operation IDs stop generation', () => {
  const spec = JSON.parse(readFileSync('oas/mist.openapi.json', 'utf8'));
  const classification = JSON.parse(readFileSync('oas/classification.json', 'utf8'));
  assert.throws(() => createCatalog({ ...spec, paths: { '/api/v1/new_scope': { get: { operationId: 'newOperation' } } } }, classification), /Unclassified/);
  const endpoint = { get: { operationId: 'sameId', tags: ['Orgs Sites'] } };
  assert.throws(() => createCatalog({ ...spec, paths: { '/api/v1/orgs/one': endpoint, '/api/v1/orgs/two': endpoint } }, classification), /duplicate operationId/);
});

test('node execution preserves item linking and supports continue-on-fail without HTTP', async () => {
  const fake = {
    getInputData: () => [{ json: {} }, { json: {} }],
    getCredentials: async () => credentials,
    getNodeParameter: (name: string, index: number, fallback?: unknown) => name === 'path_org_id' ? (index === 0 ? '50000000-0000-4000-8000-000000000060' : '') : (base as Record<string, unknown>)[name] ?? fallback,
    continueOnFail: () => true,
    getNode: () => ({ name: 'Mist Prototype', typeVersion: 1 }),
    helpers: { httpRequest: () => { throw new Error('Network must never be used'); } },
  };
  const [results] = await new Mist().execute.call(fake as any);
  assert.deepEqual(results.map((r) => r.pairedItem), [{ item: 0 }, { item: 1 }]);
  assert.equal(results[0].json.sentToMist, false);
  assert.match(String(results[1].json.error), /path parameter org_id/);
});

test('required encrypted credential fields use the complete cloud catalog and mask the token', () => {
  assert.deepEqual(description.credentials, [{ name: 'mistTokenApi', required: true }]);
  const credential = new MistTokenApi();
  const cloud = credential.properties.find((p) => p.name === 'cloud')!;
  assert.equal(cloud.required, true);
  assert.deepEqual(cloud.options?.map((o) => 'value' in o ? o.value : undefined), catalog.clouds.map((c) => c.host));
  const token = credential.properties.find((p) => p.name === 'token')!;
  assert.equal(token.required, true);
  assert.equal(token.typeOptions?.password, true);
  assert.equal(credential.properties.find((p) => p.name === 'orgId')?.required, undefined);
  assert.ok(!description.properties.some((p) => p.name === 'cloud'));
  assert.equal(credential.hideDomainRestrictionFields, true);
  assert.ok(!('authenticate' in credential));
  assert.ok(!('genericAuth' in credential));
  assert.ok(!('extends' in credential));
});

test('credential authentication is pinned to each exact selected cloud, regardless of legacy domain settings', async () => {
  for (const cloud of catalog.clouds) {
    const result = await authenticateMistRequest({ ...credentials, cloud: cloud.host, allowedHttpRequestDomains: 'all', allowedDomains: '*' }, {
      url: '/api/v1/self', baseURL: `https://${cloud.host}`, allowedDomains: '*',
      disableFollowRedirect: false, sendCredentialsOnCrossOriginRedirect: true, skipSslCertificateValidation: true,
      headers: { authorization: 'old', HOST: 'evil.test', Accept: 'application/json' },
    });
    assert.equal(result.url, `https://${cloud.host}/api/v1/self`);
    assert.equal(result.baseURL, undefined);
    assert.equal(result.allowedDomains, cloud.host);
    assert.equal(result.disableFollowRedirect, true);
    assert.equal(result.sendCredentialsOnCrossOriginRedirect, false);
    assert.equal(result.skipSslCertificateValidation, false);
    assert.deepEqual(result.headers, { Accept: 'application/json', Authorization: `Token ${credentials.token}` });
  }
});

test('credential authentication rejects other clouds, lookalikes, insecure URLs and embedded credentials', async () => {
  for (const url of [
    'https://api.mist.com/api/v1/self', 'https://evil.test/', 'https://api.eu.mist.com.evil.test/',
    'https://api.eu.mist.com./', 'https://api.eu.mist.com:8443/', 'http://api.eu.mist.com/',
    'https://user:secret@api.eu.mist.com/', '//evil.test/path', 'not a URL', '',
  ]) {
    const input = { url, headers: { Accept: 'application/json' } };
    const before = structuredClone(input);
    await assert.rejects(authenticateMistRequest({ ...credentials, allowedHttpRequestDomains: 'all' }, input), /Mist|selected cloud/);
    assert.deepEqual(input, before);
    assert.ok(!input.headers.hasOwnProperty('Authorization'));
  }
});

test('credential organization is a fallback; explicit path values take precedence and tokens never enter output', () => {
  const configured = { ...credentials, orgId: '50000000-0000-4000-8000-000000000061' };
  const fallback = createPreview(catalog, { ...base, path_org_id: '', cloud: 'evil.test' }, configured);
  assert.equal(fallback.request.url, 'https://api.eu.mist.com/api/v1/orgs/50000000-0000-4000-8000-000000000061/sites');
  assert.equal(createPreview(catalog, base, configured).request.url, 'https://api.eu.mist.com/api/v1/orgs/50000000-0000-4000-8000-000000000021/sites');
  assert.ok(!JSON.stringify(fallback).includes(configured.token));
  assert.equal(fallback.authentication.upstreamValidated, false);
  for (const token of ['', ' ', 'Token secret', 'secret\nheader']) {
    assert.throws(() => createPreview(catalog, base, { ...credentials, token }), /API token/);
  }
});

test('query builder fields match the OAS for every operation and required path fields are present', () => {
  for (const op of catalog.operations) {
    const values = { scope: op.scope, resource: op.resource, operation: op.id, executionMode: 'preview' };
    // displayParameter expects the active defaults, including the slot mode
    // that reveals the original numeric path input in saved workflows.
    for (const p of op.parameters.filter(p => p.slot)) {
      const mode = description.properties.find(f => f.name === 'path_' + p.name + '_slot' &&
        NodeHelpers.displayParameter(values, f, { typeVersion:1 }, description));
      assert.equal(mode?.type,'options');
      assert.equal(mode?.default,'manual');
      Object.assign(values,{ [mode!.name]:mode!.default });
    }
    const visible = description.properties.filter((p) => NodeHelpers.displayParameter(values, p, { typeVersion: 1 }, description));
    assert.ok(!visible.some((p) => p.name === 'query'), op.id);
    const optional = op.parameters.filter((p) => p.in === 'query' && !p.required);
    const collections = visible.filter((p) => p.name === 'queryParameters');
    assert.equal(collections.length, optional.length ? 1 : 0, op.id);
    if (optional.length) assert.deepEqual(collections[0].options?.map((p) => p.name), optional.flatMap((p) =>
      p.reference ? [p.reference.inputName, p.name] : p.csv ? [p.name, p.csv.inputName] : [p.name]), op.id);
    for (const p of optional.filter(p => p.csv)) {
      const field = collections[0].options?.find(f => f.name === p.csv.inputName);
      assert.equal(field?.type, p.csv.kind === 'integer' ? 'number' : 'multiOptions');
      assert.deepEqual(field?.default, []);
      if (p.csv.kind === 'integer') assert.equal(field.typeOptions?.multipleValues, true);
      else assert.deepEqual(field.options.map(option => option.value),
        p.csv.kind === 'boolean' ? [true,false] : ['*', ...p.schema.enum]);
    }
    for (const p of op.parameters.filter((p) => p.in === 'path' || (p.in === 'query' && p.required))) {
      const field = visible.find((f) => f.name === `${p.in === 'path' ? 'path' : 'query'}_${p.name}`);
      assert.ok(field, `${op.id}: ${p.in}.${p.name}`);
      assert.equal(field.required, p.name === 'org_id' && p.in === 'path' ? false : true);
    }
  }
});

test('query lists preserve false and zero, validate enums, and omit unselected defaults', () => {
  const op = catalog.operations.find((o) => o.id === 'countOrgMxEdges')!;
  const params = { scope: op.scope, resource: op.resource, operation: op.id, path_org_id: '50000000-0000-4000-8000-000000000201', queryParameters: { stats: false, limit: 0 } };
  assert.deepEqual(createPreview(catalog, params, credentials).request.query, { stats: false, limit: 0 });
  assert.deepEqual(createPreview(catalog, { ...params, queryParameters: {} }, credentials).request.query, {});
  assert.throws(() => createPreview(catalog, { ...params, queryParameters: { distinct: 'undocumented' } }, credentials), /documented value/);
});

test('required query parameters are enforced independently of the optional collection', () => {
  const op = catalog.operations.find((o) => o.id === 'listStates')!;
  const params = { scope: op.scope, resource: op.resource, operation: op.id };
  assert.throws(() => createPreview(catalog, params, credentials), /query parameter country_code/);
  assert.deepEqual(createPreview(catalog, { ...params, query_country_code: 'FR' }, credentials).request.query, { country_code: 'FR' });
});

test('payload guidance resolves references, marks required fields, and never joins the request body', () => {
  const op = catalog.operations.find((o) => o.id === 'createOrgSite')!;
  assert.ok(op.payload?.fields.some((f) => f.path === 'name' && f.required && f.type === 'string'));
  assert.ok(op.payload?.fields.some((f) => f.path === 'country_code' && f.description));
  const params = { scope: op.scope, resource: op.resource, operation: op.id, path_org_id: '50000000-0000-4000-8000-000000000201', body: '{"name":"Synthetic Site"}', bodyMode: 'json', showPayloadGuidance: true, payloadExample_createOrgSite: '{"ignored":true}' };
  assert.deepEqual(createPreview(catalog, params, credentials).request.body, { name: 'Synthetic Site' });
  assert.throws(() => createPreview(catalog, { ...params, body: '{}' }, credentials), /required field name/);
  assert.throws(() => createPreview(catalog, { ...params, body: '{broken' }, credentials), /valid JSON/);
  const visible = description.properties.filter((p) => NodeHelpers.displayParameter(params, p, { typeVersion: 1 }, description));
  assert.equal(visible.find(p => p.name === 'payloadFieldReference')?.displayName, 'Browse Available JSON Fields');
  const simplified = description.properties.filter(p => NodeHelpers.displayParameter({ ...params, bodyMode: 'fields' }, p, { typeVersion: 1 }, description));
  assert.ok(simplified.some(p => p.name === 'bodyFields_createOrgSite'));
  assert.ok(!simplified.some(p => /^(showPayloadGuidance|payloadFieldReference|payloadExample_|body$)/.test(p.name)));
  assert.ok(visible.some((p) => p.name === 'payloadExample_createOrgSite' && p.typeOptions?.editorIsReadOnly));
});

test('payload schema inspection preserves ref descriptions, allOf requirements and union guidance', () => {
  const spec = { components: { schemas: { base: { type: 'object', required: ['name'], properties: { name: { type: 'string', description: 'Original' }, serverOnly: { type: 'string', readOnly: true } } },
    name: { type: 'string', description: 'Referenced name' } } } };
  const body = { content: { 'application/json': { schema: { allOf: [{ $ref: '#/components/schemas/base' }, { properties: { name: { $ref: '#/components/schemas/name', description: 'Local description' } } }] } } } };
  const help = bodyGuidance(spec, body)!;
  assert.deepEqual(help.required, ['name']);
  assert.equal(help.fields.find((f) => f.path === 'name')?.description, 'Local description');
  assert.ok(!help.fields.some((f) => f.path === 'serverOnly'));
  assert.deepEqual(help.examples[0].value, { name: 'string' });
  const device = catalog.operations.find((o) => o.id === 'updateSiteDevice')!;
  assert.equal(device.payload?.variants, 3);
  assert.equal(device.payload?.discriminator, 'type');
});

test('Simplified WLAN help includes OAS constraints on root and nested attributes', () => {
  const fields: any = description.properties.find(p => p.name === 'bodyFields_createSiteWlan');
  const control = (options: any[], name: string) => options.find(option => option.name === name);
  assert.match(control(fields.options, 'max_num_clients').description, /Minimum: 0. Maximum: 128/);
  const auth = control(fields.options, 'auth').options[0].values;
  const attributes = control(auth, '_optional').options;
  assert.match(control(attributes, 'anticlog_threshold').description, /SAE anti-clogging.*Minimum: 16. Maximum: 32/);
});

test('unformatted installer site names remain URL-encoded as one path segment', () => {
  const preview = createPreview(catalog, {
    scope: 'installer', resource: 'installer:maps', operation: 'listInstallerMaps',
    path_org_id: base.path_org_id, path_site_name: 'Paris/West Wing',
  }, credentials);
  assert.ok(preview.request.url.endsWith('/sites/Paris%2FWest%20Wing/maps'));
});
