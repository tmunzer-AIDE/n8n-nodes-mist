import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { attachReferences } from '../scripts/object-references.mjs';
import { createPreview } from '../lib/preview.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');

const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: 'default-org' };
const operationFor = (id: string) => catalog.operations.find(operation => operation.id === id)!;
const locator = (value: string, mode = 'list') => ({ __rl: true, mode, value, cachedResultName: 'Display label must never become an ID' });
const parametersFor = (id: string) => {
  const operation = operationFor(id);
  return { scope: operation.scope, resource: operation.resource, operation: id, executionMode: 'preview', bodyMode: 'fields', [`bodyField_${id}_name`]: 'Synthetic site', path_org_id: locator('50000000-0000-4000-8000-000000000058', 'id'), path_site_id: locator('50000000-0000-4000-8000-000000000059') };
};
const referenceFor = (id: string) => operationFor(id).bodyEditor!.fields.find(field => field.name === 'sitegroup_ids')!.reference!;
const page = (body: unknown[], total = body.length, current = 1, limit = body.length || 1) => ({ statusCode: 200, headers: { 'X-Page-Total': String(total), 'X-Page-Limit': String(limit), 'X-Page-Page': String(current) }, body });
function methodContext(parameters: Record<string, unknown>, http: (options: any) => Promise<unknown>, overrideCredentials = credentials) {
  return { getNodeParameter: (name: string, fallback: unknown) => parameters[name] ?? fallback, getCredentials: async () => overrideCredentials, helpers: { httpRequest: http } } as any;
}

test('site editors expose repeated native locators with parent, mode and action dependencies', () => {
  for (const id of ['createOrgSite', 'updateSiteInfo']) {
    const operation = operationFor(id);
    const collection = new Mist().description.properties.find(property => property.name === operation.bodyEditor!.collection)!;
    const field = collection.options!.find((field: any) => field.name === referenceFor(id).inputName) as any;
    assert.equal(field.type, 'fixedCollection');
    assert.equal(field.typeOptions.multipleValues, false);
    assert.deepEqual(field.default, { selection: { ids: [] } });
    const entry = field.options[0].values[0];
    assert.equal(entry.type, 'resourceLocator');
    assert.deepEqual(entry.default, { __rl: true, mode: 'id', value: '' });
    assert.equal(entry.modes.find((mode: any) => mode.name === 'list').typeOptions.searchListMethod, referenceFor(id).lookup);
    for (const dependency of ['executionMode', 'allowLiveLookups', 'scope', 'resource', 'operation', 'bodyMode', id === 'createOrgSite' ? 'path_org_id' : 'path_site_id']) assert.ok(entry.typeOptions.loadOptionsDependsOn.includes(dependency));
    assert.equal(operation.api.confirm, true);
  }
});

test('body reference arrays preserve IDs, resolved expressions, empty arrays and omission without leaking locator metadata', () => {
  for (const id of ['createOrgSite', 'updateSiteInfo']) {
    const parameters = parametersFor(id);
    const collection = operationFor(id).bodyEditor!.collection;
    assert.deepEqual(createPreview(catalog, parameters, credentials).request.body, { name: 'Synthetic site' });
    for (const input of [[], ['00000000-0000-4000-8000-000000000004', '00000000-0000-4000-8000-000000000003']]) {
      const body = createPreview(catalog, { ...parameters, [collection]: { sitegroup_ids: input } }, credentials).request.body as any;
      assert.deepEqual(body.sitegroup_ids, input.map(entry => typeof entry === 'string' ? entry : entry.value));
      assert.ok(!JSON.stringify(body).includes('cachedResultName'));
    }
    for (const input of [{}, { selection: { ids: [] } }, { selection: { ids: [locator('00000000-0000-4000-8000-000000000001'), locator('00000000-0000-4000-8000-000000000002', 'id'), '00000000-0000-4000-8000-000000000003'] } }]) {
      assert.deepEqual((createPreview(catalog, { ...parameters, [collection]: { [referenceFor(id).inputName]: input } }, credentials).request.body as any).sitegroup_ids, input.selection?.ids.map(entry => typeof entry === 'string' ? entry : entry.value) ?? []);
    }
    for (const input of [null, 'not-an-array', [locator('')], [{}], [null], [5], [locator('id', 'credential')], { unknown: [] }, { selection: 'invalid' }, { selection: { ids: [locator('id')], extra: 'invalid' } }, { selection: { ids: [null] } }, { selection: { ids: null } }, { selection: { ids: 'invalid' } }]) assert.throws(() => createPreview(catalog, { ...parameters, [collection]: { [referenceFor(id).inputName]: input } }, credentials), /Body\.sitegroup_ids/);
    assert.throws(() => createPreview(catalog, { ...parameters, [collection]: { sitegroup_ids: ['legacy'], [referenceFor(id).inputName]: {} } }, credentials), /choose either/);
    const json = { name: 'JSON site', sitegroup_ids: ['00000000-0000-4000-8000-000000000005'] };
    assert.deepEqual(createPreview(catalog, { ...parameters, bodyMode: 'json', body: json, [collection]: { sitegroup_ids: [locator('ignored')] } }, credentials).request.body, json);
    assert.throws(() => createPreview(catalog, { ...parameters, bodyMode: 'json', body: { name: 'JSON site', sitegroup_ids: [locator('invalid-in-json')] } }, credentials), /Body\.sitegroup_ids/);
  }
});

