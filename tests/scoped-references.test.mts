import test from 'node:test';
import assert from 'node:assert/strict';
import { scopedResolver } from '../scripts/scoped-references.mjs';
import coverage from '../generated/object-reference-coverage.json' with { type: 'json' };
import gaps from '../generated/object-reference-gaps.json' with { type: 'json' };

test('all eleven scoped bindings are inferred and createOrg groups remain manual', () => {
  for (const [operations, field, source] of [
    [['createMspSso', 'updateMspSso'], 'mxedge_proxy.mxcluster_id', 'listOrgMxEdgeClusters'],
    [['createOrgSsoRole', 'updateOrgSsoRole'], 'org_id', 'Selected path'],
    [['moveOrDeleteMspLicenseToAnotherOrg'], 'amendment_id', 'listMspLicenses'],
    [['moveOrDeleteOrgLicenseToAnotherOrg'], 'amendment_id', 'getOrgLicensesSummary'],
    [['countSiteZoneSessions', 'searchSiteZoneSessions'], 'scope_id', 'listSiteMaps / listSiteZones / listSiteRssiZones'],
    [['searchMspOrgs'], 'org_id', 'listMspOrgs'],
    [['searchOrgJsiAssetsAndContracts'], 'pbn_id', 'searchOrgJsiPbn'],
    [['searchOrgJsiAssetsAndContracts'], 'sirt_id', 'searchOrgJsiSirt'],
  ] as const) {
    for (const operation of operations) {
      const row = coverage.find(r => r.operation === operation && r.field === field);
      assert.equal(row?.origin, 'inferred', operation);
      assert.equal(row?.source, source, operation);
    }
  }
  assert.ok(gaps.some(g => g.operation === 'createOrg' && g.field === 'orggroup_ids' && g.category === 'context'));
});

test('sibling searches require a shared namespace, safe pagination and a documented string identifier', () => {
  const prefix = '/api/v1/orgs/{org_id}/alerts';
  const parameters = [{ name: 'org_id', in: 'path' }];
  const op = { id: 'assets', path: prefix + '/assets/search', parameters };
  const path = prefix + '/notice/search';
  const api = { response: 'results', pagination: 'next', confirm: false };
  const read = { id: 'notices', method: 'GET', path, parameters, api };
  const id = { type: 'string', description: 'Notice identifier' };
  const results = { type: 'array', items: { type: 'object', properties: { id } } };
  const schema = { type: 'object', properties: { results, next: { type: 'string' } } };
  const spec = { paths: { [path]: { get: { responses: { 200: { content: { 'application/json': { schema } } } } } } } };
  const discover = () => scopedResolver(spec, { operations: [read] })(op, 'query', { name: 'notice_id' }, 'scalar');
  assert.equal(discover()?.resolved.operationId, 'notices');
  api.confirm = true;
  assert.equal(discover(), undefined);
  api.confirm = false;
  id.type = 'number';
  assert.equal(discover(), undefined);
  id.type = 'string';
  id.description = 'Another identifier';
  assert.equal(discover(), undefined);
  id.description = 'Notice identifier';
  api.pagination = 'page';
  assert.equal(discover(), undefined);
  api.pagination = 'next';
  op.path = '/api/v1/orgs/{org_id}/other/assets/search';
  assert.equal(discover(), undefined);
});
