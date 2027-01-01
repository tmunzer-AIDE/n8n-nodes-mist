import { scopedLabels } from './selection-labels.mts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { existingValueResolver } from '../scripts/existing-values.mjs';

test('matching GET inference is independent of operation names and rejects unsafe or incompatible reads', () => {
  const path = '/api/v1/account';
  const schema = { $ref: '#/components/schemas/profile' };
  const id = { type: 'string', description: 'Required if `scope`==`team`', writeOnly: false };
  const row = { type: 'object', required: ['scope'], properties: { scope: { type: 'string', enum: ['team'] }, team_id: id } };
  const profile = { type: 'object', properties: { grants: { type: 'array', items: row } } };
  const media = { content: { 'application/json': { schema } } };
  const spec = { components: { schemas: { profile } }, paths: { [path]: { get: { responses: { '200': media } }, put: { requestBody: media } } } };
  const op = { id: 'editAccount', path, method: 'PUT', parameters: [] };
  const read = { id: 'readAccount', path, method: 'GET', api: { response: 'object', confirm: false }, parameters: [] };
  const discover = (source: any, wire = 'scalar') => existingValueResolver(spec, { operations: [source, op] })(op, 'grants.team_id', wire);
  assert.equal(discover(read).operationId, read.id);
  assert.equal(discover({ ...read, path: path + '/other' }), undefined);
  assert.equal(discover({ ...read, api: { ...read.api, confirm: true } }), undefined);
  assert.equal(discover({ ...read, parameters: [{ in: 'query', required: true }] }), undefined);
  assert.equal(discover(read, 'array'), undefined);
  id.writeOnly = true;
  assert.equal(discover(read), undefined);
  id.writeOnly = false;
  id.description = 'Context ID';
  assert.equal(discover(read), undefined);
});

test('all five account selectors use only current matching grants and expose no other account data', async () => {
  const methods = new Mist().methods.listSearch as any;
  const op = catalog.operations.find(o => o.id === 'updateSelf')!;
  const bindings = Object.entries(op.bodyEditor!.nestedLookups!);
  assert.equal(bindings.length, 5);
  for (const [method, binding] of bindings) {
    const def = catalog.resourceLookups.find(d => d.lookupId === binding.lookup)!;
    const { scope, field, multiple } = def.existing!;
    const grant = { scope, [field]: multiple ? ['a', 'b', 'a'] : 'a', name: 'Display', private: 'SECRET' };
    let body: any = { email: 'SECRET', privileges: [grant, grant, { ...grant, scope: 'other', [field]: multiple ? ['wrong'] : 'wrong' },
      { scope, [field]: multiple ? 'wrong' : ['wrong'] }, null] };
    const values: any = { scope: op.scope, resource: op.resource, operation: op.id, bodyMode: 'fields' };
    let calls = 0;
    const load = (filter = '') => methods[method].call({
      getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      helpers: { httpRequest: async (req: any) => {
        calls++;
        assert.equal(req.method, 'GET');
        assert.equal(req.url, 'https://api.eu.mist.com/api/v1/self');
        return { statusCode: 200, headers: {}, body };
      } },
    }, filter);
    await assert.rejects(load(), /Enable Load/);
    values.allowLiveLookups = true;
    values.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    assert.equal(calls, 0);
    values.bodyMode = 'fields';
    const result = await load();
    assert.deepEqual(result.results.map((r: any) => r.value), multiple ? ['a', 'b'] : ['a']);
    assert.ok(!JSON.stringify(result).includes('SECRET'));
    assert.equal((await load(multiple ? 'B' : 'DISPLAY')).results.length, 1);
    body = { privileges: [] };
    assert.deepEqual((await load()).results, []);
    body = { privileges: 'SECRET' };
    await assert.rejects(load(), /no usable assignment/);
  }
});

