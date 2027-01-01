import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compareStatistics} from '../scripts/statistics-comparison.mjs';
import {responseEvidence} from '../lib/response-advisories.ts';

const read=p=>JSON.parse(readFileSync(p,'utf8'));
const spec=read('oas/mist.openapi.json');
const catalog=read('nodes/Mist/generated/catalog.json');
const policies=read('oas/api-overrides.json').responseAdvisories;
const wx='getSiteWxRulesUsage';
const pair={operations:catalog.operations.filter(o=>[wx,'listSiteWxRules'].includes(o.id))};
const rule={order:-1,action:'allow',src_wxtags:[],dst_wxtags:[],id:'a0000000-0000-4000-8000-000000000001'};
function inspect(rows,complete=true,op=wx){
  return responseEvidence(op,{records:rows,complete,pages:[{statusCode:200,headers:{},body:rows}]}).responseAdvisories;
}
test('exact scoped paths, not operation IDs, drive statistics discovery and policy selection',()=>{
  const renamed=structuredClone(pair);
  renamed.operations.forEach(o=>o.id='new_'+o.id);
  const {report,bindings}=compareStatistics(spec,renamed,policies);
  const [row]=report.statistics;
  assert.equal(row.configuration,'new_listSiteWxRules');
  assert.deepEqual(row.inferred,['dst_allow_wxtags','dst_deny_wxtags']);
  assert.deepEqual(row.explicit,['name']);
  assert.equal(bindings['new_'+wx].identity,'id');
  const unapproved=compareStatistics(spec,pair);
  assert.equal(unapproved.bindings[wx].sparse,undefined);
  assert.equal(unapproved.report.statistics[0].fields.filter(f=>f.comparison==='configuration optional').length,4);
  const all=read('generated/statistics-comparison.json');
  assert.equal(all.statistics.length,catalog.operations.filter(o=>o.method==='GET'&&o.path.split('/').includes('stats')).length);
  assert.deepEqual(all.statistics.filter(r=>r.inferred).map(r=>r.id),[wx]);
});
test('drift in config scope, field evidence, identity or rule condition fails closed',()=>{
  for(const patch of [{path:'/api/v1/orgs/{org_id}/wxrules'},{api:{confirm:true}},{method:'POST'}]){
    const changed=structuredClone(pair);
    Object.assign(changed.operations.find(o=>o.id==='listSiteWxRules'),patch);
    assert.throws(()=>compareStatistics(spec,changed,policies),/Unused/);
  }
  for(const change of [
    s=>s.wxlan_rule.required.push('dst_allow_wxtags'),
    s=>s.wxlan_rule.properties.name={type:'string'},
    s=>s.wxlan_rule_dst_allow_wxtags.items={type:'integer'},
    s=>s.wxlan_rule_dst_allow_wxtags.description='Names only',
    s=>s.stats_wxrule_dst_deny_wxtags.items.format='email',
    s=>s.stats_wxrule_action.enum=['block'],
    s=>s.stats_wxrule.additionalProperties=true,
    s=>s.stats_wxrule.properties.id={type:'string'},
  ]){
    const schemas={...spec.components.schemas};
    for(const k of Object.keys(schemas).filter(n=>/^(stats_wxrule|wxlan_rule)/.test(n)))schemas[k]=structuredClone(schemas[k]);
    change(schemas);
    assert.throws(()=>compareStatistics({...spec,components:{...spec.components,schemas}},pair,policies),/Incompatible/);
  }
});
test('the solitary sparse row has five conditional warnings and one static identity warning',()=>{
  const before=structuredClone(rule);
  const {warnings,truncated}=inspect([rule]);
  assert.equal(truncated,false);
  assert.equal(warnings.length,6);
  assert.deepEqual(warnings.filter(w=>w.code==='conditionallyAbsent').map(w=>w.path).sort(),
    ['client_mac','dst_allow_wxtags','dst_deny_wxtags','name','usage'].map(k=>'$[].'+k));
  assert.equal(warnings.find(w=>w.code==='undocumentedProperty').path,'$[].id');
  assert.ok(!JSON.stringify(warnings).includes(rule.id));
  assert.deepEqual(rule,before);
});
test('custom, partial, populated and multiple rows keep ordinary requirements',()=>{
  for(const change of [{order:0},{action:'block'},{src_wxtags:['tag']},{dst_wxtags:['tag']},
    {usage:{}},{client_mac:[]},{dst_wxtags:null},{order:'-1'},{action:undefined}]){
    const {warnings}=inspect([{...rule,...change}]);
    assert.equal(warnings.filter(w=>w.code==='missingRequired').length,3);
  }
  assert.equal(inspect([rule],false).warnings.filter(w=>w.code==='missingRequired').length,3);
  assert.ok(inspect([rule,rule]).warnings.some(w=>w.path==='$[].name'&&w.code==='missingRequired'&&w.count===2));
  const {id,...rest}=rule;
  assert.equal(inspect([{...rest,name:'Test',order:2,client_mac:['client'],usage:{test:{num_flows:2}},
    dst_allow_wxtags:[id],dst_deny_wxtags:[]}]),undefined);
});
test('closed-object unknown names stay anonymous and free-form keys are ignored',()=>{
  const extra={...rule,'private-label':'hidden value','secret@example.invalid':true,usage:{'private-dictionary':{num_flows:1}}};
  const {warnings}=inspect([extra]);
  assert.equal(warnings.find(w=>w.code==='undocumentedProperty'&&w.path==='$[]').count,2);
  assert.doesNotMatch(JSON.stringify(warnings),/private|secret|hidden/);
  assert.equal(warnings.filter(w=>w.code==='undocumentedProperty').length,2);
});

