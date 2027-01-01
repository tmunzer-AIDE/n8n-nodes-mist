import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {read,credentialPlans,crudPlans} from '../scripts/crud-plan.mjs';
import {cleanupCoverage} from '../scripts/cleanup-coverage.mjs';
import lab from '../scripts/lab/crud-runner.cjs';
import audit from '../scripts/lab/cleanup-audit.cjs';

const origin='https://api.gc1.mist.com',org=randomUUID(),parent=crudPlans().find(p=>p.guard==='parent');
const plans=[...credentialPlans(),parent];
const sites=Array.from({length:6},()=>({id:randomUUID(),org_id:org}));
const key='n8n-l25-1234567890abcd',site=randomUUID();
function records(){
  const rows=[];
  const base={org,origin,parent:org,marker:'n8n-l14-1234567890abcdef',create:parent.actions.create,baseline:lab.snapshot(sites)};
  const note=(phase,extras={})=>rows.push({...base,phase,...extras});
  function group(plan,marker,owner){
    const add=(phase,extra={})=>rows.push({org,origin,create:plan.actions.create,parent:owner,marker,phase,expiry:100,...extra});
    add('scope');add('baseline');
    const targets=[1,2,3].map(i=>({id:randomUUID(),name:marker+'-'+i,revision:1}));
    for(const t of targets){
      add('create-pending',{nextName:t.name});add('identity-received',t);add('create-ack',t);
    }
    const nextName=targets[0].name+'-b';
    add('update-pending',{...targets[0],nextName});
    Object.assign(targets[0],{name:nextName,revision:2});
    add('update-ack',targets[0]);add('pagination-1');add('pagination-1.1');
    for(const t of targets.reverse()){add('remove-pending',t);add('remove-ack',t);}
    add('restored');
  }
  group(plans[0],key,org);
  note('create-pending');
  for(const p of ['create-ack','update-pending','update-ack','verified'])note(p,{id:site,revision:1});
  group(plans[1],'n8n-l25-abcdef12345678',site);
  for(const p of ['delete-pending','delete-ack','restored'])note(p,{id:site,revision:1});
  return rows;
}
const expected={journals:1,sites:6,reads:8,versions:[1,1.1],totals:Object.fromEntries(plans.map((p,i)=>
  [p.actions.list,{groups:1,created:i===2?1:3,updated:1,deleted:i===2?1:3,interrupted:0,paged:i===2?0:1}]))};
function fixture(){
  const calls=[];
  const invoke=async(id,p,v)=>{
    calls.push({id,p,v});
    const data=id===parent.actions.list?sites:[];
    return [{complete:true,data,pages:[{statusCode:200,headers:{'x-page-page':'1','x-page-limit':String(p.resultLimit),'x-page-total':String(data.length)}}]}];
  };
  return {files:[records()],plans,org,origin,expected,snapshot:lab.snapshot,invoke,calls};
}
test('cleanup verifies both versions with scoped filters and never reads deleted sites or returns private evidence',async()=>{
  const f=fixture(),result=await audit.verify(f);
  assert.deepEqual(result,expected);
  assert.ok(f.calls.every(c=>['listOrgSites','getOrgInventory','listOrgMxEdges','listOrgPsks'].includes(c.id)));
  assert.deepEqual(f.calls.filter(c=>c.id==='listOrgPsks').map(c=>[c.v,c.p.apiFilters]),[[1,{ssid:key}],[1.1,{ssid:key}]]);
  for(const value of [org,site,key,lab.snapshot(sites)])assert.ok(!JSON.stringify(result).includes(value));
});
test('unresolved, duplicate, reordered, foreign or mismatched journal records stop before reads',async()=>{
  for(const change of [
    rows=>rows.pop(),rows=>rows.push(rows[1]),rows=>rows[3].id=randomUUID(),rows=>rows[1].org=randomUUID(),
    rows=>rows.find(r=>r.phase==='remove-ack').revision=9,rows=>rows.find(r=>r.phase==='remove-ack').name='wrong',
    rows=>rows.find(r=>r.phase==='pagination-1').phase='pagination-1.1',rows=>rows.find(r=>r.parent===site).parent=org,
    rows=>rows.splice(rows.findIndex(r=>r.parent===site),0,...rows.splice(-3)),rows=>rows[1].passphrase='fake',
  ]){
    const f=fixture();change(f.files[0]);
    await assert.rejects(audit.verify(f),/Cleanup verification/);
    assert.equal(f.calls.length,0);
  }
  const f=fixture();f.expected={...expected,journals:2};
  await assert.rejects(audit.verify(f),/campaign drift/);assert.equal(f.calls.length,0);
});
test('false emptiness, site drift, failed reads and incomplete pages never establish cleanup',async()=>{
  for(const change of [r=>r.complete=false,r=>r.pages[0].headers['x-page-total']='',r=>r.pages[0].statusCode=404,
    r=>r.data.push({}),r=>r.pages.push(r.pages[0])]){
    const f=fixture(),invoke=f.invoke;
    f.invoke=async(...args)=>{const rows=await invoke(...args);if(args[0]==='listOrgPsks')change(rows[0]);return rows;};
    await assert.rejects(audit.verify(f),/read evidence/);
  }
  await assert.rejects(audit.verify({...fixture(),snapshot:()=>''}),/site baseline/);
});
test('coverage separates campaign and historical evidence, rejects mismatches and private fields',()=>{
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','generated/header-pagination.json',
    'generated/header-pagination-lab.json','generated/deferred-pagination.json','docs/live-25-evidence.json'].map(read);
  const csv=readFileSync('docs/live-09-coverage.csv','utf8'),rules=read('oas/crud-overrides.json');
  const build=(evidence=args[5],input=csv)=>cleanupCoverage(...args.slice(0,5),evidence,input,rules);
  const report=JSON.parse(build()['generated/cleanup-coverage.json']);
  assert.deepEqual(report.counts,{total:80,dedicated:68,multiPage:16,livePassed:69,manual:5,prerequisite:5,webhook:2});
  assert.equal(report.created,27);assert.equal(report.deleted,27);
  assert.throws(()=>build({...args[5],marker:key}),/coverage/);
  for(const k of ['created','deleted','paged','groups','updated']){
    const e=structuredClone(args[5]);e.totals.listOrgPsks[k]++;
    assert.throws(()=>build(e),/coverage/);
  }
  assert.throws(()=>build(undefined,csv.replace(/^"createOrgPsk".+$/m,'')),/coverage/);
});
test('a recovered creation needs matching intent, candidate, reconciliation and individual deletion',async()=>{
  const f=fixture(),marker='n8n-l25-00000000000001',id=randomUUID(),name=marker+'-1';
  const base={org,origin,parent:org,marker,create:plans[0].actions.create,expiry:100};
  const e=(phase,extras={})=>({...base,phase,...extras});
  const identity={name,id,revision:1};
  const recovered=[e('scope'),e('baseline'),e('create-pending',{nextName:name}),
    e('identity-received',identity),e('halted'),e('reconcile'),e('remove-pending',identity),
    e('remove-ack',identity),e('restored',identity)];
  f.files.push(recovered);
  f.expected=structuredClone(expected);
  f.expected.journals++;f.expected.reads+=2;
  Object.assign(f.expected.totals.listOrgPsks,{created:4,deleted:4,groups:2,interrupted:1});
  assert.deepEqual(await audit.verify(f),f.expected);
  recovered[3].id=randomUUID();
  await assert.rejects(audit.verify(f),/candidate drift/);
  recovered[3].id=id;
  recovered.splice(5,1);
  await assert.rejects(audit.verify(f),/reconcile/);
});
