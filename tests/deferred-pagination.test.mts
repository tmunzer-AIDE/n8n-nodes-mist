import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deferredPagination} from '../scripts/deferred-pagination.mjs';
import guard from '../scripts/lab/empty-inventory.cjs';

const read=file=>JSON.parse(readFileSync(file,'utf8'));
const report=read('generated/deferred-pagination.json').operations;
const plan=report.find(r=>r.review==='emptyInventory').inventory;
const org='11111111-1111-4111-8111-111111111111',site='22222222-2222-4222-8222-222222222222';
function result(data,size){
  return {complete:true,data,pages:[{statusCode:200,headers:{
    'x-page-total':String(data.length),'x-page-limit':String(size),'x-page-page':'1'}}]};
}
test('deferred review separates sensitivity, prerequisites and inventory evidence',()=>{
  assert.equal(report.length,20);
  for(const [key,n] of Object.entries({emptyInventory:1,prerequisite:6,manual:11,webhook:2}))
    assert.equal(report.filter(o=>o.review===key).length,n);
  assert.deepEqual(plan,{sites:'listOrgSites',parent:'listOrgMxEdges',child:'listSiteMxEdges',row:'mxedge',filters:{for_site:'any'}});
  assert.equal(report.find(r=>r.shape==='array').id,'getSiteSiteRfdiagRecording');
});
test('parent discovery rejects schema, reference, selector or owner drift',()=>{
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','generated/header-pagination-lab.json',
    'generated/header-pagination.json','generated/live-plan.json'].map(read);
  const rules=read('oas/live-overrides.json').deferredPagination;
  const [spec,catalog]=args;
  const parent=catalog.operations.find(o=>o.id===plan.parent);
  const child=catalog.operations.find(o=>o.id===plan.child);
  const route=spec.paths[child.path].get;
  const filter=parent.parameters.find(p=>p.name==='for_site').schema;
  const objects=[[route,'description','unrelated'],[filter,'default','false'],[parent.api,'confirm',true],
    [spec.components.schemas.org_id,'readOnly',false],[spec.components.schemas.mxedge,'writeOnly',true]];
  for(const [target,key,value] of objects){
    const original=target[key];target[key]=value;
    assert.throws(()=>deferredPagination(...args,rules),/Incompatible/);
    target[key]=original;
  }
  assert.throws(()=>deferredPagination(...args,{...rules,unused:{}}),/Incompatible/);
});
test('every child read requires fresh ownership and an unfiltered empty scope',async()=>{
  const calls=[];
  for(const all of [true,false]){
    const verified=await guard.checkInventory(plan,org,site,async(id,p)=>{
      calls.push(id);
      if(id===plan.sites)return result([{org_id:org,id:site}],100);
      if(id===plan.parent)assert.deepEqual(p,{org,limit:1,filters:{for_site:'any'}});
      else assert.deepEqual(p,{site,limit:all?100:1,returnAll:all});
      return result([],p.limit);
    },all);
    assert.deepEqual(verified,{complete:true,rows:0});
  }
  assert.deepEqual(calls,[plan.sites,plan.parent,plan.child,plan.sites,plan.parent,plan.child]);
});
test('nonempty, absent, malformed or conflicting evidence stops before child transport',async()=>{
  for(const [owner,parent] of [
    [result([{id:site,org_id:site}],100)], [result([{id:org,org_id:org}],100)],
    [result([{id:site,org_id:org},{id:site,org_id:org}],100)],
    [null,result([{secret:'private'}],1)], [null,{...result([],1),complete:false}],
    [null,{...result([],1),data:null}], [null,{...result([],1),pages:[]}],
    [null,result([],2)], [null,{...result([],1),pages:result([{}],1).pages}],
  ]){
    let dispatched=false;
    await assert.rejects(guard.checkInventory(plan,org,site,async id=>{
      if(id===plan.sites)return owner??result([{id:site,org_id:org}],100);
      if(id===plan.parent)return parent;
      dispatched=true;
    }),/evidence failed/);
    assert.equal(dispatched,false);
  }
});
