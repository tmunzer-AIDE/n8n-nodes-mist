import { scopedLabels } from './selection-labels.mts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { createPreview } from '../lib/preview.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import overrides from '../oas/object-references.json' with { type: 'json' };
import { scopedResolver } from '../scripts/scoped-references.mjs';

const actions = catalog.operations.filter(o => o.bodyEditor?.fields.some(f => f.name === 'dst_org_id'));
const methods = new Mist().methods.listSearch;
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC', orgId: 'default' };

test('destination policies require a safe matching source and consistent OAS condition', () => {
  assert.equal(actions.length, 2);
  for (const op of actions) {
    const field = op.bodyEditor!.fields.find(f => f.name === 'dst_org_id')!;
    const policy = overrides.destinationEligibility.dst_org_id[op.scope as 'msps' | 'orgs'];
    const read = catalog.operations.find(o => o.id === policy.source)!;
    const discover = (source: any, schema: any = spec, action: any = op, rule: any = policy) =>
      scopedResolver(schema, { ...catalog, operations: [source] })(action, 'body', field, 'scalar', '', undefined, rule);
    const binding = discover(read);
    assert.equal(binding.condition.equals, 'amend');
    assert.equal(binding.resolved.operationId, read.id);
    assert.equal(discover({ ...read, api: { ...read.api, confirm: true } }), undefined);
    assert.equal(discover({ ...read, parameters: [...read.parameters, { in: 'query', required: true }] }), undefined);
    const altered = structuredClone(op);
    altered.bodyEditor!.fields.find(f => f.name === 'op')!.required = false;
    assert.equal(discover(read, spec, altered), undefined);
    const route = structuredClone((spec.paths as any)[op.path]);
    route.put.requestBody.content['application/json'].examples.conflict = { value: { op: 'delete', dst_org_id: 'other' } };
    assert.equal(discover(read, { ...spec, paths: { ...spec.paths, [op.path]: route } }), undefined);
    if (op.scope === 'orgs') assert.equal(discover(read, spec, op, { ...policy, role: 'unknown' }), undefined);
  }
});

test('amend-only destination lists check membership or both direct grants before filtering', async () => {
  for (const op of actions) {
    const editor = op.bodyEditor!;
    const field = editor.fields.find(f => f.name === 'dst_org_id')!;
    const ref = field.reference!;
    const driver = ref.condition!.parameter;
    const managed = op.scope === 'msps';
    const values: any = { operation: op.id, scope: op.scope, resource: op.resource, bodyMode: 'fields',
      path_org_id: '50000000-0000-4000-8000-000000000210', path_msp_id: '50000000-0000-4000-8000-000000000209', [driver]: 'amend', [editor.collection]: {
        [ref.inputName]: { __rl: true, mode: 'list', value: '00000000-0000-4000-8000-000000000007', cachedResultName: 'SECRET' } } };
    const grant = { scope: 'org', role: 'admin', org_id: '00000000-0000-4000-8000-000000000007', name: 'Target', private: 'SECRET' };
    const member = { id: '00000000-0000-4000-8000-000000000007', name: 'Target', msp_id: '50000000-0000-4000-8000-000000000209', secret: 'SECRET' };
    let body: any = managed ? [member, member] : { email: 'SECRET', privileges: [
      grant, grant, { ...grant, org_id: '50000000-0000-4000-8000-000000000210', name: 'Source' },
      { ...grant, org_id: 'readonly', role: 'read' }, { ...grant, org_id: 'site', scope: 'site' },
      { ...grant, org_id: 'group', scope: 'orggroup' }, { ...grant, org_id: 'writer', role: 'write' },
    ] };
    let calls = 0;
    const load = (filter = '') => methods[ref.lookup].call({
      getNodeParameter: (key: string, fallback: unknown) => values[key] ?? fallback,
      getCredentials: async () => credentials,
      helpers: { httpRequest: async (req: any) => {
        calls++;
        assert.equal(req.method, 'GET');
        assert.equal(req.url, 'https://api.eu.mist.com/api/v1/' + (managed ? 'msps/50000000-0000-4000-8000-000000000209/orgs' : 'self'));
        return { statusCode: 200, headers: {}, body };
      } },
    } as any, filter);
    await assert.rejects(load(), /Enable Load/);
    values.allowLiveLookups = true;
    values.bodyMode = 'json';
    await assert.rejects(load(), /does not belong/);
    values.bodyMode = 'fields';
    for (const action of ['delete', 'annotate', 'unamend', '']) {
      values[driver] = action;
      await assert.rejects(load(), /amend/);
      assert.throws(() => createPreview(catalog, values, credentials), /amend/);
    }
    assert.equal(calls, 0);
    values[driver] = 'amend';
    assert.deepEqual(scopedLabels((await load('TARG')).results), [{ value: '00000000-0000-4000-8000-000000000007', name: 'Target', description: '00000000-0000-4000-8000-000000000007' }]);
    assert.deepEqual((await load()).results.map(r => r.value), ['00000000-0000-4000-8000-000000000007']);
    assert.deepEqual(createPreview(catalog, values, credentials).request.body, { op: 'amend', dst_org_id: '00000000-0000-4000-8000-000000000007' });
    assert.equal(calls, 2);
    if (managed) {
      body = [{ ...member, msp_id: 'wrong' }];
      await assert.rejects(load(), /membership/);
      body = [{ id: 'missing' }];
      await assert.rejects(load(), /membership/);
    } else {
      values.path_org_id = '';
      assert.deepEqual((await load()).results, []);
      body = { privileges: [grant, { ...grant, org_id: 'default' }] };
      assert.deepEqual((await load()).results.map(r => r.value), ['00000000-0000-4000-8000-000000000007']);
      body = { privileges: [grant, { ...grant, org_id: 'default', role: 'read' }] };
      assert.deepEqual((await load()).results, []);
    }
  }
});
