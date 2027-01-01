import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {batchPlans,crudPlans,compileCrud,read} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=crudPlans();
const org=randomUUID(),sites=[{id:randomUUID(),org_id:org}];
test('CRUD discovery is schema driven and fails closed on contract drift',()=>{
  assert.equal(plans.length,10);
  const spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json');
  const plan=plans[0];
  const op=catalog.operations.find(o=>o.id===plan.actions.create);
  op.api.confirm=false;
  assert.throws(()=>compileCrud(spec,catalog,rules),/create/);
  op.api.confirm=true;
  spec.paths[plan.detail].get.responses['200']={content:{'application/json':{schema:{type:'object'}}}};
  assert.throws(()=>compileCrud(spec,catalog,rules),/identity/);
});
test('lab dependency guards reject bindings, unmanaged parents, device claims and assignment ambiguity',async()=>{
  for(const plan of plans){
    const id=randomUUID(),parent=plan.scope==='sites'?randomUUID():org;
    const site=plan.scope==='sites'?parent:plan.guard==='parent'?id:null;
    const data={listOrgSites:site?[...sites,{id:site,org_id:org}]:sites};
    const body=plan.guard==='emptyMap'?{...plan.fields,name:'lab'}:{...plan.fields,name:'lab',values:['lab.invalid'],ibeacon_uuid:randomUUID()};
    const args={plan,id,parent,body,changed:{name:'lab-b'},get:async k=>data[k]??[]};
    const guard=lab.labGuard(org,sites,{assignmentRules:async()=>[]});
    await guard(args);
    if(plan.guard==='unassigned')await assert.rejects(lab.labGuard(org,sites)(args),/rules unverified/);
    if(['unusedProfile','unusedTag'].includes(plan.guard)){
      const action=plan.guard==='unusedTag'?'listOrgWlans':'listOrgServicePolicies';
      data[action]=[{id:randomUUID(),org_id:org,config:{[id]:true}}];
      await assert.rejects(lab.labGuard(org,sites)(args),/new binding/);
      await assert.rejects(guard(args),/dependency drift/);
    }
    if(plan.guard==='emptyMap'){
      data.listSiteZones=[{id:randomUUID(),site_id:site,org_id:org}];
      await assert.rejects(guard(args),/unexpected children/);
      delete data.listSiteZones;
      await assert.rejects(guard({...args,body:{...body,mapstack_id:randomUUID()}}),/map payload/);
    }
    if(site){
      data.listOrgSites.at(-1).sitegroup_ids=[randomUUID()];
      await assert.rejects(guard(args),/site bound/);
    }
    data.getOrgInventory=[{}];
    await assert.rejects(guard(args),/device inventory/);
  }
});
test('recovery journal is exclusive and private',()=>{
  const dir=mkdtempSync(join(tmpdir(),'crud-')),file=join(dir,'journal');
  try{
    const ledger=lab.journal(file);
    ledger.append({phase:'create-pending'});ledger.close();
    assert.equal(statSync(file).mode&0o077,0);
    assert.throws(()=>lab.journal(file),/EEXIST/);
    assert.equal(JSON.parse(readFileSync(file,'utf8')).phase,'create-pending');
  }finally{rmSync(dir,{recursive:true});}
});
test('a journal record cannot redirect inspection and multiple full responses never prove cleanup',async()=>{
  const plan=plans.find(p=>p.guard==='parent');
  const operations=read('nodes/Mist/generated/catalog.json').operations;
  const origin='https://api.gc1.mist.com';
  let calls=0;
  const reader=lab.createRunner({plans,operations,org,origin,approved:[],guard:lab.labGuard(org,sites),
    ledger:{append:()=>assert.fail()},invoke:async(id,p,mode)=>{
      calls++;
      assert.equal(id,plan.actions.list);
      assert.equal(p.returnAll,true);
      assert.equal(mode,'request');
      return Array(2).fill({data:[],complete:true,pages:[{statusCode:200}]});
    }});
  const record={origin,org,parent:org,create:plan.actions.create,baseline:lab.snapshot([])};
  await assert.rejects(reader.inspect({...record,parent:randomUUID()}),/journal scope/);
  await assert.rejects(reader.lifecycle(plan.actions.create),/not approved/);
  assert.equal(calls,0);
  await assert.rejects(reader.inspect(record),/incomplete read/);
  assert.equal(calls,1);
});

