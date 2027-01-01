import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalog } from '../scripts/generate.mjs';
import { addResourceLookups } from '../scripts/resource-lookups.mjs';
import { addObjectReferences } from '../scripts/object-references.mjs';
import { discoverReferences } from '../scripts/reference-discovery.mjs';
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import gaps from '../generated/object-reference-gaps.json' with { type: 'json' };

function fixture() {
  const org = '/api/v1/orgs/{org_id}';
  const parameter = (name: string) => ({ name, in: 'path', schema: { type: 'string' } });
  const spec = {
    info: { version: 'test' }, servers: [],
    components: { schemas: { widget: { type: 'object', properties: { id: { type: 'string' }, name: { type: 'string' } } } } },
    paths: {
      [org + '/widgets']: { parameters: [parameter('org_id')], get: { operationId: 'listOrgWidgets',
        responses: { '200': { content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/widget' } } } } } } } },
      [org + '/widgets/{widget_id}']: { parameters: [parameter('org_id'), parameter('widget_id')], get: { operationId: 'getOrgWidget' } },
      [org + '/example']: { parameters: [parameter('org_id')], post: { operationId: 'createOrgExample',
        parameters: [{ in: 'query', name: 'widget_id', description: 'Accepts multiple comma-separated values', schema: { type: 'string' } }],
        requestBody: { content: { 'application/json': { schema: { type: 'object', properties: {
          widget_id: { type: ['string', 'null'] },
          groups: { type: 'array', items: { type: 'object', properties: {
            widget_ids: { type: 'array', items: { type: 'string' } },
            unrelated_id: { type: 'string', format: 'uuid' },
          } } },
        } } } } },
      } },
    },
  };
  const catalog = createCatalog(spec, { scopes: [{ id: 'orgs', prefixes: ['orgs'] }], operations: {}, resourceNames: {} });
  addResourceLookups(spec, catalog, { fallbacks: {} });
  return catalog;
}

test('new OAS resources infer root, nested and query selectors without per-action declarations', () => {
  const catalog = fixture();
  const skipped: any[] = [];
  const bound = addObjectReferences(catalog, {}, skipped);
  assert.deepEqual(bound.map((r: any) => [r.field, r.wire, r.nullable]), [
    ['groups.widget_ids', 'array', false], ['widget_id', 'scalar', true], ['widget_id', 'csv', false],
  ]);
  assert.ok(bound.every((row: any) => row.source === 'listOrgWidgets' && row.origin === 'inferred'));
  assert.equal(skipped[0].field, 'groups.unrelated_id');
});

test('ambiguous sources, incompatible schemas and stale exceptions fail closed', () => {
  const catalog = fixture();
  const source = catalog.resourceLookups.find((d: any) => d.parameter === 'widget_id');
  catalog.resourceLookups.push({ ...source, operationId: 'listOtherWidgets' });
  assert.equal(discoverReferences(catalog).matches.length, 0);
  const rule = { location: 'body', paths: ['widget_id'], parameter: 'widget_id', operationId: source.operationId, wire: 'scalar' };
  assert.equal(discoverReferences(catalog, { exceptions: [rule] }).matches.length, 1);
  assert.throws(() => discoverReferences(catalog, { exceptions: [{ ...rule, wire: 'array' }] }), /Invalid reference/);
  assert.throws(() => discoverReferences(catalog, { exceptions: [{ ...rule, paths: ['missing_id'] }] }), /Unused reference/);
  assert.throws(() => discoverReferences(catalog, { exceptions: [rule, rule] }), /Overlapping reference/);
});

test('pinned aliases, scope resolution, external IDs, readonly arrays and CSV exclusions', () => {
  const find = (operation: string, field: string) => coverage.find(r => r.operation === operation && r.field === field);
  assert.equal(find('updateSiteSettings', 'gateway.networks.zone_id')?.source, 'listOrgSecurityZones');
  assert.equal(find('createSiteWlan', 'wxtag_ids')?.source, 'listSiteWxTags');
  assert.equal(find('createOrgWlan', 'wxtag_ids')?.source, 'listOrgWxTags');
  assert.equal(find('createSiteWlan', 'template_id')?.context, 'siteOrganization');
  assert.equal(find('getOrgInventory', 'site_id')?.wire, 'scalar');
  assert.equal(find('searchOrgInventory', 'site_id')?.wire, 'csv');
  for (const [operation, field] of [['updateSiteMap', 'wayfinding.micello.map_id'], ['getOrgSsrRegistrationCommands', 'asset_ids'],
    ['importOrgUserMacs', 'items.site_ids'], ['createOrgUserMac', 'site_ids'], ['updateOrgSettings', 'jcloud.org_id']]) {
    assert.equal(find(operation, field), undefined);
    assert.ok(gaps.some(row => row.operation === operation && row.field === field));
  }
});

test('resource aliases select scoped EVPN, NAC and SSO collections for the documented query filters', () => {
  const aliases = coverage.filter(row => row.origin === 'alias' && row.sourceType === 'Scoped collection');
  assert.equal(aliases.length, 14);
  for (const [field, count] of Object.entries({ evpntopo_id: 4, last_nacrule_id: 2, dryrun_nacrule_id: 2, idp_id: 6 })) {
    const rows = aliases.filter(row => row.field === field);
    assert.equal(rows.length, count);
    for (const row of rows) {
      const site = row.operation.includes('Site');
      const topology = field === 'evpntopo_id';
      assert.equal(row.location, 'query');
      assert.equal(row.wire, row.operation === 'searchOrgDeviceLastConfigs' ? 'csv' : 'scalar');
      assert.equal(row.context, site ? topology ? 'pathSite' : 'siteOrganization' : 'pathOrganization');
      assert.equal(row.source, topology ? site ? 'listSiteEvpnTopologies' : 'listOrgEvpnTopologies' :
        field === 'idp_id' ? 'listOrgSsos' : 'listOrgNacRules');
    }
  }
  assert.ok(coverage.some(row => row.field === 'mist_nac.default_idp_id' && row.origin === 'inferred' && row.source === 'getOrgSettings'));
});

test('aliases require OAS evidence, a matching wire shape and a unique scoped source', () => {
  const catalog = fixture();
  const field = catalog.operations.find((op: any) => op.id === 'createOrgExample').parameters.find((p: any) => p.in === 'query');
  field.name = 'last_widget_id';
  field.description = 'Widget ID';
  const alias = { parameter: 'widget_id', wire: 'scalar', evidence: ['Widget ID'] };
  const rules = { queryAliases: { last_widget_id: alias } };
  assert.equal(discoverReferences(catalog, rules).matches.filter((r: any) => r.origin === 'alias').length, 1);
  assert.throws(() => discoverReferences(catalog, { queryAliases: { missing_id: alias } }), /Unused reference/);
  field.description = 'Different ID';
  assert.throws(() => discoverReferences(catalog, rules), /alias evidence/);
  field.description = 'Widget ID, comma-separated';
  assert.throws(() => discoverReferences(catalog, rules), /Invalid reference/);
  field.description = 'Widget ID';
  catalog.resourceLookups.length = 0;
  assert.throws(() => discoverReferences(catalog, rules), /Invalid reference/);
});

test('gap triage distinguishes actionable sources, scope, restrictions and manual values', () => {
  for (const [field, category] of Object.entries({ orggroup_ids: 'context',
    site_ids: 'restricted', vlan_id: 'manual', port_id: 'operational', cp_api_id: 'external', tag_id: 'unverified' })) {
    assert.ok(gaps.some(row => row.field === field && row.category === category && row.blocker && row.reason), field);
  }
});

test('supplemental scoped collections cover 18 body inputs and exclude MSP assignment', () => {
  for (const [source, field, count] of [
    ['searchOrgAlarms', 'alarm_ids', 2], ['searchSiteAlarms', 'alarm_ids', 2],
    ['searchOrgUserMacs', 'usermac_ids', 1], ['listSiteDevices', 'ap_ids', 2],
    ['listOrgDevicesStats', 'ap_ids', 4], ['listMspOrgs', 'org_ids', 2], ['listMspOrgs', 'org_id', 5],
  ] as const) {
    const rows = coverage.filter(row => row.location === 'body' && !row.condition && row.source === source && row.field.split('.').at(-1) === field);
    assert.equal(rows.length, count, source);
    assert.ok(rows.every(row => row.location === 'body' && row.wire === (field === 'org_id' ? 'scalar' : 'array')));
  }
  const membership = coverage.find(row => row.operation === 'manageMspOrgs' && row.field === 'org_ids');
  assert.equal(membership?.source, 'listMspOrgs');
  assert.deepEqual(membership?.condition, { field: 'op', equals: 'unassign' });
});

test('supplemental array searches require string IDs, safe GETs and supported pagination', () => {
  const path = '/api/v1/orgs/{org_id}/widgets/search';
  const schema = { type: 'array', items: { type: 'object', properties: { id: { type: 'string' } } } };
  const spec = { paths: { [path]: { get: { responses: { '200': { content: { 'application/json': { schema } } } } } } } };
  function discover(confirm = false, required = false, pagination = 'page') {
    const catalog: any = { operations: [
      { id: 'searchOrgWidgets', path, method: 'GET', api: { response: 'array', confirm, pagination },
        parameters: ['page','limit'].map(name => ({ in: 'query', name, required })).concat([]) },
      { id: 'createExample', parameters: [], bodyEditor: { fields: [{ name: 'widget_ids', encoding: 'value' }] } },
    ] };
    addResourceLookups(spec, catalog, { fallbacks: {} });
    return catalog.resourceLookups.length;
  }
  assert.equal(discover(), 1);
  assert.equal(discover(true), 0);
  assert.equal(discover(false, true), 0);
  assert.equal(discover(false, false, 'next'), 0);
  schema.items.properties.id.type = 'number';
  assert.equal(discover(), 0);
});

test('conditional discovery verifies the OAS enum and infers a scoped collection independently of field names', () => {
  const catalog = fixture();
  const fields = catalog.operations.find((op: any) => op.id === 'createOrgExample').bodyEditor.fields;
  fields.find((f: any) => f.name === 'widget_id').required = true;
  const driver = { name: 'action', required: true, parameter: 'actionInput', encoding: 'value', schema: { type: 'string', enum: ['remove', 'add'] } };
  fields.push(driver);
  const rule = { location: 'body', paths: ['widget_id'], wire: 'scalar', when: { field: 'action', equals: 'remove' } };
  const discover = () => discoverReferences(catalog, { exceptions: [rule] });
  const result = discover().matches.find((m: any) => m.path === 'widget_id' && m.location === 'body');
  assert.equal(result.mapping.operationId, 'listOrgWidgets');
  assert.equal(result.mapping.condition.parameter, 'actionInput');
  driver.required = false;
  assert.throws(discover, /Invalid reference condition/);
  driver.required = true;
  driver.schema.enum = ['add'];
  assert.throws(discover, /Invalid reference condition/);
});

test('coverage distinguishes available choices from binding origin and preserves unresolved resources', () => {
  for (const [operation, field, type] of [
    ['updateOrgOauthAppAccount', 'account_id', 'Selected path'],
    ['updateOrgAsset', 'tag_id', 'Existing value'],
    ['updateSiteAsset', 'tag_id', 'Existing value'],
    ['updateSiteInfo', 'routertemplate_id', 'Existing value'],
    ['createOrgSite', 'routertemplate_id', 'Observed value'],
    ['updateSiteInfo', 'gatewaytemplate_id', 'Scoped collection'],
    ['listSiteTroubleshootCalls', 'meeting_id', 'Observed value'],
  ]) {
    const row = coverage.find(r => r.operation === operation && r.field === field);
    assert.equal(row?.sourceType, type);
    if (type === 'Existing value' || type === 'Selected path') assert.equal(row?.origin, 'inferred');
  }
  for (const [operation, field] of [['createOrg', 'orggroup_ids'],
    ['createOrgAsset', 'tag_id'], ['createSiteAsset', 'tag_id']]) {
    assert.ok(gaps.some(r => r.operation === operation && r.field === field));
  }
});