test('configuration-only evidence is bounded to safe scalar types and reviewed scope',()=>{
  const {report,bindings}=compareStatistics(spec,catalog,policies);
  const pairs=report.statistics.filter(r=>r.status==='compared');
  assert.equal(pairs.length,18);
  const fields=pairs.flatMap(r=>r.configurationOnly);
  assert.equal(fields.length,106);
  assert.equal(fields.filter(f=>f.decision==='read-only').length,36);
  assert.deepEqual(bindings[wx].metadata,{apply_tags:'stringArray',blocked_apps:'stringArray',created_time:'number',modified_time:'number',enabled:'boolean',
    for_site:'boolean',org_id:'uuid',site_id:'uuid',template_id:'uuid'});
  const changed=structuredClone(spec);
  const props=changed.components.schemas.wxlan_rule.properties;
  Object.assign(props,{password:{type:'boolean',readOnly:true},privateChoice:{type:'boolean',writeOnly:true},
    label:{type:'string',readOnly:true},other_id:{type:'string',format:'uuid'},option:{type:'boolean'}});
  const result=compareStatistics(changed,pair).bindings[wx].metadata;
  assert.equal(result.option,'boolean');
  assert.equal(result.other_id,'uuid');
  assert.equal(result.template_id,'uuid');
  for(const key of ['password','privateChoice','label'])assert.ok(!Object.hasOwn(result,key));
  for(const key of ['for_site','site_id','template_id']){
    const original=props[key];
    props[key]={type:'string'};
    assert.throws(()=>compareStatistics(changed,pair,policies),/Incompatible/);
    props[key]=original;
  }
});
test('scoped UUID exceptions require path and per-row evidence and never backfill values',()=>{
  const site=rule.id;
  const url='https://example.test/api/v1/sites/'+site+'/stats/wxrules';
  const base={site_id:site,for_site:true,enabled:false,template_id:null};
  function check(row,request=url){
    const rows=[row],copy=structuredClone(rows);
    const warnings=responseEvidence(wx,{records:rows,complete:true,pages:[{statusCode:200,headers:{},body:rows}]},request).responseAdvisories.warnings;
    assert.deepEqual(rows,copy);
    return warnings.find(w=>w.path==='$[].template_id');
  }
  assert.equal(check(base).expected,'uuid or null');
  for(const path of ['',url.replace('sites','orgs'),url.replace(site,site.slice(0,-1)+'2')])
    assert.equal(check(base,path).code,'unexpectedType');
  for(const for_site of [false,undefined,1,'true'])assert.equal(check({...base,for_site}).code,'unexpectedType');
  assert.equal(check({...base,template_id:site,for_site:false}).expected,'uuid');
  assert.equal(check({...base,template_id:'invalid'}).code,'unexpectedFormat');
  assert.equal(check({enabled:false}),undefined);
});