test('body lookups remain opt-in and only belong to the selected field-mode actions', async () => {
  const method = new Mist().methods.listSearch[referenceFor('createOrgSite').lookup];
  const noRequest = async () => assert.fail('Rejected lookup must not contact Mist');
  await assert.rejects(method.call(methodContext(parametersFor('createOrgSite'), noRequest)), /Enable Load Resource Lists/);
  await assert.rejects(method.call(methodContext({ ...parametersFor('createOrgSite'), allowLiveLookups: true, bodyMode: 'json' }, noRequest)), /does not belong/);
  await assert.rejects(method.call(methodContext({ ...parametersFor('createSiteWlan'), allowLiveLookups: true }, noRequest)), /does not belong/);
});

test('native n8n parameter normalization preserves omitted versus explicitly empty reference lists', () => {
  const description = new Mist().description;
  for (const id of ['createOrgSite', 'updateSiteInfo']) {
    const collection = operationFor(id).bodyEditor!.collection;
    for (const ids of [undefined, [], [locator('00000000-0000-4000-8000-000000000006')], ['00000000-0000-4000-8000-000000000004']]) {
      const fields = ids === undefined ? {} : typeof ids[0] === 'string' ? { sitegroup_ids: ids } : { [referenceFor(id).inputName]: { selection: { ids } } };
      const values = { ...parametersFor(id), [collection]: fields };
      const normalized = NodeHelpers.getNodeParameters(description.properties, values, false, false, { typeVersion: 1 }, description);
      const resolved = NodeHelpers.getNodeParameters(description.properties, normalized, true, false, { typeVersion: 1 }, description);
      const result = createPreview(catalog, resolved, credentials).request.body as any;
      if (ids === undefined) assert.equal(Object.hasOwn(result, 'sitegroup_ids'), false);
      else assert.deepEqual(result.sitegroup_ids, ids.map(entry => typeof entry === 'string' ? entry : entry.value));
    }
  }
});

test('create-site group lists use the action organization or credential fallback and filter every page', async () => {
  const method = new Mist().methods.listSearch[referenceFor('createOrgSite').lookup];
  for (const parent of [locator('50000000-0000-4000-8000-000000000058', 'id'), '']) {
    const org = parent ? '50000000-0000-4000-8000-000000000058' : credentials.orgId;
    const paths: string[] = [];
    const result = await method.call(methodContext({ ...parametersFor('createOrgSite'), path_org_id: parent, allowLiveLookups: true }, async options => {
      paths.push(options.url);
      assert.equal(options.method, 'GET');
      assert.equal(options.headers.Authorization, `Token ${credentials.token}`);
      assert.equal(options.url, `https://${credentials.cloud}/api/v1/orgs/${org}/sitegroups`);
      const current = Number(options.qs.page);
      return page([{ id: `group-${current}`, name: current === 1 ? 'France' : 'Remote Offices', org_id: org, secret: 'NEVER_RETURN_SECRET' }], 2, current, 1);
    }), 'remote');
    assert.equal(paths.length, 2);
    assert.deepEqual(result.results.map((result: any) => result.value), ['group-2']);
    assert.ok(!JSON.stringify(result).includes('NEVER_RETURN'));
  }
});