import reads from '../scripts/lab/lab-reads.cjs';
test('reviewed GETs discover catalog parameters, bound pages and reject changed contracts',()=>{
  const ops=read('nodes/Mist/generated/catalog.json').operations;
  const all=['usage','topics','site','tag'].flatMap(group=>reads.discover(ops,group));
  assert.equal(new Set(all.map(p=>p.id)).size,9);
  const windowed=all.filter(p=>p.bounded);
  assert.equal(windowed.length,3);
  for(const p of windowed){
    const params=reads.parameters(p,{site_id:org},1,30);
    assert.equal(params.resultLimit??params.queryParameters.limit,1);
    assert.equal((params.apiFilters??params.queryParameters).start,'1');
    assert.throws(()=>reads.parameters(p,{site_id:org},1,302));
  }
  const action=ops.find(o=>o.id===all[0].id);
  action.id='renamed';
  assert.equal(reads.discover(ops,'usage')[0].id,'renamed');
  action.api.confirm=true;
  assert.throws(()=>reads.discover(ops,'usage'));
});
test('lab summaries keep incompleteness and unexpected records visible without disclosing rows',()=>{
  const full={data:[{private:'sensitive'}],complete:false,pages:[{statusCode:200}]};
  const plan={shape:'array'};
  assert.deepEqual(reads.summarize('tag',plan,full),{count:1,complete:false,empty:false,unexpected:true});
  assert.equal(reads.summarize('site',plan,{...full,data:[]}).empty,true);
  assert.throws(()=>reads.summarize('usage',{shape:'object'},full));
});
test('site reads stop on client buckets and tag observations never return client rows',async()=>{
  const operations=read('nodes/Mist/generated/catalog.json').operations;
  const calls=[],reports=[];
  const opts={operations,ids:{site_id:org,org_id:org,wxtag_id:randomUUID()},
    invoke:async(id,params,mode)=>{
      calls.push(id);
      assert.equal(mode,'request');
      return [{pages:[{statusCode:200}],data:[{private:'sensitive'}],complete:true}];
    },report:(id,result)=>reports.push(result)};
  assert.equal(await reads.observe({...opts,group:'site'}),false);
  assert.deepEqual(calls,['countSiteWiredClients']);
  assert.equal(await reads.observe({...opts,group:'tag'}),false);
  assert.equal(reports[1].unexpected,true);
  assert.ok(!JSON.stringify(reports).includes('sensitive'));
});
test('a sole matching WxLAN rule is inactive only with explicit empty clients and no flows',()=>{
  const rule={order:0,action:'allow'};
  const row={...rule,client_mac:[],usage:{}};
  const check=(patch={})=>reads.summarize('site',{shape:'array',ruleUsage:true},
    {pages:[{statusCode:200}],data:[{...row,...patch}],complete:true},[],[rule]).unexpected;
  assert.equal(check(),false);
  for(const patch of [{order:2},{client_mac:undefined},{client_mac:['private']},{usage:{x:{num_flows:1}}},{usage:null}])
    assert.equal(check(patch),true);
});
test('a default WxLAN rule without stats is not evidence of zero usage',()=>{
  const rule={order:0,action:'allow'};
  const result=reads.summarize('site',{shape:'array',ruleUsage:true},
    {pages:[{statusCode:200}],data:[rule],complete:true},[],[rule]);
  assert.ok(result.singleRule&&result.missingCounters&&result.unexpected);
  assert.ok(!result.noClients&&!result.noFlows);
});

test('empty batch plans require safe shared schemas and name-only creation',()=>{
  const catalog=read('nodes/Mist/generated/catalog.json');
  const spec=read('oas/mist.openapi.json');
  const groups=batchPlans(spec,catalog);
  assert.deepEqual(groups.map(p=>p.actions.list).sort(),['listOrgMxEdgeClusters','listOrgSecPolicies','listOrgWxTunnels','listSiteWxTunnels']);
  for(const p of groups){
    assert.deepEqual(p.fields,{name:'$marker'});
    const op=catalog.operations.find(o=>o.id===p.actions.remove);
    op.api.confirm=false;
    assert.throws(()=>batchPlans(spec,catalog),/remove/);
    op.api.confirm=true;
    const def=spec.components.schemas[p.schema],original=def.required;
    def.required=['name',p.inactive[0]];
    assert.throws(()=>batchPlans(spec,catalog),/required|batch/);
    def.required=original;
  }
  spec.components.schemas.wxlan_tunnel.properties.for_mgmt.default=true;
  assert.throws(()=>batchPlans(spec,catalog),/batch/);
});

