import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { createPreview } from '../lib/preview.ts';
import { buildBodyFromFields, validateBodyValue, type BodyEditor } from '../lib/body.ts';
import { createBodyEditor, compileBodySchema } from '../scripts/body-editors.mjs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID', orgId: '50000000-0000-4000-8000-000000000021' };
function parameters(id: string) {
  const operation = catalog.operations.find(operation => operation.id === id)!;
  const value: Record<string, unknown> = { scope: operation.scope, resource: operation.resource, operation: operation.id, bodyMode: 'fields' };
  for (const parameter of operation.parameters.filter(parameter => parameter.in === 'path')) value[`path_${parameter.name}`] = parameter.schema.format === 'uuid' ? '50000000-0000-4000-8000-000000000222' : parameter.schema.pattern ? '020000000001' : `synthetic-${parameter.name}`;
  for (const field of operation.bodyEditor!.fields.filter(field => field.required)) value[field.parameter] = 'Synthetic name';
  return { operation, value };
}

test('Using Fields includes required and explicitly added values without OAS defaults or hidden JSON', () => {
  const { operation, value } = parameters('createOrgSite');
  value.body = '{"name":"Must not be used","timezone":"UTC"}';
  assert.deepEqual(createPreview(catalog, value, credentials).request.body, { name: 'Synthetic name' });
  value[operation.bodyEditor!.collection] = { timezone: 'Europe/Paris', notes: null, sitegroup_ids: [] };
  assert.deepEqual(createPreview(catalog, value, credentials).request.body, { name: 'Synthetic name', timezone: 'Europe/Paris', notes: null, sitegroup_ids: [] });
});

test('booleans, explicit empty values, nullable unions and arrays survive body construction', () => {
  const { operation, value } = parameters('updateSiteWlan');
  value[operation.bodyEditor!.collection] = { enabled: false, hide_ssid: false, bands: [], vlan_id: 'null' };
  assert.deepEqual(createPreview(catalog, value, credentials).request.body, { ssid: 'Synthetic name', enabled: false, hide_ssid: false, bands: [], vlan_id: null });
  const editor: BodyEditor = { collection: 'options', fields: [{ name: 'count', parameter: 'count', required: false, encoding: 'value', schema: { type: 'integer', minimum: 0 } }, { name: 'text', parameter: 'text', required: false, encoding: 'value', schema: { type: ['string', 'null'] } }] };
  assert.deepEqual(buildBodyFromFields(editor, { options: { count: 0, text: '' } }), { count: 0, text: '' });
  assert.deepEqual(buildBodyFromFields(editor, { options: { text: null } }), { text: null });
});

test('field values enforce OAS bounds, enums, required values and nested object shape', () => {
  const wlan = parameters('updateSiteWlan');
  for (const fields of [{ enabled: 'false' }, { bands: ['invalid-band'] }, { vlan_id: '0' }, { vlan_id: '4095' }, { vlan_id: '{broken' }]) {
    assert.throws(() => createPreview(catalog, { ...wlan.value, [wlan.operation.bodyEditor!.collection]: fields }, credentials), /Body\./);
  }
  assert.equal((createPreview(catalog, { ...wlan.value, [wlan.operation.bodyEditor!.collection]: { vlan_id: '123' } }, credentials).request.body as any).vlan_id, 123);
  const site = parameters('createOrgSite');
  for (const latlng of ['{"lat":45}', '{"lat":"not-number","lng":2}', '{"lat":45,"lng":2,"unknown":1}']) assert.throws(() => createPreview(catalog, { ...site.value, [site.operation.bodyEditor!.collection]: { latlng } }, credentials), /Body\.latlng/);
  assert.deepEqual((createPreview(catalog, { ...site.value, [site.operation.bodyEditor!.collection]: { latlng: { lat: 45, lng: 2 } } }, credentials).request.body as any).latlng, { lat: 45, lng: 2 });
  const required = wlan.operation.bodyEditor!.fields.find(field => field.required)!;
  assert.throws(() => createPreview(catalog, { ...wlan.value, [required.parameter]: undefined }, credentials), /Body\.ssid/);
});

test('JSON mode stays independent, preserves advanced properties and validates known edited fields', () => {
  const { operation, value } = parameters('updateSiteWlan');
  const body = { ssid: 'JSON Wi-Fi', enabled: false, auth: { type: 'open' } };
  const json = { ...value, bodyMode: 'json', body: JSON.stringify(body), [operation.bodyEditor!.collection]: { enabled: true } };
  assert.deepEqual(createPreview(catalog, json, credentials).request.body, body);
  const { bodyMode, ...legacy } = json;
  assert.deepEqual(createPreview(catalog, legacy, credentials).request.body, body);
  assert.throws(() => createPreview(catalog, { ...json, body: '{"ssid":"Example","enabled":"false"}' }, credentials), /Body\.enabled/);
  assert.throws(() => createPreview(catalog, { ...json, bodyMode: 'invalid' }, credentials), /Specify Body/);
});