const {metadataPolicies,previewRedactions}=read('oas/api-overrides.json');
const discover=(schema=spec,rules=metadataPolicies)=>compareStatistics(schema,catalog,policies,previewRedactions,rules);
test('metadata discovery distinguishes history, typed additions and reviewed exceptions',()=>{
  const {report,bindings}=discover();
  const fields=report.statistics.flatMap(r=>r.configurationOnly??[]);
  assert.equal(fields.filter(f=>['uuid','integer','stringArray','object'].includes(f.decision)).length,13);
  assert.equal(fields.filter(f=>f.decision==='reviewed').length,5);
  assert.equal(fields.filter(f=>f.decision==='manual').length,17);
  const history=report.statistics.find(r=>r.id==='listSiteSpectrumAnalysis');
  assert.equal(history.configurationOnly.length,7);
  assert.ok(history.configurationOnly.every(f=>f.decision==='incompatible envelope'));
  assert.equal(bindings[history.id],undefined);
  const automatic=discover(spec,{}).bindings;
  assert.ok(!automatic.listSiteMxEdgesStats.metadata.ntp_servers);
  assert.ok(!automatic.getOrgOtherDeviceStats.metadata.model);
  assert.ok(!bindings.getOrgOtherDeviceStats.metadata.vendor_api_id);
  assert.deepEqual(Object.keys(bindings.getOrgMxEdgeStats.metadata).sort(),['ntp_servers','versions']);
  assert.throws(()=>discover(spec,{unused:metadataPolicies.stats_mxedge}),/Unused metadata/);
  const changed=structuredClone(spec);
  const schemas=changed.components.schemas;
  schemas.mxedge_versions.properties.password={type:'string',readOnly:true};
  assert.ok(!discover(changed).bindings.getOrgMxEdgeStats.metadata.versions);
  schemas.device_other.properties.model.writeOnly=true;
  assert.throws(()=>discover(changed),/Incompatible metadata/);
});
test('nullable metadata, integer limits, untyped strings and arrays preserve wire values',()=>{
  const beacon={ibeacon_uuid:null,ibeacon_minor:null,ibeacon_major:1};
  const rows=[beacon,{ibeacon_uuid:rule.id,ibeacon_minor:1,ibeacon_major:65535},
    {ibeacon_uuid:'private-invalid',ibeacon_minor:0,ibeacon_major:1.5}];
  const before=structuredClone(rows);
  const {warnings}=inspect(rows,true,'listSiteBeaconsStats');
  assert.deepEqual(rows,before);
  assert.equal(warnings.filter(w=>w.code==='configurationMetadata'&&w.count===2).length,3);
  assert.ok(['outOfRange','unexpectedFormat','unexpectedType'].every(code=>warnings.some(w=>w.code===code)));
  assert.ok(!JSON.stringify(warnings).includes('private-invalid'));
  const tags=inspect([{...rule,apply_tags:['not-a-uuid'],blocked_apps:[]}]);
  assert.equal(tags.warnings.filter(w=>w.code==='configurationMetadata').length,2);
  assert.ok(inspect([{...rule,blocked_apps:[null]}]).warnings.some(w=>w.code==='unexpectedType'));
  const long=inspect([{...rule,blocked_apps:Array(51000).fill('a')}]);
  assert.equal(long.truncated,true);
  assert.ok(!long.warnings.some(w=>w.path.endsWith('.blocked_apps')));
});
test('metadata inspection never discloses nested keys, addresses or unrelated payloads',()=>{
  const {warnings}=inspect([{versions:{'private-key':'private-value'},ntp_servers:['private-address'],proxy:{url:'private-url'}},
    {versions:{mxagent:3},ntp_servers:[{}]}],true,'listSiteMxEdgesStats');
  assert.ok(!JSON.stringify(warnings).includes('private-'));
  assert.ok(warnings.some(w=>w.path==='$[].versions'&&w.code==='unexpectedShape'));
  assert.equal(warnings.filter(w=>w.code==='unexpectedType').length,2);
  assert.ok(warnings.some(w=>w.path==='$[]'&&w.code==='undocumentedProperty'));
});