test('batch dependencies reject inventory, bindings and bound sites before writes',async()=>{
  for(const plan of batchPlans()){
    const id=randomUUID(),parent=plan.scope==='sites'?randomUUID():org;
    const data={listOrgSites:[...sites,...(parent!==org?[{id:parent,org_id:org}]:[])]};
    const args={plan,parent,org,marker:'temporary',targets:[{id}],get:async k=>data[k]??[]};
    const guard=lab.batchGuard(org,sites);
    await guard(args);
    data.getOrgInventory=[{}];
    await assert.rejects(guard(args),/inventory/);
    delete data.getOrgInventory;
    if(plan.isolation==='edge'){
      data.listOrgMxEdges=[{}];
      await assert.rejects(guard(args),/edge inventory/);
      delete data.listOrgMxEdges;
    }
    const source={edge:'listOrgMxTunnels',audit:'listOrgSiteTemplates',tunnel:'listOrgWlans'}[plan.isolation];
    data[source]=[{org_id:org,ref:id}];
    await assert.rejects(guard(args),/binding/);
    delete data[source];
    if(parent!==org){
      data.listOrgSites.at(-1).networktemplate_id=randomUUID();
      await assert.rejects(guard(args),/bound parent/);
    }
  }
});

test('batch plans cannot use single-object authorization or adopt existing objects',async()=>{
  const groups=batchPlans(),plan=groups[0],create=plan.actions.create;
  const calls=[];
  const labRun=lab.createRunner({plans:groups,operations:read('nodes/Mist/generated/catalog.json').operations,org,
    origin:'https://api.gc1.mist.com',approved:[create],ledger:{append:()=>{}},guard:async()=>{},
    invoke:async id=>{calls.push(id);return [{complete:true,data:[{name:'existing'}]}]}});
  await assert.rejects(labRun.lifecycle(create),/not approved/);
  await assert.rejects(labRun.batch(create),/batch paging/);
  assert.ok(calls.length&&calls.every(id=>id===plan.actions.list));
});

test('nil site placeholders need reviewed organization scope, explicit false flag and matching owner',async()=>{
  const plan=batchPlans().find(p=>p.zeroSiteWhenOrg);
  assert.equal(plan.actions.list,'listOrgWxTunnels');
  const spec=read('oas/mist.openapi.json');
  delete spec.components.schemas[plan.schema].properties.for_site.readOnly;
  assert.throws(()=>batchPlans(spec),/batch/);
  const catalog=read('nodes/Mist/generated/catalog.json');
  for(const patch of [{for_site:null},{for_site:true},{site_id:randomUUID()},{org_id:randomUUID()},{for_mgmt:true},{peers:['test.invalid']},{sessions:[{}]},{secret:'synthetic'}]){
    const phases=[],sent=[];
    const invoke=async(id,p,mode)=>{
      if(id===plan.actions.list)return [{data:[],complete:true,pages:[{statusCode:200,headers:{'x-page-page':1,'x-page-total':0,'x-page-limit':100}}]}];
      assert.equal(id,plan.actions.create);
      const op=catalog.operations.find(o=>o.id===id);
      const name=p.body?JSON.parse(p.body).name:p[op.bodyEditor.collection]?.name??p[op.bodyEditor.fields.find(f=>f.name==='name').parameter];
      if(mode==='preview')return [{request:{url:'https://api.gc1.mist.com'+plan.path.replace('{org_id}',org),method:'POST',body:{name},query:{}}}];
      sent.push(id);
      return [{id:randomUUID(),org_id:org,site_id:'00000000-0000-0000-0000-000000000000',name,for_site:false,...patch}];
    };
    const runner=lab.createRunner({plans:[plan],operations:catalog.operations,org,origin:'https://api.gc1.mist.com',
      approved:[plan.actions.create],invoke,ledger:{append:r=>phases.push(r.phase)},guard:async()=>{}});
    await assert.rejects(runner.batch(plan.actions.create),/acknowledgement/);
    assert.deepEqual(sent,[plan.actions.create]);
    assert.deepEqual(phases,['baseline','create-pending','identity-received','halted','reconciled-empty']);
  }
});