test('update-site group lists resolve the actual site organization on every parent change', async () => {
  const method = new Mist().methods.listSearch[referenceFor('updateSiteInfo').lookup];
  for (const site of ['first-site', 'second-site/encoded']) {
    const requests: string[] = [];
    const actualOrg = `${site}-actual-org`;
    const result = await method.call(methodContext({ ...parametersFor('updateSiteInfo'), path_site_id: locator(site), lookupOrgId: 'unrelated-lookup-org', allowLiveLookups: true }, async options => {
      requests.push(options.url);
      if (requests.length === 1) {
        assert.equal(options.url, `https://${credentials.cloud}/api/v1/sites/${encodeURIComponent(site)}`);
        return { statusCode: 200, headers: {}, body: { id: site, org_id: actualOrg } };
      }
      assert.equal(options.url, `https://${credentials.cloud}/api/v1/orgs/${encodeURIComponent(actualOrg)}/sitegroups`);
      return page([{ id: 'group', name: 'Correct scope', org_id: actualOrg }]);
    }));
    assert.equal(requests.length, 2);
    assert.equal(result.results[0].value, 'group');
  }
});

test('missing context, invalid site details and cross-organization group responses fail clearly', async () => {
  const method = new Mist().methods.listSearch[referenceFor('updateSiteInfo').lookup];
  await assert.rejects(method.call(methodContext({ ...parametersFor('updateSiteInfo'), path_site_id: '', allowLiveLookups: true }, async () => assert.fail('Missing site cannot send HTTP'))), /Select a site/);
  for (const site of [{ id: 'wrong-site', org_id: 'org' }, { id: '50000000-0000-4000-8000-000000000059' }, { id: '50000000-0000-4000-8000-000000000059', org_id: '' }]) {
    let requests = 0;
    await assert.rejects(method.call(methodContext({ ...parametersFor('updateSiteInfo'), allowLiveLookups: true }, async () => {
      assert.equal(++requests, 1);
      return { statusCode: 200, headers: {}, body: site };
    })), /no usable organization/);
  }
  const create = new Mist().methods.listSearch[referenceFor('createOrgSite').lookup];
  await assert.rejects(create.call(methodContext({ ...parametersFor('createOrgSite'), path_org_id: '', allowLiveLookups: true }, async () => assert.fail('Missing organization cannot send HTTP'), { ...credentials, orgId: '' })), /Select an organization/);
  await assert.rejects(create.call(methodContext({ ...parametersFor('createOrgSite'), allowLiveLookups: true }, async () => page([{ id: 'wrong-org-group', name: 'Wrong', org_id: 'unrelated-org' }]))), /outside the selected parent scope/);
});

test('per-item body references resolve without lookup traffic during Preview execution', async () => {
  const id = 'updateSiteInfo';
  const parameters = parametersFor(id);
  const [items] = await new Mist().execute.call({
    getInputData: () => [{ json: {} }, { json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, index: number, fallback: unknown) => name === operationFor(id).bodyEditor!.collection ? { [referenceFor(id).inputName]: { selection: { ids: [locator(`00000000-0000-4000-8000-00000000001${index}`), `00000000-0000-4000-8000-00000000002${index}`] } } } : (parameters as Record<string, unknown>)[name] ?? fallback,
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: async () => assert.fail('Preview payload construction must not perform lookups or writes') },
  } as any);
  assert.deepEqual(items.map(item => (item.json.request as any).body.sitegroup_ids), [['00000000-0000-4000-8000-000000000010', '00000000-0000-4000-8000-000000000020'], ['00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000021']]);
  assert.deepEqual(items.map(item => item.pairedItem), [{ item: 0 }, { item: 1 }]);
  assert.ok(items.every(item => item.json.sentToMist === false));
});

test('reference contracts reject schema, source and parent drift', () => {
  for (const variant of ['field', 'source', 'parent', 'siteRead', 'unknown']) {
    const copy: any = structuredClone(catalog);
    const id = variant === 'unknown' ? 'unknownOperation' : variant === 'siteRead' ? 'updateSiteInfo' : 'createOrgSite';
    const mapping = { operationId: 'listOrgSiteGroups', parameter: 'sitegroup_id', wire: 'array',
      context: ['parent', 'siteRead'].includes(variant) ? 'siteOrganization' : 'pathOrganization' };
    if (variant === 'field') copy.operations.find((op: any) => op.id === id).bodyEditor.fields.find((field: any) => field.name === 'sitegroup_ids').schema.type = 'string';
    if (variant === 'source') copy.resourceLookups.find((lookup: any) => lookup.lookupId === referenceFor(id).lookup).identifier = 'name';
    if (variant === 'siteRead') delete copy.operations.find((op: any) => op.id === 'getSiteInfo').api;
    assert.throws(() => attachReferences(copy, [{ id, location: 'body', path: 'sitegroup_ids', mapping }]), /reference|discovery/i);
  }
});
