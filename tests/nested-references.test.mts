import { scopedLabels } from './selection-labels.mts';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import example from '../examples/nested-references.local.json' with { type: 'json' };
import { dictionaryResolver } from '../scripts/dictionary-references.mjs';
import { attachReferences } from '../scripts/object-references.mjs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import { buildBodyFromFields } from '../lib/body.ts';

const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const node = new Mist();
const { description } = node;
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: 'unrelated-org' };
const locator = (value: string | null) => ({ __rl: true, mode: 'list', value, cachedResultName: 'LABEL_ONLY' });
const selection = (...ids: unknown[]) => ({ selection: { ids } });
const entries = coverage.filter(row => row.location === 'body' && row.field.includes('.'));
function normalize(params: any) {
  const convert = (value: any, defaults: boolean) => NodeHelpers.getNodeParameters(description.properties, value, defaults, false, { typeVersion: 1 }, description);
  return convert(convert(params, false), true);
}

test('every reviewed nested selector is in its parent form and survives native parameter normalization', () => {
  assert.ok(entries.length > 100);
  for (const row of entries) {
    const op = catalog.operations.find(o => o.id === row.operation)!;
    const editor = op.bodyEditor!;
    const path = row.field.split('.');
    const label = op.id + '.' + row.field;
    let field: any = editor.fields.find(f => f.name === path[0]);
    const key = field.required ? field.parameter : editor.collection;
    let input: any = description.properties.find(p => p.name === key)!;
    if (!field.required) input = input.options.find((item: any) => item.name === field.name);
    const parents = [];
    for (const name of path.slice(1)) {
      parents.push(field);
      const options = field.encoding === 'object' ? input.options : input.options[0].values.find((v: any) => v.name === '_optional').options;
      field = field.children.find((child: any) => child.name === name);
      assert.ok(options.some((item: any) => item.name === name), label);
      input = options.find((item: any) => item.name === (field.reference?.inputName ?? name));
    }
    const ref = field.reference;
    const control = ref.wire === 'dictionary' ? input.options[0].values[0] : ref.lookupOnly ? input.options[0].values[1] : ref.multiple ? input.options[0].values[0] : input;
    assert.equal(control.type, 'resourceLocator', label);
    assert.equal(control.modes.find((m: any) => m.name === 'list').typeOptions.searchListMethod, ref.method);
    assert.equal(typeof (node.methods.listSearch as any)[ref.method], 'function');
    assert.ok(control.typeOptions.loadOptionsDependsOn.includes('bodyMode'));
    const parentKey = ref.context === 'pathOrganization' ? 'path_org_id' : ref.context === 'pathMsp' ? 'path_msp_id' : 'path_site_id';
    if (ref.context === 'existing') assert.deepEqual(
      control.typeOptions.loadOptionsDependsOn.filter((k: string) => k.startsWith('path_')),
      catalog.resourceLookups.find(d => d.lookupId === ref.lookup)!.parents.map(key => 'path_' + key));
    else assert.ok(control.typeOptions.loadOptionsDependsOn.includes(parentKey));
    const value = ref.wire === 'dictionary' ? { entry: [{ key: locator('chosen'), value: 0 }] } : ref.lookupOnly ? { selection: { lookupParent: locator('org'), ...(ref.multiple ? { ids: [locator('chosen')] } : { id: locator('chosen') }) } }
      : ref.multiple ? selection(locator('chosen'), locator('second')) : locator('chosen');
    let wrapped: any = { [ref.inputName]: value };
    for (const parent of parents.slice().reverse()) {
      if (parent.encoding !== 'object') {
        const entry = { _optional: wrapped };
        wrapped = { entry: parent.encoding === 'rows' ? [entry] : entry };
      }
      if (!parent.required) wrapped = { [parent.name]: wrapped };
    }
    const result = normalize({ scope: op.scope, resource: op.resource, operation: op.id, bodyMode: 'fields', [key]: wrapped });
    let saved = result[key];
    for (const parent of parents) {
      if (!parent.required) saved = saved[parent.name];
      if (parent.encoding === 'rows') saved = saved.entry[0]._optional;
      if (parent.encoding === 'group') saved = saved.entry._optional;
    }
    assert.deepEqual(saved[ref.inputName], value, label);
  }
});