test('root scalar inference requires shared example or a verified same-schema detail GET', () => {
  const path = '/api/v1/groups/{group_id}/items/{item_id}';
  const uuid = { type: 'string', format: 'uuid' };
  const identity = { ...uuid, readOnly: true };
  const item = { type: 'object', required: ['item_id'], properties: {
    id: identity, group_id: identity, item_id: { ...uuid, examples: ['shared'] }, link_id: { ...uuid, writeOnly: false },
  } };
  const schema = { $ref: '#/components/schemas/item' };
  const media = { content: { 'application/json': { schema } } };
  const parameters = ['group_id', 'item_id'].map(name => ({ name, in: 'path', required: true, schema: { ...uuid, examples: ['shared'] } }));
  const spec = { components: { schemas: { item } }, paths: { [path]: { get: { responses: { '200': media } }, put: { requestBody: media } } } };
  const op = { id: 'change', method: 'PUT', path, parameters };
  const read = { id: 'inspect', method: 'GET', path, parameters, api: { response: 'object', confirm: false } };
  const resolve = (field: string) => existingValueResolver(spec, { operations: [op, read] })(op, field, 'scalar');
  assert.equal(resolve('item_id').kind, 'pathId');
  parameters[1].schema.examples = ['unrelated'];
  assert.equal(resolve('item_id'), undefined);
  assert.equal(resolve('link_id').kind, 'currentScalar');
  read.api.confirm = true;
  assert.equal(resolve('link_id'), undefined);
  read.api.confirm = false;
  item.properties.link_id.writeOnly = true;
  assert.equal(resolve('link_id'), undefined);
  item.properties.link_id.writeOnly = false;
  identity.readOnly = false;
  assert.equal(resolve('link_id'), undefined);
});

test('five root suggestions isolate the action, verify identities and expose only one ID', async () => {
  const methods = new Mist().methods.listSearch as any;
  const defs = catalog.resourceLookups.filter(d => ['pathId', 'currentScalar'].includes(d.kind) && !d.assignment);
  assert.equal(defs.length, 5);
  for (const def of defs) {
    const op = catalog.operations.find(o => o.bodyEditor?.fields.some(f => f.reference?.lookup === def.lookupId))!;
    const local = def.kind === 'pathId';
    const values: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields',
      path_account_id: 'chosen', path_org_id: { mode: 'credential' }, path_site_id: 'site', path_asset_id: { mode: 'list', value: 'asset' } };
    const body: any = { id: op.id === 'updateSiteInfo' ? 'site' : 'asset', org_id: 'org', site_id: 'site',
      [def.parameter]: 'chosen', name: 'SECRET', gatewaytemplate_id: 'SECRET' };
    let calls = 0;
    const load = (filter = '') => methods[def.lookupId].call({
      getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'org' }),
      helpers: { httpRequest: async (req: any) => {
        calls++;
        assert.equal(req.method, 'GET');
        assert.equal(req.url, 'https://api.eu.mist.com' + op.path.replace('{org_id}', 'org').replace('{site_id}', 'site').replace('{asset_id}', 'asset'));
        return { statusCode: 200, headers: {}, body };
      } },
    }, filter);
    await assert.rejects(load(), /Enable Load/);
    values.allowLiveLookups = true;
    values.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    values.bodyMode = 'fields';
    assert.equal(calls, 0);
    assert.deepEqual(scopedLabels((await load('CHOS')).results), [{ name: 'chosen', value: 'chosen' }]);
    assert.deepEqual((await load('SECRET')).results, []);
    assert.equal(calls, local ? 0 : 2);
    if (!local) {
      body[def.parameter] = null;
      assert.deepEqual((await load()).results, []);
      body[def.parameter] = ['SECRET'];
      assert.deepEqual((await load()).results, []);
      if (def.parents.length > 1) {
        delete body[def.parents[0]];
        await assert.rejects(load(), /verify/);
        body[def.parents[0]] = 'wrong';
        await assert.rejects(load(), /verify/);
      }
      body.id = 'wrong';
      await assert.rejects(load(), /verify/);
    }
    const before = calls;
    values['path_' + def.parents.at(-1)] = '..';
    await assert.rejects(load(), /path IDs/);
    assert.equal(calls, before);
  }
});

