import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compileResponses} from '../scripts/response-advisories.mjs';
import {reconcileTopics,responseEvidence} from '../lib/response-advisories.ts';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const wx={action:'allow',name:'private label',order:0,src_wxtags:[],dst_wxtags:[],dst_allow_wxtags:[],dst_deny_wxtags:[]};
const result=(...pages)=>({pages:pages.map(body=>({body,statusCode:200,headers:{}})),complete:true,records:pages.flat()});
test('all catalog operations have status coverage and only reviewed schema exceptions',()=>{
  const report=read('generated/response-advisory-coverage.json');
  const catalog=read('nodes/Mist/generated/catalog.json');
  assert.deepEqual(report.operations.map(r=>r.id),catalog.operations.map(o=>o.id));
  assert.equal(report.checked,Object.keys(read('nodes/Mist/generated/responses.json').operations).length);
  assert.deepEqual(report.operations.filter(r=>r.coverage.some(c=>c.conditional)).map(r=>r.id),['getSiteWxRulesUsage']);
  const unresolved=read('generated/endpoint-discrepancies.json');
  const tag=unresolved.find(o=>o.id==='getOrgCurrentMatchingClientsOfAWxTag');
  assert.equal(tag.guidance,'HTML 404');
  assert.equal(tag.documented,tag.effective);
});
test('discovery follows schema references, excludes write-only fields, and rejects stale overrides',()=>{
  const ref={$ref:'#/components/schemas/example'};
  const spec={info:{version:'test'},components:{schemas:{example:{type:'object',required:['a','b'],
    properties:{a:{type:['string','null']},b:{type:'string',writeOnly:true},c:ref}}}},
    paths:{'/test':{get:{responses:{200:{content:{'application/json':{schema:ref}}}}}}}};
  const catalog={operations:[{id:'renamed',path:'/test',method:'GET',api:{}}]};
  const compile=conditional=>compileResponses(spec,catalog,{example:{conditional,reason:'reviewed'}});
  const {nodes}=compile({a:'string'}).contracts;
  assert.deepEqual(nodes[0].fields,[['a',1,2],['c',0,0]]);
  assert.ok(nodes[1].nullable);
  for(const rule of [{a:'number'},{c:'object'},{b:'string'},{}])assert.throws(()=>compile(rule));
  assert.throws(()=>compileResponses(spec,catalog,{gone:{}}),/Unused/);
});
test('advisories aggregate original pages without mutation or response values',()=>{
  const input=result([wx],[{...wx,order:'private',usage:null}]);
  const before=structuredClone(input);
  const a=responseEvidence('getSiteWxRulesUsage',input).responseAdvisories;
  assert.deepEqual(input,before);
  assert.equal(a.warnings.find(w=>w.path==='$[].client_mac').count,2);
  assert.ok(a.warnings.some(w=>w.code==='conditionallyAbsent'&&w.path==='$[].usage'));
  assert.ok(a.warnings.some(w=>w.code==='unexpectedType'&&w.path==='$[].order'));
  assert.ok(!JSON.stringify(a).includes('private'));
  assert.deepEqual(responseEvidence('getSiteWxRulesUsage',result([{...wx,client_mac:[],usage:{}}])),{});
  assert.equal(responseEvidence('listOrgSites',result([{}])).responseAdvisories.warnings[0].code,'missingRequired');
  assert.ok(responseEvidence('getSiteWxRulesUsage',result(Array(10000).fill(wx))).responseAdvisories.truncated);
});
test('live topic reconciliation cannot grant a new subscription or infer a missing scope',()=>{
  const rows=[{key:'alarms',has_delivery_results:true},{key:'ping',internal:true},{key:'vbeacon'},
    {key:'device-events',for_org:true},{key:'device-events',for_org:true},{key:'private key'},{key:'hidden',internal:true}];
  const r=reconcileTopics(rows,true);
  const topic=key=>r.topics.find(t=>t.key===key);
  assert.equal(topic('alarms').managedOrg,false);
  assert.equal(topic('alarms').managedSite,true);
  assert.equal(topic('alarms').history,true);
  assert.equal(topic('vbeacon').state,'cloudOnly');
  assert.equal(topic('vbeacon').managedSite,false);
  assert.equal(topic('device-events').state,'ambiguous');
  assert.equal(topic('device-events').managedOrg,false);
  assert.equal(topic('ping').state,'internal');
  assert.equal(topic('site-sle').state,'schemaOnly');
  assert.equal(topic('hidden'),undefined);
  assert.equal(topic('private key'),undefined);
  assert.equal(reconcileTopics([],false).topics[0].state,'unobserved');
});