test('preview and confirmed writes resolve nested IDs without list reads or hidden JSON', async () => {
  for (const step of example.nodes.slice(1)) {
    const params = normalize(step.parameters);
    const expected = params.operation === 'updateSiteWlan'
      ? { ssid: 'Example Wi-Fi', radsec: { mxcluster_ids: ['00000000-0000-4000-8000-000000000108'] } }
      : { gateway: { name: 'Example gateway', networks: [{ name: 'Staff', zone_id: '00000000-0000-4000-8000-000000000116' }] } };
    assert.deepEqual(createPreview(catalog, params, credentials).request.body, expected);
    const sent: any[] = [];
    const values = { ...params, executionMode: 'request', ['confirm_' + params.operation]: true };
    await node.execute.call({
      getInputData: () => [{ json: {} }], getCredentials: async () => credentials, getNode: () => step,
      getNodeParameter: (name: string, _: number, fallback: unknown) => values[name] ?? fallback,
      helpers: { httpRequest: async (req: any) => { sent.push(req); return { statusCode: 200, headers: {}, body: {} }; } },
      continueOnFail: () => false,
    } as any);
    assert.deepEqual(sent.map(req => req.method), ['PUT']);
    assert.deepEqual(sent[0].body, expected);
  }
});

test('nested references keep manual values, omission, null and empty arrays distinct and reject collisions per row', () => {
  function build(id: string, fields: object) {
    const editor = catalog.operations.find(o => o.id === id)!.bodyEditor!;
    return buildBodyFromFields(editor, { [editor.collection]: fields, bodyField_createSiteWlan_ssid: 'Test' });
  }
  const ap = (fields: object) => build('updateSiteDevice', { device_ap: fields });
  assert.deepEqual(ap({}), {});
  assert.deepEqual(ap({ deviceprofile_id_selection: locator(null), map_id_selection: 'resolved-expression' }), { deviceprofile_id: null, map_id: 'resolved-expression' });
  assert.deepEqual(ap({ map_id: 'manual' }), { map_id: 'manual' });
  assert.throws(() => ap({ map_id_selection: locator('') }), /enter its ID/);
  assert.throws(() => ap({ map_id: 'raw', map_id_selection: locator('chosen') }), /choose either/);
  assert.deepEqual(build('createSiteWlan', { radsec: { mxcluster_ids_selection: selection() } }), { ssid: 'Test', radsec: { mxcluster_ids: [] } });
  assert.deepEqual(build('createSiteWlan', { radsec: { mxcluster_ids_selection: selection('first', locator('second')) } }), { ssid: 'Test', radsec: { mxcluster_ids: ['first', 'second'] } });
  const network = (values: object) => ({ name: 'Staff', _optional: values });
  const gateway = (values: object) => build('updateSiteSettings', { gateway: { entry: { name: 'Edge', _optional: { networks: { entry: [network({ zone_id: 'one' }), network(values)] } } } } });
  assert.deepEqual(gateway({ zone_id_selection: locator('two') }), { gateway: { name: 'Edge', networks: [{ name: 'Staff', zone_id: 'one' }, { name: 'Staff', zone_id: 'two' }] } });
  assert.throws(() => gateway({ zone_id: 'raw', zone_id_selection: 'chosen' }), /networks\[1\].zone_id: choose either/);
});

test('nested site lookup follows the actual site organization and remains separate from the path picker', async () => {
  const op = catalog.operations.find(o => o.id === 'updateSiteSettings')!;
  const params: any = { scope: op.scope, resource: op.resource, operation: op.id, bodyMode: 'fields', path_site_id: locator('50000000-0000-4000-8000-000000000208'), lookupOrgId: 'lookup-org' };
  const urls: string[] = [];
  const ctx = { getCredentials: async () => credentials, getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    helpers: { httpRequest: async ({ url }: any) => {
      urls.push(new URL(url).pathname);
      if (url.endsWith('/sites/50000000-0000-4000-8000-000000000208')) return { statusCode: 200, headers: {}, body: { id: '50000000-0000-4000-8000-000000000208', org_id: 'actual-org' } };
      return { statusCode: 200, headers: { 'x-page-total': '1', 'x-page-limit': '100', 'x-page-page': '1' }, body: [{ id: 'site', name: 'Office', secret: 'SECRET' }] };
    } } };
  const path = (node.methods.listSearch as any)[op.lookups!.site_id!];
  const nested = (node.methods.listSearch as any)['nested_' + op.lookups!.site_id!];
  await assert.rejects(nested.call(ctx), /Enable Load/);
  params.allowLiveLookups = true;
  params.bodyMode = 'json';
  await assert.rejects(nested.call(ctx), /does not belong/);
  params.bodyMode = 'fields';
  assert.ok(!JSON.stringify(await nested.call(ctx, 'office')).includes('SECRET'));
  await path.call(ctx);
  assert.deepEqual(urls, ['/api/v1/sites/50000000-0000-4000-8000-000000000208', '/api/v1/orgs/actual-org/sites', '/api/v1/orgs/lookup-org/sites']);
});