const counterPolicy=read('oas/api-overrides.json').counterFamilies;
const counterOps={operations:catalog.operations.filter(o=>['getSiteStats','listOrgSiteStats','getOrgStats'].includes(o.id))};
const counters=(schema=spec,policy=counterPolicy,ops=counterOps)=>compareStatistics(schema,ops,{},previewRedactions,{},policy);
test('device counter evidence follows the closed row schema across scopes independently of configuration reads',()=>{
  const renamed=structuredClone(counterOps);
  for(const op of renamed.operations)op.id='renamed_'+op.id;
  const {bindings,counters:coverage}=counters(spec,counterPolicy,renamed);
  const names=['num_router','num_router_connected'];
  assert.deepEqual(bindings.renamed_getSiteStats,{collection:false,counters:names});
  assert.deepEqual(bindings.renamed_listOrgSiteStats,{collection:true,counters:names});
  assert.equal(bindings.renamed_getOrgStats,undefined);
  assert.equal(coverage.report.operations.filter(r=>r.enumSources?.length===2).length,2);
  assert.deepEqual(counters(spec,{}).bindings,{});
  const generated=read('generated/counter-families.json');
  assert.equal(generated.scanned,74);
  assert.deepEqual(generated.operations.filter(o=>o.reviewed.length).map(o=>o.id).sort(),['getSiteStats','listOrgSiteStats']);
});
test('counter policies reject stale, conflicting and unsupported evidence',()=>{
  assert.throws(()=>counters(spec,{missing:counterPolicy.stats_site}),/Unused counter/);
  for(const family of ['gateway','unrelated','router.connected'])
    assert.throws(()=>counters(spec,{stats_site:{family,reason:'test'}}),/Incompatible counter/);
  for(const change of [
    s=>s.stats_site.properties.num_router={type:'integer'},
    s=>s.stats_site.properties.num_router_connected={type:'string'},
    s=>s.stats_site.properties.num_ap_connected={type:'number'},
    s=>s.stats_site.properties.num_switch.writeOnly=true,
    s=>s.stats_site.additionalProperties=true,
    s=>{delete s.device_versions_type;delete s.upgrade_org_devices_device_type;},
  ]){
    const changed=structuredClone(spec);
    change(changed.components.schemas);
    assert.throws(()=>counters(changed),/counter family/);
  }
});
test('counter diagnostics preserve values, omissions and distinct row counts without inferring related counters',()=>{
  const rows=[{num_router:0,num_router_connected:4},{num_router:2},{num_router_connected:'private-value'},
    {num_router:null,num_router_connected:1.5,num_private_unknown:5}];
  const before=structuredClone(rows);
  const {warnings}=inspect(rows,true,'listOrgSiteStats');
  const actual=warnings.filter(w=>w.path.startsWith('$[].num_router'));
  assert.deepEqual(actual.map(w=>[w.path,w.code,w.count]),[
    ['$[].num_router','observedCounter',2],['$[].num_router_connected','observedCounter',1],
    ['$[].num_router_connected','unexpectedType',2],['$[].num_router','unexpectedType',1]]);
  assert.ok(actual.every(w=>w.expected==='integer'));
  assert.ok(!JSON.stringify(warnings).includes('private'));
  assert.deepEqual(rows,before);
  assert.ok(!inspect({},true,'getSiteStats').warnings.some(w=>w.path.includes('router')));
  assert.ok(!inspect(rows[0],true,'getOrgStats').warnings.some(w=>w.path.includes('router')));
});
