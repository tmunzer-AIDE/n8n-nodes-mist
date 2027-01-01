import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {guardedPlans,read,continuationPlans} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=guardedPlans();
const name='n8n-l27-1234567890abcd-1';
const org=randomUUID(),site=randomUUID(),sites=[{id:randomUUID(),org_id:org}];
test('guarded plans isolate the campaign and require compatible AP discriminator and query',()=>{
  assert.equal(plans.length,4);
  assert.equal(continuationPlans().length,10);
  assert.deepEqual(plans.find(p=>p.variant)?.filters,{type:'ap'});
  const c=read('nodes/Mist/generated/catalog.json');
  c.operations.find(o=>o.id==='listOrgDeviceProfiles').parameters.find(p=>p.name==='type').schema.enum=['switch'];
  assert.throws(()=>guardedPlans(undefined,c),/variant filter/);
  const s=read('oas/mist.openapi.json');
  s.components.schemas.device_type_ap.enum.push('gateway');
  assert.throws(()=>guardedPlans(s),/discriminator/);
});
test('guarded rows reject result bindings, global scope, wrong profile and stale revisions',()=>{
  for(const plan of plans){
    const body=JSON.parse(JSON.stringify(plan.fields),(_,v)=>v==='$site'?site:v==='$hostname'?name+'.invalid':v==='$marker'?name:v);
    const row={...body,modified_time:1};
    lab.checkGuardedRow(plan,row,body,site);
    assert.throws(()=>lab.checkGuardedRow(plan,{...row,modified_time:null},body,site));
    assert.throws(()=>lab.checkGuardedRow(plan,row,{...body,type:'gateway'},site));
    if(plan.requiresSite)assert.throws(()=>lab.checkGuardedRow(plan,row,{name,applies:{org_id:org}},site));
    if(plan.guard==='hostnameMatch')assert.throws(()=>lab.checkGuardedRow(plan,{...row,vlan:99},body,site));
  }
});
test('guarded mutations stop on device inventory, NAC rules, network bindings and assignment drift',async()=>{
  for(const plan of plans){
    const body=JSON.parse(JSON.stringify(plan.fields),(_,v)=>v==='$site'?site:v==='$hostname'?name+'.invalid':v==='$marker'?name:v);
    const guard=lab.continuationGuard(org,sites,async()=>[]);
    const rows={listOrgSites:plan.requiresSite?[...sites,{id:site,org_id:org}]:sites};
    const run=()=>guard({org,parent:org,site,plan,body,changed:body,get:async id=>rows[id]??[],phase:'create'});
    await run();
    rows.getOrgInventory=[{}];
    await assert.rejects(run,/inventory/);
    delete rows.getOrgInventory;
    rows[{unusedZone:'listSiteNetworksDerived',hostnameMatch:'listOrgNacRules',unusedAp:'listOrgTemplates',siteOnly:'listSiteWlansDerived'}[plan.guard]]=[{id:randomUUID(),org_id:org,name}];
    await assert.rejects(run,/drift|children|binding/);
  }
});