test('operation-specific field collections reject unsupported properties and prevent stale payload reuse', () => {
  const site = parameters('createOrgSite');
  const network = parameters('createOrgNetwork');
  const result = createPreview(catalog, { ...network.value, [site.operation.bodyEditor!.collection]: { timezone: 'Europe/Paris' } }, credentials);
  assert.deepEqual(result.request.body, { name: 'Synthetic name' });
  assert.throws(() => createPreview(catalog, { ...network.value, [network.operation.bodyEditor!.collection]: { unknown: 'SYNTHETIC_SECRET_VALUE' } }, credentials), error => {
    assert.match(String(error), /unsupported body field unknown/); assert.ok(!String(error).includes('SYNTHETIC_SECRET_VALUE')); return true;
  });
});

test('native n8n display conditions show exactly one body input mode for each reviewed editor', () => {
  const description = new Mist().description;
  for (const operation of catalog.operations.filter(operation => operation.bodyEditor)) {
    for (const bodyMode of ['json', 'fields']) {
      const values = { executionMode: 'preview', scope: operation.scope, resource: operation.resource, operation: operation.id, bodyMode, ...Object.fromEntries(operation.bodyEditor!.fields.filter(field => field.required && field.reference).map(field => [field.parameter + '_useList', false])) };
      const visible = description.properties.filter(property => NodeHelpers.displayParameter(values, property, { typeVersion: 1 }, description));
      assert.equal(visible.filter(property => property.name === 'bodyMode').length, 1);
      assert.equal(visible.filter(property => property.name === 'body').length, bodyMode === 'json' ? 1 : 0, operation.id);
      for (const field of operation.bodyEditor!.fields.filter(field => field.required)) assert.equal(visible.filter(property => property.name === field.parameter).length, bodyMode === 'fields' ? 1 : 0, operation.id);
      assert.equal(visible.filter(property => property.name === operation.bodyEditor!.collection).length, bodyMode === 'fields' && operation.bodyEditor!.fields.some(field => !field.required) ? 1 : 0, operation.id);
    }
  }
});

test('node execution reads only the selected payload mode and preserves per-item expressions/linking', async () => {
  const { operation, value } = parameters('updateSiteWlan');
  const required = operation.bodyEditor!.fields.find(field => field.required)!;
  const [items] = await new Mist().execute.call({
    getInputData: () => [{ json: {} }, { json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, index: number, fallback: unknown) => {
      if (name === 'body') assert.fail('Hidden JSON body must not be read in Using Fields');
      if (name === required.parameter) return `SSID ${index}`;
      if (name === operation.bodyEditor!.collection) return { enabled: false };
      return value[name] ?? fallback;
    },
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => false,
    helpers: { httpRequest: async () => assert.fail('Payload previews must not send writes') },
  } as any);
  assert.deepEqual(items.map(item => (item.json.request as any).body), [{ ssid: 'SSID 0', enabled: false }, { ssid: 'SSID 1', enabled: false }]);
  assert.deepEqual(items.map(item => item.pairedItem), [{ item: 0 }, { item: 1 }]);
});

test('validation failures cannot disclose the credential token through a constructed field name', async () => {
  const { operation, value } = parameters('updateSiteWlan');
  const [items] = await new Mist().execute.call({
    getInputData: () => [{ json: {} }], getCredentials: async () => credentials,
    getNodeParameter: (name: string, _index: number, fallback: unknown) => name === operation.bodyEditor!.collection ? { [credentials.token]: 'invalid field' } : value[name] ?? fallback,
    getNode: () => ({ name: 'Mist', typeVersion: 1 }), continueOnFail: () => true,
    helpers: { httpRequest: async () => assert.fail('Validation failure must not send HTTP') },
  } as any);
  assert.match(String(items[0].json.error), /unsupported body field/);
  assert.ok(!JSON.stringify(items).includes(credentials.token));
});

test('validation subset handles compositions, readonly fields and structural array uniqueness', () => {
  assert.throws(() => validateBodyValue(1, { oneOf: [{ type: 'number' }, { type: 'integer' }] }, 'Body.value'), /exactly one/);
  assert.doesNotThrow(() => validateBodyValue(1, { anyOf: [{ type: 'number' }, { type: 'integer' }] }, 'Body.value'));
  assert.throws(() => validateBodyValue('secret', { readOnly: true }, 'Body.field'), /read-only/);
  assert.throws(() => validateBodyValue([{ a: 1, b: 2 }, { b: 2, a: 1 }], { type: 'array', uniqueItems: true }, 'Body.items'), /unique/);
  assert.throws(() => validateBodyValue('SYNTHETIC_SECRET', { type: 'number' }, 'Body.value'), error => !String(error).includes('SYNTHETIC_SECRET'));
});

test('editor generation rejects drift, missing required fields, readonly fields and excessive schemas', () => {
  const spec = { components: { schemas: { text: { type: 'string', description: 'Referenced' } } } };
  const request = { content: { 'application/json': { schema: { type: 'object', required: ['name'], properties: { name: { $ref: '#/components/schemas/text', description: 'Local' }, id: { type: 'string', readOnly: true } } } } } };
  const editor = createBodyEditor(spec, request, ['name'], 'example');
  assert.ok(editor.fields[0].input.description.includes('Local'));
  assert.throws(() => createBodyEditor(spec, request, [], 'example'), /required field/);
  assert.throws(() => createBodyEditor(spec, request, ['name', 'id'], 'example'), /read-only/);
  assert.throws(() => createBodyEditor(spec, request, ['name', 'missing'], 'example'), /Unknown body editor field/);
  assert.throws(() => compileBodySchema({}, { type: 'string' }, { nodes: 501 }), /complexity/);
});
