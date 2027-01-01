import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest } from '../lib/preview.ts';
import { validateBodyValue } from '../lib/body.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import contracts from '../nodes/Mist/generated/payloads.json' with { type: 'json' };
import { compilePayloads, payloadCoverage } from '../scripts/payload-validation.mjs';
import coverage from '../generated/payload-validation-coverage.json' with { type: 'json' };

test('payload coverage keeps media contracts distinct and counts only eligible checks', () => {
  const { rows, operations, totals } = coverage;
  assert.equal(new Set(rows.map(r => r.operation)).size, operations);
  assert.equal(new Set(rows.map(r => r.operation + '/' + r.media)).size, rows.length);
  assert.equal(rows.filter(r => r.simplified).length, catalog.operations.filter(o=>o.bodyEditor).length);
  for (const t of totals) {
    assert.ok(t.raw <= t.occurrences && t.simplified <= t.eligible && t.eligible <= t.occurrences);
  }
  assert.ok(rows.find(r => r.operation === 'updateSiteDevice')?.evidence.overriddenDiscriminator);
  assert.ok(rows.find(r => r.operation === 'startSitePacketCapture')?.evidence.verifiedDiscriminator);
  const dual = rows.filter(r => r.operation === 'importSiteDevices');
  assert.equal(dual.length, 2);
  assert.equal(dual.find(r => r.media === 'multipart/form-data')?.simplified, false);
});

test('compilation fails closed on recursion and coverage distinguishes annotation evidence', () => {
  const ref = { $ref: '#/components/schemas/node' };
  const schema = {
    type: 'object', required: ['generated', 'count'], properties: {
      generated: { readOnly: true, type: 'string' },
      count: { type: 'integer', minimum: 0 },
      nested: { type: 'array', format: 'uuid', items: ref, description: 'Required if synthetic-private-value' },
    },
  };
  const spec = { components: { schemas: { node: schema } },
    paths: { '/test': { put: { requestBody: { content: { 'application/json': { schema: ref } } } } } } };
  const op = { id: 'test', path: '/test', method: 'PUT', hasBody: true, contentTypes: ['application/json'],
    payload: { type: 'object', required: ['count'] }, bodyEditor: { fields: [
      { name: 'count', reviewed: true, schema: schema.properties.count },
      { name: 'nested', schema: { type: 'array' } },
    ] } };
  assert.throws(() => compilePayloads(spec, { operations: [op] }), /complexity/);
  const result = payloadCoverage(spec, { operations: [op] }, { test: { 'application/json': {
    type: 'object', required: ['count'], properties: { count: schema.properties.count, nested: { type: 'array' } },
  } } });
  const { constraints, evidence } = result.report.rows[0];
  assert.deepEqual(constraints.type, { occurrences: 3, raw: 3, simplified: 3 });
  assert.equal(constraints.required.occurrences, 1);
  assert.equal(constraints.items.simplified, 0);
  assert.deepEqual(evidence.requiredReadOnly, ['$.generated']);
  assert.deepEqual(evidence.arrayFormat, ['$.nested']);
  assert.deepEqual(evidence.recursiveReference, ['$.nested[]']);
  assert.deepEqual(evidence.conditionalProse, ['$.nested']);
  assert.ok(!JSON.stringify(result).includes('synthetic-private-value'));
});

test('every body operation has a rejecting contract for each supported media type', () => {
  const bodies = catalog.operations.filter(o => o.hasBody);
  assert.equal(bodies.length, coverage.operations);
  assert.equal(Object.keys(contracts).length, bodies.length);
  for (const op of bodies) {
    assert.deepEqual(Object.keys(contracts[op.id]), op.contentTypes);
    for (const media of op.contentTypes) {
      assert.throws(() => validateBodyValue(false, contracts[op.id][media], 'Body'), /Body:/, op.id);
    }
  }
  for (const group of coverage.gaps) {
    assert.deepEqual(group.raw, []);
    assert.deepEqual(group.simplified, []);
  }
});

const request = (id: string, body: unknown, extra = {}) => {
  const op = catalog.operations.find(o => o.id === id)!;
  return buildRequest(catalog, { operation: id, scope: op.scope, resource: op.resource, body,
    path_site_id:'50000000-0000-4000-8000-000000000200', path_org_id:'50000000-0000-4000-8000-000000000201', path_mxedge_id:'50000000-0000-4000-8000-000000000204', path_image_number:2, ...extra },
  { cloud:'api.eu.mist.com', token:'synthetic-token' });
};

test('shared wire checks preserve omission and null, enforce closed objects and protect dynamic keys', () => {
  const input = { name:'lab', routertemplate_id:null };
  assert.deepEqual(request('createOrgSite', input).body, input);
  assert.throws(() => request('createSiteWlan', { ssid:'lab', auth_servers:[{ host:'lab' }] }),
    /Body.auth_servers\[0\]: missing required field secret/);
  assert.throws(() => request('createOrgSecurityZone', { name:'bad!' }), /pattern/);
  assert.throws(() => request('addOrgInventory', ['a','a']), /unique/);
  assert.throws(() => request('createOrgSecurityZone', { name:'ok', constructor:'private' }), /unknown field/);
  assert.throws(() => validateBodyValue({ 'private-key':'private-value' }, { additionalProperties:{ type:'integer' } }, 'Body'),
    { message:'Body.*: must be integer' });
  assert.throws(() => validateBodyValue({ a:1,b:2 }, { maxProperties:1 }, 'Body'), /maximum property count/);
  assert.throws(() => request('addOrgMxEdgeImage', { json:{ private:true } }), /Body.json: must be string/);
  assert.throws(() => request('importSiteDevices', [{ type:'ap' }]), /read-only/);
  assert.throws(() => request('importSiteDevices', [{ type:'ap' }], { binaryField:'data' }), /Multipart fields/);
  assert.deepEqual(request('importSiteDevices', {}, { binaryField:'data' }).body, {});
});

