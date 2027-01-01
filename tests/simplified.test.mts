import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { createPreview } from '../lib/preview.ts';
import { buildBodyFromFields } from '../lib/body.ts';
const { NodeHelpers } = createRequire(import.meta.url)('n8n-workflow');
const { description } = new Mist();
const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID' };
const operation = (id: string) => catalog.operations.find(op => op.id === id)!;

function normalized(id: string, fields: object, required: Record<string, unknown> = {}) {
  const op = operation(id);
  const editor = op.bodyEditor!;
  const values: Record<string, unknown> = { operation: id, scope: op.scope, resource: op.resource, bodyMode: 'fields',
    [editor.collection]: fields, body: { hidden: true }, path_site_id: '50000000-0000-4000-8000-000000000200', path_org_id: '50000000-0000-4000-8000-000000000201', path_wlan_id: '50000000-0000-4000-8000-000000000203' };
  for (const [key, value] of Object.entries(required)) values[`bodyField_${id}_${key}`] = value;
  const normalize = (params: object, defaults: boolean) => NodeHelpers.getNodeParameters(description.properties, params, defaults, false, { typeVersion: 1 }, description);
  return normalize(normalize(values, false), true);
}

test('POST and PUT actions with writable fields have Simplified with raw JSON as default', () => {
  for (const op of catalog.operations.filter(o => ['POST', 'PUT'].includes(o.method))) {
    if (!op.hasBody || op.id === 'UploadOrgTicketAttachment') {
      assert.equal(op.bodyEditor, undefined, op.id);
      continue;
    }
    const editor = op.bodyEditor!;
    assert.ok(editor, op.id);
    assert.ok(editor.fields.every(f => !f.schema.readOnly && f.name !== 'file'), op.id);
    const mode = description.properties.find(p => p.name === 'bodyMode' && p.displayOptions?.show?.operation?.includes(op.id))!;
    assert.equal(mode.default, 'json');
    assert.deepEqual(mode.options?.map((v: any) => v.name), ['Simplified', 'Raw JSON']);
    assert.equal(normalized(op.id, {}).bodyMode, 'fields', op.id);
  }
});

test('three levels of Site Settings round-trip with explicit zero, false and omitted siblings', () => {
  const fields = { led: { brightness: 0, enabled: false }, config_push_policy: { push_window: { enabled: false, hours: { mon: '12:00-14:00' } } } };
  const params = normalized('updateSiteSettings', fields);
  assert.deepEqual(createPreview(catalog, params, credentials).request.body, fields);
});

test('WLAN nested required inputs, optional JSON and repeated RADIUS servers serialize to ordinary objects', () => {
  for (const id of ['createSiteWlan', 'updateSiteWlan', 'createOrgWlan', 'updateOrgWlan']) {
    const params = normalized(id, {
      auth: { entry: { type: 'open', _optional: { eap_reauth: false } } },
      auth_servers: { entry: [{ host: 'server1', secret: 'example1', _optional: { port: '1812' } }, { host: 'server2', secret: 'example2' }] },
      acct_servers: { entry: [] },
    }, { ssid: 'Example' });
    assert.deepEqual(createPreview(catalog, params, credentials).request.body, {
      ssid: 'Example', auth: { type: 'open', eap_reauth: false },
      auth_servers: [{ host: 'server1', secret: '[REDACTED]', port: 1812 }, { host: 'server2', secret: '[REDACTED]' }], acct_servers: [],
    });
  }
});

test('missing nested inputs and unexpected attributes fail before dispatch', () => {
  const editor = operation('createSiteWlan').bodyEditor!;
  const build = (fields: object) => buildBodyFromFields(editor, { [editor.collection]: fields, bodyField_createSiteWlan_ssid: 'Example' });
  assert.throws(() => build({ auth: { entry: {} } }), /required field type/);
  assert.throws(() => build({ auth: { entry: { type: 'open', _optional: { bogus: 1 } } } }), /unsupported attribute/);
  assert.throws(() => build({ auth_servers: { entry: [{ host: 'server' }] } }), /required field secret/);
  assert.throws(() => build({ auth: { entry: { type: 'psk', _optional: { psk: 'short' } } } }), /minimum length/);
});

test('array, dictionary and alternative schemas strip all UI wrappers', () => {
  const build = (id: string, fields: object, required = {}) => buildBodyFromFields(operation(id).bodyEditor!, normalized(id, fields, required));
  const items = [{ name: 'Test', mac: '020000000001' }];
  assert.deepEqual(build('importSiteAssets', {}, { items: { entry: items } }), items);
  assert.deepEqual(build('setSiteDeviceIotPort', {}, { entries: { entry: [{ key: 'port', value: 0 }] } }), { port: 0 });
  assert.throws(() => build('setSiteDeviceIotPort', {}, { entries: { entry: [{ key: 'a', value: 1 }, { key: 'a', value: 2 }] } }), /duplicate/);
  const selected = { deviceprofile_ap: { entry: { type: 'ap', _optional: { disable_eth1: false } } } };
  assert.deepEqual(build('createOrgDeviceProfile', selected), { type: 'ap', disable_eth1: false });
  assert.throws(() => build('createOrgDeviceProfile', {}), /exactly one/);
  assert.throws(() => build('createOrgDeviceProfile', { ...selected, deviceprofile_gateway: { entry: { name: 'test', type: 'gateway' } } }), /exactly one/);
});
