import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {pilotPlans,read,continuationPlans,guardedPlans} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=pilotPlans();
const marker='n8n-l28-abcdef12345678-1';
const map=randomUUID();
test('pilot discovery is separate from previous campaigns and rejects OAS drift',()=>{
  assert.equal(plans.length,5);
  assert.equal(continuationPlans().length,10);
  assert.equal(guardedPlans().length,4);
  const s=read('oas/mist.openapi.json');
  s.components.schemas.zone.properties.map_id.readOnly=false;
  assert.throws(()=>pilotPlans(s),/geometry/);
  s.components.schemas.zone.properties.map_id.readOnly=true;
  s.components.schemas.mxtunnel.properties.name.type=['integer','null'];
  assert.throws(()=>pilotPlans(s),/identity/);
});
test('pilot fixtures have unique identities, bounded coordinates and exact fields',()=>{
  for(const plan of plans){
    const rows=[1,2,3].map(i=>lab.pilotBody(plan,marker.slice(0,-1)+i,map));
    for(const body of rows){
      lab.checkPilotBody(plan,body,body.name,map);
      assert.throws(()=>lab.checkPilotBody(plan,{...body,enabled:true},body.name,map));
    }
    if(plan.guard==='syntheticAsset')assert.equal(new Set(rows.map(r=>r.mac)).size,3);
    if(plan.guard==='syntheticBeacon')assert.equal(new Set(rows.map(r=>r.ibeacon_uuid)).size,3);
    if(plan.guard==='polygon'){
      assert.ok(rows.every(r=>!('map_id' in r)&&r.vertices.length===4));
      assert.ok(rows[0].vertices[1].x<rows[1].vertices[0].x);
    }
  }
  lab.checkDetached({vlan_ids:[],ipsec:{enabled:false}});
  for(const binding of [{cluster_ids:[map]},{mxcluster_ids:[map]},{ipsec:{enabled:true}},{vlan_ids:[1]},{anchor_mxtunnel_ids:[map]}])
    assert.throws(()=>lab.checkDetached(binding));
});
test('pilot guards reject BLE activity, license usage and inherited tunnel references',async()=>{
  const org=randomUUID(),sites=[{id:randomUUID(),org_id:org}];
  for(const plan of plans.filter(p=>p.scope==='orgs')){
    const guard=lab.continuationGuard(org,sites,async()=>[]);
    const rows={listOrgSites:sites,getOrgLicensesSummary:[{summary:{},entitled:{}}]};
    const body=lab.pilotBody(plan,marker,map);
    const run=()=>guard({get:async id=>rows[id]??[],plan,body,changed:body,parent:org,phase:'create'});
    await run();
    if(plan.guard==='syntheticAsset'){
      rows.searchOrgAssets=[{}];await assert.rejects(run,/observations/);
      rows.searchOrgAssets=[];rows.getOrgLicensesSummary[0].summary={example:1};
      await assert.rejects(run,/license/);
    }else{
      rows.listSiteWlansDerived=[{org_id:org,id:randomUUID(),mxtunnel_ids:[map]}];
      await assert.rejects(run,/drift|tunnel/);
    }
  }
});

import {continuationCoverage} from '../scripts/continuation-coverage.mjs';
test('pilot report counts only demonstrated continuation and requires matched deletions',()=>{
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','oas/crud-overrides.json','generated/guarded-coverage.json'].map(read);
  const evidence={parents:3,maps:2,journals:5,records:Object.fromEntries(plans.map(p=>[p.actions.list,{created:3,deleted:3,paged:1,interrupted:0}]))};
  const generate=()=>JSON.parse(continuationCoverage(...args,evidence,28)['generated/pilot-coverage.json']);
  assert.equal(generate().counts.multiPage,37);
  Object.assign(evidence.records.listSiteZones,{created:1,deleted:1,paged:0,unmapped:1});
  assert.equal(generate().counts.multiPage,36);
  Object.assign(evidence.records.listOrgMxTunnels,{created:0,deleted:0,paged:0,rejected:400});
  assert.equal(generate().counts.multiPage,35);
  evidence.records.listSiteZones.deleted--;
  assert.throws(generate,/evidence/);
});
test('statistics admit only exact owned asset configuration with the reviewed manufacturer label',()=>{
  const plan=plans.find(p=>p.observation);
  const config={id:randomUUID(),tag_id:randomUUID(),name:marker,mac:'020000000001',modified_time:1};
  const owned=[{id:config.id,config}];
  const row={...config,manufacture:'test'};
  lab.checkConfigurationStats(plan,owned,[row]);
  for(const rows of [[row,row],[{...row,rssi:0}],[{...row,tag_id:randomUUID()}],[{...row,id:randomUUID()}]])
    assert.throws(()=>lab.checkConfigurationStats(plan,owned,rows));
});
test('generated tag evidence is opaque and must remain stable',()=>{
  const {observation}=plans.find(p=>p.observation);
  const opaque='a'.repeat(32)+'-0-1';
  lab.checkGeneratedId(observation,opaque,opaque);
  assert.throws(()=>lab.checkGeneratedId(observation,opaque,randomUUID()));
  assert.throws(()=>lab.checkGeneratedId(observation,'x'.repeat(36)));
  assert.throws(()=>lab.checkGeneratedId(observation,opaque.slice(1)));
});