test('reviewed mandatory row IDs apply to both modes and reject stale policies', () => {
  const id = 'updateOrgMultipleUserMacs';
  const row = { mac:'020000000001', id:'00000000-0000-4000-8000-000000000008' };
  const fields = { bodyMode:'fields', bodyField_updateOrgMultipleUserMacs_items:{ entry:[row] } };
  assert.deepEqual(request(id, [row]).body, [row]);
  assert.deepEqual(request(id, 'hidden', fields).body, [row]);
  assert.throws(() => request(id, [{ mac:row.mac }]), /required field id/);
  assert.throws(() => compilePayloads({}, { operations:[] }, { renamed:{ requiredItemId:'other' } }), /Unused/);
});

test('root oneOf rejects no match, overlapping shapes and a different form branch', () => {
  const shape = { type:'object', properties:{ n:{ type:'integer' } }, required:['n'] };
  const schema = { oneOf:[shape, { type:'object', required:['v'] }], maxProperties:2 };
  validateBodyValue({ n:1 }, schema, 'Body');
  assert.throws(() => validateBodyValue({}, schema, 'Body'), /No match/);
  assert.throws(() => validateBodyValue({ n:1, v:0 }, schema, 'Body', 0, 0), /Multiple matches/);
  assert.throws(() => validateBodyValue({ v:0 }, schema, 'Body', 0, 0), /selected Body Type/);
  assert.throws(() => validateBodyValue({ n:1, a:2, b:3 }, schema, 'Body'), /property count/);
  assert.equal(coverage.rows.filter(r => r.evidence.rootUnion).length, 9);
  assert.equal(coverage.rows.filter(r => r.evidence.overriddenDiscriminator).length, 3);
});

test('read-only discriminator context is scoped to the current Simplified choice', () => {
  const id = 'updateSiteDevice';
  const common = { name:'private-value' };
  const path = { path_device_id:'50000000-0000-4000-8000-000000000202' };
  for (const key of ['device_ap','device_switch','device_gateway']) {
    const form = { ...path, bodyFields_updateSiteDevice:{ [key]:common } };
    assert.deepEqual(request(id, { type:'hidden' }, { ...form, bodyMode:'fields' }).body, { name:'private-value' });
    assert.throws(() => request(id, common, { ...form, bodyMode:'json' }), error =>
      /Multiple matches.*Simplified/.test(String(error)) && !String(error).includes(common.name));
  }
  assert.throws(() => request(id, { type:'ap', disable_eth1:false }, path), /No match/);
  assert.deepEqual(request(id, { disable_eth1:false }, path).body, { disable_eth1:false });
  assert.throws(() => request(id, { disable_eth1:false, disable_auto_config:false }, path), /No match/);
  for (const operation of ['createOrgDeviceProfile','updateOrgDeviceProfile']) {
    const extra = { path_deviceprofile_id:'50000000-0000-4000-8000-000000000206' };
    assert.deepEqual(request(operation, { name:'lab' }, extra).body, { name:'lab' });
    assert.throws(() => request(operation, { name:'lab', type:'switch' }, extra), /No match/);
    assert.deepEqual(request(operation, { type:'ap' }, extra).body, { type:'ap' });
    assert.throws(() => request(operation, { type:'gateway' }, extra), /No match/);
  }
});

test('shared discriminator policies require exact OAS evidence and reject drift', () => {
  const ref = (name:string) => '#/components/schemas/' + name;
  const branch = (value:string) => ({ type:'object', required:['kind'], properties:{
    kind:{ type:'string', readOnly:true, enum:[value] },
  } });
  const union = { discriminator:{ propertyName:'kind', mapping:{ a:ref('first'), b:ref('second') } },
    oneOf:[{ $ref:ref('first') }, { $ref:ref('second') }] };
  const operation = { requestBody:{ content:{ 'application/json':{ schema:{ $ref:ref('choice') } } } } };
  const schemas = { first:branch('a'), second:branch('b'), choice:union };
  const spec = { components:{ schemas }, paths:{ '/example':{ post:operation, put:operation } } };
  const ops = ['POST','PUT'].map(method => ({ method, path:'/example', id:'renamed'+method, hasBody:true }));
  const rule = { choice:{ property:'kind', tags:['b','a'] } };
  const compile = (policies:object) => compilePayloads(spec, { operations:ops }, {}, policies);
  const compiled = compile(rule);
  for (const op of ops) {
    const schema = compiled[op.id]['application/json'];
    assert.equal(schema.readOnlyDiscriminator, 'kind');
    assert.throws(() => validateBodyValue({}, schema, 'Body'), /Multiple matches/);
    validateBodyValue({}, schema, 'Body', 0, 1);
    assert.throws(() => validateBodyValue({ kind:'b' }, schema, 'Body', 0, 1), /No match/);
  }
  assert.throws(() => compile({}), /policy/);
  assert.throws(() => compile({ ...rule, stale:rule.choice }), /Unused/);
  assert.throws(() => compile({ choice:{ property:'kind', tags:['a'] } }), /policy/);
  union.discriminator.mapping.a = ref('second');
  assert.throws(() => compile(rule), /policy/);
  union.discriminator.mapping.a = ref('first');
  schemas.first.properties.kind.readOnly = false;
  assert.throws(() => compile(rule), /policy/);
});
