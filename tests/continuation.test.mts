import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {continuationPlans,read} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=continuationPlans();
test('continuation discovery verifies both profile sources, scoped paths and the disabled SSID editor',()=>{
  assert.equal(plans.length,10);
  assert.deepEqual(plans.filter(p=>p.derived).map(p=>p.derived),['listSiteAntivirusProfilesDerived','listSiteIdpProfilesDerived']);
  assert.deepEqual(plans.find(p=>p.marker==='ssid').fields,{ssid:'$marker',enabled:false});
  const rules=read('oas/crud-overrides.json');
  delete rules.idp_profile.continuation.derivedRow;
  assert.throws(()=>continuationPlans(undefined,undefined,rules),/derived/);
  const c=read('nodes/Mist/generated/catalog.json');
  c.operations.find(o=>o.id===plans[0].actions.list).api.pagination='next';
  assert.throws(()=>continuationPlans(undefined,c),/identity/);
  const r=read('oas/crud-overrides.json');
  r.wlan.fields.enabled=true;
  assert.throws(()=>continuationPlans(undefined,undefined,r),/continuation/);
});

test('both sizes require the ordered prefix, stable headers, exhaustion and accurate truncation',()=>{
  for(const n of [3,4]){
    const ids=Array.from({length:n},()=>randomUUID());
    for(const [size,limit] of [[1],[2],[1,2]]){
      const r={complete:!limit,data:ids.slice(0,limit??n).map(id=>({id})),
        pages:Array.from({length:Math.ceil((limit??n)/size)},(_,i)=>({statusCode:200,headers:{
          'x-page-total':String(n),'x-page-limit':String(size),'x-page-page':String(i+1)}}))};
      lab.verifyPages(r,ids,size,limit);
      for(const modify of [s=>s.complete=!s.complete,s=>s.data.reverse(),s=>s.pages.pop(),
        s=>s.pages[0].headers['x-page-total']='0',s=>s.pages[1].headers['x-page-page']='1',
        s=>s.pages[0].headers['x-page-limit']='10',s=>s.pages[0].statusCode=204]){
        const bad=structuredClone(r);modify(bad);
        assert.throws(()=>lab.verifyPages(bad,ids,size,limit),/pagination evidence/);
      }
    }
  }
});

import audit from '../scripts/lab/continuation-audit.cjs';
import {crudPlans,guardedPlans} from '../scripts/crud-plan.mjs';
import {continuationCoverage} from '../scripts/continuation-coverage.mjs';