import {crudPlans} from '../scripts/crud-plan.mjs';
import audit from '../scripts/lab/continuation-audit.cjs';

test('a rejected polygon counts only with a verified site, map and clean rollback',async()=>{
  const zone=plans.find(p=>p.guard==='polygon');
  const parent=crudPlans().find(p=>p.guard==='parent');
  const blank=crudPlans().find(p=>p.guard==='emptyMap');
  const org=randomUUID(),site=randomUUID(),origin='https://api.gc1.mist.com';
  const sites=Array.from({length:6},()=>({id:randomUUID(),org_id:org}));
  const lifecycle=(plan,id,owner,baseline)=>['create-pending','create-ack','update-pending','update-ack','verified','delete-pending','delete-ack','restored'].map(phase=>({
    org,origin,create:plan.actions.create,parent:owner,baseline:lab.snapshot(baseline),id,marker:'temporary',revision:1,phase,
  }));
  const siteEvents=lifecycle(parent,site,org,sites);
  const mapEvents=lifecycle(blank,map,site,[]);
  const group=marker.slice(0,-2);
  const events=['baseline','create-pending','rejected','restored'].map(phase=>({
    org,origin,create:zone.actions.create,parent:site,baseline:lab.snapshot([]),marker,phase,group,status:400,
  }));
  const rows=[...siteEvents.slice(0,5),...mapEvents.slice(0,5),...events,...mapEvents.slice(5),...siteEvents.slice(5)];
  const verify=files=>audit.verify({org,origin,plans:[parent,blank,zone],files,snapshot:lab.snapshot,read:async id=>id==='listOrgSites'?sites:[]});
  const result=await verify([rows]);
  assert.equal(result.maps,1);
  assert.equal(result.records.listSiteZones.rejected,400);
  assert.equal(result.records.listSiteZones.paged,0);
  await assert.rejects(verify([rows.filter(x=>x!==mapEvents[7])]),/map/);
  await assert.rejects(verify([rows.filter(x=>x!==events[3])]),/restored/);
  events[2].status=500;
  await assert.rejects(verify([rows]),/rejection/);
});
test('a resumed asset deletion still needs every reverse acknowledgement and exact revision',async()=>{
  const plan=plans.find(p=>p.actions.list==='listOrgAssets');
  const parent=crudPlans().find(p=>p.guard==='parent');
  const org=randomUUID(),origin='https://api.gc1.mist.com';
  const sites=Array.from({length:6},()=>({id:randomUUID(),org_id:org}));
  const site=randomUUID(),group=marker.slice(0,-2);
  const lifecycle=['create-pending','create-ack','update-pending','update-ack','verified','delete-pending','delete-ack','restored'].map(phase=>({
    org,origin,create:parent.actions.create,parent:org,baseline:lab.snapshot(sites),id:site,marker:'temporary',revision:1,phase,
  }));
  const rows=lifecycle.slice(0,5);
  const note=(phase,extra={})=>rows.push({org,origin,group,create:plan.actions.create,parent:org,baseline:lab.snapshot([]),phase,...extra});
  note('baseline');
  const targets=[1,2,3].map(i=>({id:randomUUID(),marker:group+'-'+i,revision:1}));
  for(const t of targets){note('create-pending',{marker:t.marker});note('create-ack',t);}
  for(const version of [1,1.1])note('pagination-'+version,{count:3});
  for(const t of targets.reverse()){
    note('remove-pending',t);note('remove-ack',t);
    if(t===targets[0])note('reconcile');
  }
  note('restored');rows.push(...lifecycle.slice(5));
  const verify=files=>audit.verify({org,origin,plans:[parent,plan],files,snapshot:lab.snapshot,read:async id=>id==='listOrgSites'?sites:[]});
  assert.equal((await verify([rows])).records.listOrgAssets.deleted,3);
  rows.find(x=>x.phase==='remove-ack').revision++;
  await assert.rejects(verify([rows]),/deletion/);
});
