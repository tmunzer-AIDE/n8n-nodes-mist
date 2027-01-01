import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import report from '../generated/parameter-review.json' with { type:'json' };
import overrides from '../oas/api-overrides.json' with { type:'json' };
import { compileSemantics } from '../scripts/parameter-semantics.mjs';
import { validateSemantics } from '../lib/parameter-semantics.ts';
import { createPreview } from '../lib/preview.ts';
import { requiredInputs } from './smoke/verify-advisories.cjs';
import { verifySemantics } from './smoke/verify-semantics.cjs';

const op = (id:string) => catalog.operations.find(o => o.id === id)!;
const uuid = '50000000-0000-4000-8000-000000000001';
const locator = (value:string) => ({ __rl:true, mode:'id', value });

test('all semantic checks and warnings run in all four output paths and agree with coverage', async () => {
  const keys = catalog.operations.flatMap(o => o.parameters.filter(p => p.semantic)
    .map(p => [o.id,p.in,p.name,p.semantic.rule].join('/')));
  assert.equal(keys.length,21);
  assert.deepEqual(keys, report.rows.filter(r => r.semantic).map(r => [r.operation,r.location,r.parameter,r.rule].join('/')));
  assert.deepEqual([report.totals.semanticCheck,report.totals.semanticWarning,report.totals.override], [18,3,0]);
  await verifySemantics(new Mist(),catalog.operations);
});

test('each reusable policy requires supporting evidence independent of operation names', () => {
  for (const [kind,policy] of Object.entries(overrides.semanticPolicies)) {
    const source = catalog.operations.find(o => o.parameters.some(p => p.semantic?.rule === kind))!;
    const operation = structuredClone(source);
    operation.id = 'renamed';
    const data = { operations:[operation], resourceLookups:catalog.resourceLookups };
    const field = operation.parameters.find(p => p.semantic?.rule === kind)!;
    compileSemantics(data,{});
    assert.equal(field.semantic,undefined);
    compileSemantics(data,{ [kind]:policy });
    assert.equal(field.semantic.rule,kind);
    if (kind === 'window') operation.description = '';
    else field.description = '';
    assert.throws(() => compileSemantics(data,{ [kind]:policy }), /Unused or incompatible/);
  }
  assert.throws(() => compileSemantics(catalog,{ invalid:{ reason:'test' } }), /Invalid semantic/);
});

test('scope mapping requires the verified selector and UUID lists require compatible examples or selectors', () => {
  const policy = overrides.semanticPolicies;
  const scope = structuredClone(op('getSiteSleSummary'));
  assert.throws(() => compileSemantics({ operations:[scope] },{ scope:policy.scope }), /incompatible/);
  const assets = structuredClone(op('searchOrgAssets'));
  assets.parameters = assets.parameters.filter(p=>p.name !== 'altbeacon_uuid');
  const field = assets.parameters.find(p => p.name === 'ibeacon_uuid')!;
  field.schema.examples = [uuid + ',bad'];
  assert.throws(() => compileSemantics({ operations:[assets] },{ namedUuid:policy.namedUuid }), /incompatible/);
  const guest = structuredClone(op('listSiteAllGuestAuthorizations'));
  guest.parameters.find(p => p.name === 'wlan_id')!.reference.wire = 'scalar';
  assert.throws(() => compileSemantics({ operations:[guest] },{ namedUuid:policy.namedUuid }), /incompatible/);
});

test('the rolling window checks both bounds against one clock with a 60-second allowance', () => {
  const now = 1800000000;
  const warn = (query:object) => validateSemantics(op('troubleshootOrg').parameters,{}, { mac:'020000000001', ...query },now);
  const boundary = now - 7*86400;
  for (const start of ['now','-7d','-1w','-168h','-10081m',String(boundary-60),String(now+60),'relative','1.2','']) {
    assert.deepEqual(warn({ start }),[]);
  }
  for (const bound of ['-8d','-10082m','-2w',String(boundary-61),String(now+61)]) {
    assert.equal(warn({ end:bound }).length,1);
    assert.equal(warn({ start:bound, end:bound }).length,1);
  }
  assert.throws(() => warn({ mac:'  ' }), /Query.mac or Query.site_id/);
});

test('selection alternatives are resolved before semantic checks and values remain unchanged', () => {
  function preview(id:string,queryParameters:object) {
    const o = op(id);
    return createPreview(catalog,{ ...requiredInputs(o),operation:id,scope:o.scope,resource:o.resource,queryParameters },
      { cloud:'api.eu.mist.com',token:'SYNTHETIC_TOKEN_NEVER_VALID' });
  }
  assert.deepEqual(preview('troubleshootOrg',{ site_id_selection:locator(uuid) }).request.query,{ site_id:uuid });
  const guest = 'listSiteAllGuestAuthorizations';
  const selected = (value:string) => ({ wlan_id_selection:{ selection:{ ids:[locator(uuid),locator(value)] } } });
  assert.throws(() => preview(guest,selected('private')), /Query.wlan_id.*UUID/);
  assert.throws(() => preview(guest,{ wlan_id:uuid + ',' }), /UUID/);
  assert.equal(preview(guest,selected(uuid)).request.query.wlan_id,uuid + ',' + uuid);
  assert.equal(preview('searchOrgAssets',{ ibeacon_uuid:uuid }).request.query.ibeacon_uuid,uuid);
  assert.equal(preview('listOrgNacTags',{ match:'ssid', type:'match,vlan' }).warnings,undefined);
  assert.equal(preview('listOrgNacTags',{ match:'ssid', type:'private-match' }).warnings?.length,2);
});
