import test from 'node:test';
import assert from 'node:assert/strict';
import { validPayloadFormat, type PayloadFormat } from '../lib/payload-formats.ts';
import { validateBodyValue } from '../lib/body.ts';
import { buildRequest } from '../lib/preview.ts';
import { compilePayloads } from '../scripts/payload-validation.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import coverage from '../generated/payload-validation-coverage.json' with { type:'json' };

const uuid = '3CB9F130-15E8-4B78-A63D-BBCCDDEEFF00';
const cases: [PayloadFormat, string[], string[]][] = [
  ['uuid', [uuid,'00000000-0000-0000-0000-000000000000'], [uuid.slice(1),uuid.replaceAll('-',''),uuid+' ', 'synthetic-id']],
  ['ipv4', ['0.0.0.0','192.0.2.1','255.255.255.255'], ['1.2.3','1.2.03.4','192.0.2.256','::1','192.0.2.1/24']],
  ['ipv6', ['::1','2001:DB8::1','::ffff:192.0.2.1'], ['2001:::1','192.0.2.1','fe80::a%eth0','[::1]','2001:db8::/32']],
  ['email', ['user+alerts@example.test','A.B@sub-domain.example.test'], ['a@','a@@example.test','a..b@example.test','a@-example.test','a@b',' a@example.test']],
  ['url', ['https://custom-sso/url','http://[::1]:8080/path?q=test#end'], ['relative','//example.test','https:///path','https://','javascript:alert(1)','https://example.test/a b','https://host:99999']],
];
for (const [format, valid, invalid] of cases) test('strict ' + format + ' syntax without input disclosure', () => {
  for (const value of valid) assert.equal(validPayloadFormat(value, format), true);
  for (const value of [...invalid,'','{{name}}']) {
    assert.equal(validPayloadFormat(value, format), false);
    assert.throws(() => validateBodyValue(value, { type:'string', format }, 'Body.field'),
      { message:'Body.field: expected a valid ' + format.toUpperCase() });
  }
});

test('coverage counts declared formats once including reviewed arrays and variables', () => {
  const checks = coverage.totals.filter(t => t.key.startsWith('format.'));
  assert.equal(checks.length, 5);
  assert.equal(checks.reduce((sum,t) => sum + t.occurrences,0), 503);
  assert.ok(checks.every(t => t.raw === t.occurrences && t.simplified === t.eligible));
  assert.equal(coverage.rows.flatMap(r => r.evidence.mistVariableAllowed ?? []).length, 22);
  assert.equal(coverage.rows.flatMap(r => r.evidence.arrayFormat ?? []).length, 16);
});

function request(id:string, body:object, extra = {}) {
  const op = catalog.operations.find(o => o.id === id)!;
  return buildRequest(catalog, { operation:id, scope:op.scope, resource:op.resource,
    path_site_id:'50000000-0000-4000-8000-000000000200', path_org_id:'50000000-0000-4000-8000-000000000201', body, ...extra }, { cloud:'api.eu.mist.com', token:'fake' }).body;
}
test('Mist variable exceptions only accept entire tokens at verified IP leaves', () => {
  const gateway = (ip:string, ip6:string) => ({ name:'lab', port_config:{
    'hidden-key':{ usage:'wan', ip_config:{ ip, ip6 } },
  } });
  for (const input of [gateway('{{myvar}}','{{BRANCH_6}}'), gateway('192.0.2.2','2001:db8::1')]) {
    assert.deepEqual(request('createOrgGatewayTemplate',input), input);
  }
  for (const ip of ['{{}}','{{bad token}}','{{name}}/24','x{{name}}','={{name}}','{{name}}{{other}}']) {
    assert.throws(() => request('createOrgGatewayTemplate',gateway(ip,'::1')), error =>
      /port_config\.\*\.ip_config\.ip:.*IPV4/.test(String(error)) && !String(error).includes('hidden-key'));
  }
  assert.throws(() => request('createOrgGatewayTemplate',{ name:'lab', gateway_mgmt:{ probe_hostsv6:['::1','{{name}}'] } }), /probe_hostsv6\[1\].*IPV6/);
  assert.throws(() => request('createSiteWlan',{ ssid:'lab', mxtunnel_ids:[uuid,'bad'] }), /mxtunnel_ids\[1\].*UUID/);
});
test('selectors validate resolved wire values and preserve null, empty arrays and unformatted strings', () => {
  const value = (id:string) => ({ bodyMode:'fields', bodyField_createOrgSite_name:'lab',
    bodyFields_createOrgSite:{ sitegroup_ids_selection:{ selection:{ ids:[{ __rl:true, mode:'list', value:id }] } } } });
  assert.deepEqual(request('createOrgSite',{},value(uuid)), { name:'lab', sitegroup_ids:[uuid] });
  assert.throws(() => request('createOrgSite',{},value('invalid')), /sitegroup_ids\[0\].*UUID/);
  const input = { name:'lab', sitegroup_ids:[], routertemplate_id:null };
  assert.deepEqual(request('createOrgSite',input),input);
  assert.deepEqual(request('manageMspOrgs',{ op:'assign',org_ids:['manual'] },{ path_msp_id:'50000000-0000-4000-8000-000000000205' }),{ op:'assign',org_ids:['manual'] });
});

test('renamed actions use checked component policies and reject stale or incompatible rules', () => {
  const properties = {
    id:{ type:'string' }, alias:{ type:'string',format:'password' },
    hosts:{ $ref:'#/components/schemas/addresses' },
    host:{ type:'string',format:'ipv4',description:'Or a variable {{host}}' },
  };
  const schemas = { config:{ type:'object', properties }, addresses:{ type:'array',format:'ipv6',items:{ type:'string' } } };
  const spec = { components:{ schemas }, paths:{ '/sample':{ put:{ requestBody:{ content:{
    'application/json':{ schema:{ $ref:'#/components/schemas/config' } },
  } } } } } };
  const operations = [{ id:'renamed', method:'PUT', path:'/sample', hasBody:true }];
  const rules = { mistVariables:{ config:{ host:'ipv4' } }, arrayItems:{ addresses:'ipv6' } };
  const compile = (policy:object) => compilePayloads(spec,{ operations },{},{},policy).renamed['application/json'];
  const contract = compile(rules);
  assert.equal(contract.properties.host.mistVariable,true);
  assert.equal(contract.properties.hosts.items.format,'ipv6');
  assert.equal(contract.properties.id.format,undefined);
  assert.equal(contract.properties.alias.format,undefined);
  assert.throws(() => compile({}), /placement/);
  assert.throws(() => compile({ ...rules, arrayItems:{ addresses:'ipv4' } }), /placement/);
  assert.throws(() => compile({ ...rules, arrayItems:{ addresses:'ipv6', stale:'uuid' } }), /Unused/);
  properties.host.description = 'Static address';
  assert.throws(() => compile(rules), /variable policy/);
});