test('generation rejects stale nested paths, wire types and wrong parents', () => {
  for (const variant of ['path', 'shape', 'context']) {
    const mapping = { operationId: 'listOrgMxEdgeClusters', parameter: 'mxcluster_id',
      context: variant === 'context' ? 'pathSite' : 'siteOrganization', wire: variant === 'shape' ? 'scalar' : 'array' };
    const path = variant === 'path' ? 'missing.mxcluster_ids' : 'radsec.mxcluster_ids';
    assert.throws(() => attachReferences(structuredClone(catalog), [{ id: 'createSiteWlan', location: 'body', path, mapping }]), /reference/i);
  }
});

test('template targeting stays optional and alarm suppression has no inferred organization selector', () => {
  for (const id of ['createOrgTemplate', 'updateOrgTemplate', 'suppressOrgAlarm']) {
    const editor = catalog.operations.find(o => o.id === id)!.bodyEditor!;
    const ref = editor.fields.find(f => f.name === 'applies')!.children!.find(f => f.name === 'org_id')!.reference;
    if (id === 'suppressOrgAlarm') {
      assert.equal(ref, undefined);
      continue;
    }
    const params = { ['bodyField_' + id + '_name']: 'Example' };
    assert.deepEqual(buildBodyFromFields(editor, params), { name: 'Example' });
    assert.deepEqual(buildBodyFromFields(editor, { ...params, [editor.collection]: {
      applies: { [ref!.inputName]: locator('selected') },
    } }), { name: 'Example', applies: { org_id: 'selected' } });
  }
});

test('default provider searches saved realm mappings only and keeps manual IDs available', async () => {
  const op = catalog.operations.find(o => o.id === 'updateOrgSettings')!;
  const editor = op.bodyEditor!;
  const ref = editor.fields.find(f => f.name === 'mist_nac')!.children!.find(f => f.name === 'default_idp_id')!.reference!;
  const params: any = { scope: op.scope, resource: op.resource, operation: op.id, bodyMode: 'fields',
    path_org_id: locator('selected'), allowLiveLookups: true };
  const lookup = (body: object, filter = '') => new Mist().methods.listSearch[ref.method!].call({
    getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
    getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
    helpers: { httpRequest: async ({ url }: any) => {
      assert.equal(new URL(url).pathname, '/api/v1/orgs/selected/setting');
      return { statusCode: 200, headers: {}, body };
    } },
  } as any, filter);
  const row = { id: 'provider', user_realms: ['north.example', 'west.example'], secret: 'private' };
  const result = await lookup({ mist_nac: { idps: [row, row], default_idp_id: 'other' } }, 'west');
  assert.deepEqual(result.results.map(r => r.value), ['provider']);
  assert.ok(!JSON.stringify(result).includes('private'));
  assert.deepEqual((await lookup({})).results, []);
  await assert.rejects(lookup({ org_id: 'wrong', mist_nac: { idps: [row] } }), /outside/);
  await assert.rejects(lookup({ mist_nac: { idps: [{ id: 1 }] } }), /expected id/);
  for (const input of [{ default_idp_id: 'provider' }, { [ref.inputName]: locator('provider') }]) {
    assert.deepEqual(buildBodyFromFields(editor, { [editor.collection]: { mist_nac: input } }),
      { mist_nac: { default_idp_id: 'provider' } });
  }
});