test('nested assignment inference requires a readable path, a scoped identifier and a proven variant', () => {
  const path = '/groups/{group_id}/items/{item_id}';
  const parameter = (name: string) => ({ name, in: 'path', required: true, schema: { type: 'string', format: 'uuid' } });
  const identity = { ...parameter('id').schema, readOnly: true };
  const id = { type: 'string', description: 'Label identifier', writeOnly: false };
  const rows = { type: 'array', items: { type: 'object', properties: { label_id: id } } };
  const tag = { type: 'string', enum: ['router'] };
  const branch = { type: 'object', properties: { id: identity, group_id: identity, kind: tag, rows } };
  const ref = '#/components/schemas/branch';
  const item = { oneOf: [{ $ref: ref }], discriminator: { propertyName: 'kind', mapping: { router: ref } } };
  const media = { content: { 'application/json': { schema: { $ref: '#/components/schemas/item' } } } };
  const spec = { components: { schemas: { item, branch } }, paths: {
    [path]: { get: { responses: { '200': media } }, put: { requestBody: media } },
  } };
  const op = { id: 'change', method: 'PUT', path, parameters: ['group_id', 'item_id'].map(parameter) };
  const read = { ...op, id: 'read', method: 'GET', api: { response: 'object', confirm: false } };
  const detail = { ...read, id: 'label', path: '/groups/{group_id}/labels/{label_id}',
    parameters: ['group_id', 'label_id'].map(parameter) };
  const discover = () => existingValueResolver(spec, { operations: [op, read, detail] })(op, 'branch.rows.label_id', 'scalar');
  assert.deepEqual(discover().assignment, { fieldPath: 'branch.rows.label_id', steps: [{ key: 'rows', array: true }],
    detail: true, variant: { key: 'kind', value: 'router' } });
  tag.enum.push('other');
  assert.equal(discover(), undefined);
  tag.enum.pop();
  id.writeOnly = true;
  assert.equal(discover(), undefined);
  id.writeOnly = false;
  detail.parameters.pop();
  assert.equal(discover(), undefined);
});

test('saved policy suggestions verify scope and variant and project only distinct assigned IDs', async () => {
  const methods = new Mist().methods.listSearch as any;
  const defs = catalog.resourceLookups.filter(d => d.assignment);
  assert.equal(defs.length, 5);
  for (const def of defs) {
    const method = 'nested_' + def.lookupId;
    const op = catalog.operations.find(o => o.bodyEditor?.nestedLookups?.[method])!;
    const params: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields' };
    for (const key of def.parents) params['path_' + key] = 'chosen-' + key;
    const policy = (secintelprofile_id: unknown) => ({ secintel: { secintelprofile_id, name: 'SECRET' } });
    const policies = { service_policies: [null, {}, policy('beta'), policy('alpha'), policy('beta'), policy(['SECRET']), policy(null)] };
    const settings = op.id === 'updateSiteSettings';
    const single = op.id === 'updateOrgServicePolicy';
    const owner = def.parents[0];
    const body: any = { id: settings ? 'settings' : 'chosen-' + def.parents[1], [owner]: 'chosen-' + owner,
      type: 'gateway', secintelprofile_id: 'SECRET', ...(settings ? { gateway: policies } : single ? policy('beta') : policies) };
    let calls = 0;
    const load = (filter = '') => methods[method].call({
      getNodeParameter: (key: string, fallback: unknown) => params[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'unrelated' }),
      helpers: { httpRequest: async (req: any) => {
        calls++;
        assert.equal(req.method, 'GET');
        assert.equal(req.url, 'https://api.eu.mist.com' + op.path.replace(/\{(\w+)\}/g, (_, key) => 'chosen-' + key));
        return { statusCode: 200, headers: {}, body };
      } },
    }, filter);
    await assert.rejects(load(), /Enable Load/);
    params.allowLiveLookups = true;
    params.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    assert.equal(calls, 0);
    params.bodyMode = 'fields';
    const beta = { name: 'beta', value: 'beta' };
    assert.deepEqual(scopedLabels((await load()).results), single ? [beta] : [{ name: 'alpha', value: 'alpha' }, beta]);
    assert.deepEqual(scopedLabels((await load('BET')).results), [beta]);
    body.type = 'ap';
    if (def.assignment!.variant) assert.deepEqual((await load()).results, []);
    body.type = 'gateway';
    if (single) body.secintel = null;
    else (settings ? body.gateway : body).service_policies = policy('wrong');
    assert.deepEqual((await load()).results, []);
    body[owner] = 'wrong';
    await assert.rejects(load(), /Cannot verify/);
  }
});