function example(campaign=26){
  const plans=campaign===27?guardedPlans():continuationPlans();
  const org=randomUUID(),site=randomUUID(),origin='https://api.gc1.mist.com';
  const sites=Array.from({length:6},()=>({id:randomUUID(),org_id:org}));
  const parent=crudPlans().find(p=>p.guard==='parent');
  const rows=[],lists={listOrgSites:sites,getOrgInventory:[]};
  const add=phase=>rows.push({org,origin,parent:org,marker:'temporary',baseline:lab.snapshot(sites),
    phase,create:parent.actions.create,id:site,revision:1});
  for(const p of ['create-pending','create-ack','update-pending','update-ack','verified'])add(p);
  for(const plan of plans){
    const group='n8n-l'+campaign+'-'+randomUUID().replaceAll('-','').slice(0,14);
    const base=plan.baseline?[{org_id:org,id:randomUUID()}]:[];
    if(plan.scope==='orgs')lists[plan.actions.list]=base;
    const note=(phase,extra={})=>rows.push({org,origin,group,baseline:lab.snapshot(base),
      create:plan.actions.create,parent:plan.scope==='sites'?site:org,phase,...extra});
    note('baseline');
    const targets=[1,2,3].map(i=>({id:randomUUID(),marker:group+'-'+i,revision:1}));
    for(const t of targets){note('create-pending',{marker:t.marker});note('create-ack',t);}
    for(const version of [1,1.1])note('pagination-'+version,{count:3+base.length});
    if(plan.derived)for(const version of [1,1.1])note('derived-'+version,{count:3});
    for(const t of targets.reverse()){note('remove-pending',t);note('remove-ack',t);}
    note('restored');
  }
  for(const p of ['delete-pending','delete-ack','restored'])add(p);
  return {org,origin,plans:[...plans,parent],snapshot:lab.snapshot,files:[rows],read:async id=>lists[id]};
}
test('cleanup checks group membership, parent lifetimes, revisions and preserved RF baseline',async()=>{
  const result=await audit.verify(example());
  assert.equal(result.parents,1);
  assert.equal(Object.keys(result.records).length,10);
  for(const change of [
    rows=>rows.pop(),rows=>rows.find(r=>r.phase==='remove-ack').revision++,
    rows=>rows.find(r=>r.phase==='create-ack'&&r.group).marker='foreign',
    rows=>rows.find(r=>r.phase==='pagination-1.1').count=1,
    rows=>rows.find(r=>r.phase==='derived-1').phase='derived-1.1',
    rows=>rows.find(r=>r.group).org=randomUUID()
  ]){
    const f=example();change(f.files[0]);await assert.rejects(audit.verify(f),/Continuation audit/);
  }
  const f=example();
  await assert.rejects(audit.verify({...f,read:id=>id==='listOrgRfTemplates'?[]:f.read(id)}),/collection drift/);
});
test('only observed derived pages increase the cumulative count',async()=>{
  const evidence=await audit.verify(example());
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','oas/crud-overrides.json','generated/cleanup-coverage.json'].map(read);
  const generate=()=>JSON.parse(continuationCoverage(...args,evidence)['generated/continuation-coverage.json']);
  assert.equal(generate().counts.multiPage,28);
  evidence.records.listOrgIdpProfiles.derivedRows=1;
  assert.equal(generate().counts.multiPage,27);
  evidence.records.listSiteWlans.deleted--;
  assert.throws(generate,/evidence/);
});

test('assignment and disabled WLAN guards reject unsafe or stale targets',async()=>{
  const org=randomUUID(),site=randomUUID(),sites=[{id:randomUUID(),org_id:org}];
  const parent=crudPlans().find(p=>p.guard==='parent');
  const bound=lab.continuationGuard(org,sites,async()=>[{}]);
  await assert.rejects(bound({plan:parent,phase:'create'}),/automatic site assignment/);
  const guard=lab.continuationGuard(org,sites,async()=>[]);
  const plan=plans.find(p=>p.guard==='disabledWlan'),body={ssid:'n8n-l26-0123456789abcd-1',enabled:false};
  const get=async id=>id==='listOrgSites'?[...sites,{id:site,org_id:org}]:[];
  const ctx={get,plan,parent:site,body,changed:body};
  await guard(ctx);
  await assert.rejects(guard({...ctx,body:{...body,enabled:true}}),/WLAN payload/);
  await assert.rejects(guard({...ctx,get:id=>id==='listOrgWlans'?[{...body,org_id:org}]:get(id)}),/SSID collision/);
  await assert.rejects(guard({get,plan:plans.find(p=>p.derived),site:randomUUID()}),/profile site scope/);
});

test('guarded journals require site ownership and campaign-specific markers and filters',async()=>{
  const f=example(27);
  const evidence=await audit.verify({...f,read:(id,v,filters)=>{
    if(id==='listOrgDeviceProfiles')assert.deepEqual(filters,{type:'ap'});
    return f.read(id);
  }});
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','oas/crud-overrides.json','generated/continuation-coverage.json'].map(read);
  const report=JSON.parse(continuationCoverage(...args,evidence,27)['generated/guarded-coverage.json']);
  assert.equal(report.counts.multiPage,32);
  assert.equal(report.counts.remaining,36);
  const original=f.files[0];
  f.files=[original.filter(x=>x.group)];
  await assert.rejects(audit.verify(f),/owner/);
  f.files=[original.map(x=>({...x,group:x.group?.replace('l27','l26')}))];
  await assert.rejects(audit.verify(f),/owner/);
});