test('dictionary rows preserve omission, explicit empty maps, zero, raw JSON and unique trimmed IDs', () => {
  const editor = catalog.operations.find(o => o.id === 'createSiteWlan')!.bodyEditor!;
  const build = (app_limit: object) => buildBodyFromFields(editor, {
    bodyField_createSiteWlan_ssid: 'Lab', [editor.collection]: { app_limit },
  });
  const rows = (...entry: any[]) => ({ wxtag_ids_selection: { entry } });
  const expected = (wxtag_ids: object) => ({ ssid: 'Lab', app_limit: { wxtag_ids } });
  assert.deepEqual(build({}), { ssid: 'Lab', app_limit: {} });
  assert.deepEqual(build(rows()), expected({}));
  assert.deepEqual(build(rows({ key: locator('a'), value: 0 }, { key: { __rl: true, mode: 'id', value: 'b' }, value: 20 })),
    expected({ a: 0, b: 20 }));
  assert.deepEqual(build({ wxtag_ids: '{"a":0}' }), expected({ a: 0 }));
  assert.throws(() => build({ wxtag_ids: '{}', ...rows() }), /choose either/);
  assert.throws(() => build(rows({ key: locator('a'), value: 1 }, { key: ' a ', value: 2 })), /duplicate/);
  for (const row of [{ key: '', value: 1 }, { key: '__proto__', value: 1 }, { key: 'x' },
    { key: 'x', value: '12' }, { key: 'x', value: 1.5 }, { key: 'x', value: null }, { key: 'x', value: 5, extra: true }])
    assert.throws(() => build(rows(row)));
});

test('all six dictionary lists isolate matching hostname tags from ordinary tag arrays', async () => {
  const bindings = entries.filter(row => row.wire === 'dictionary');
  assert.equal(bindings.length, 6);
  for (const row of bindings) {
    const op = catalog.operations.find(o => o.id === row.operation)!;
    const site = op.scope === 'sites';
    const owner = site ? 'site_id' : 'org_id';
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields',
      path_site_id: 'chosen-site', path_org_id: 'chosen-org' };
    const tag = { [owner]: params['path_' + owner], type: 'match', match: 'hostname', name: 'Lab', id: 'good', values: ['SECRET'] };
    let calls = 0;
    const load = () => (node.methods.listSearch as any)['nested_' + row.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => credentials, helpers: { httpRequest: async (req: any) => {
        calls++;
        assert.equal(req.method, 'GET');
        assert.ok(req.url.endsWith(site ? '/sites/chosen-site/wxtags' : '/orgs/chosen-org/wxtags'));
        return { statusCode: 200, headers: { 'x-page-total': '4', 'x-page-limit': '100', 'x-page-page': '1' }, body: [tag, tag, { ...tag, type: 'client', id: 'wrong' },
          { ...tag, match: 'app', id: 'other' }] };
      } },
    }, 'lab');
    await assert.rejects(load(), /Enable Load/);
    params.allowLiveLookups = true;
    params.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    assert.equal(calls, 0);
    params.bodyMode = 'fields';
    assert.deepEqual(scopedLabels((await load()).results), [{ name: 'Lab', value: 'good', description: 'good' }]);
    tag[owner] = 'other';
    await assert.rejects(load(), /scope/);
  }
  assert.equal(coverage.find(r => r.operation === 'createSiteWlan' && r.field === 'wxtag_ids')!.wire, 'array');
});

test('dictionary discovery requires explicit key evidence and rejects stale eligibility rules', () => {
  const path = '/api/v1/sites/{site_id}/widgets';
  const string = { type: 'string' };
  const schema = { type: 'array', items: { type: 'object', properties: {
    id: string, site_id: string, kind: { type: 'string', enum: ['public'] },
  } } };
  const spec = { paths: { [path]: { get: { responses: { 200: { content: { 'application/json': { schema } } } } } } } };
  const read = { id: 'listWidgets', path, method: 'GET', scope: 'sites', parameters: [],
    api: { response: 'array', pagination: 'page', confirm: false } };
  const scoped = { context: 'pathSite', operationId: read.id };
  const registry = { operations: [read], resourceLookups: [{ ...scoped, kind: 'collection', parameter: 'widget_id',
    identifier: 'id', labels: ['name'], parents: ['site_id'] }] };
  const field = { name: 'widget_ids', description: 'Property key is the `widget_id`',
    schema: { type: 'object', additionalProperties: { type: 'boolean' } } };
  const discover = (policies = {}) => dictionaryResolver(spec, registry, policies)(
    { id: 'change', scope: 'sites' }, field, 'widget_id', scoped);
  assert.equal(discover().wire, 'dictionary');
  field.description = 'Public widgets. Property key is the `widget_id`';
  assert.equal(discover(), undefined);
  const policy = { widget_id: { evidence: 'Public widgets', where: { kind: 'public' } } };
  assert.deepEqual(discover(policy).resolved.where, { kind: 'public' });
  assert.throws(() => discover({ widget_id: { ...policy.widget_id, where: { kind: 'other' } } }), /eligibility/);
  read.api.confirm = true;
  assert.equal(discover(policy), undefined);
});
