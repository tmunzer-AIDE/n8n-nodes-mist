import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import audit from '../scripts/lab/rename-audit.cjs';
import {renamePlans,read,systemEventPlans} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=renamePlans(),org=randomUUID(),site=randomUUID(),map=randomUUID();
test('rename plans project only the reviewed writable fixture and reject stale policies',()=>{
  assert.equal(new Set(plans.map(p=>p.actions.update)).size,9);
  assert.deepEqual(plans.flatMap(p=>p.stats?[p.stats.read]:[]),['getSiteAssetStats','getSiteZoneStats']);
  for(const plan of plans){
    const name='n8n-l'+plan.campaign+'-0123456789abcd-1';
    const body=plan.campaign>=28?lab.pilotBody(plan,name,map):JSON.parse(JSON.stringify(plan.fields),(_,v)=>
      v==='$marker'?name:v==='$site'?site:v==='$hostname'?name+'.invalid':v);
    const changed=lab.renameBody(plan,body);
    const expected={...body,name:name+'-b'};
    if(plan.mapInput)delete expected[plan.mapInput];
    assert.deepEqual(changed,expected);
    assert.throws(()=>lab.renameBody(plan,{...body,id:randomUUID()}));
    assert.throws(()=>lab.renameBody(plan,changed));
  }
  const catalog=read('nodes/Mist/generated/catalog.json');
  catalog.operations.find(o=>o.id==='getSiteAssetStats').api.confirm=true;
  assert.equal(renamePlans(undefined,catalog).filter(p=>p.stats).length,1);
  catalog.operations.find(o=>o.id==='updateSiteZone').creationReference={};
  assert.throws(()=>renamePlans(undefined,catalog),/rename contract/);
});
test('statistics require owned identity, scope, marker and independent map or MAC evidence',()=>{
  const t={marker:'owned',body:{map_id:map},id:randomUUID()};
  const row={id:t.id,name:t.marker,map_id:map};
  assert.ok(lab.statMatches(row,t,site,org));
  for(const key of ['id','name','map_id','site_id','org_id'])
    assert.ok(!lab.statMatches({...row,[key]:randomUUID()},t,site,org));
  assert.ok(!lab.statMatches(row,{...t,body:{mac:'020000000001'}},site,org));
});
test('creation authorization alone never permits a rename',async()=>{
  for(const plan of plans){
    const runner=lab.createRunner({plans:[plan],operations:[],approved:[plan.actions.create],org,
      origin:'https://api.gc1.mist.com',ledger:{append:assert.fail},guard:assert.fail,invoke:assert.fail});
    await assert.rejects(runner.continuation(plan.actions.create),/rename not approved/);
  }
});

test('only bounded system searches return counts and never event contents',async()=>{
  const feeds=systemEventPlans();
  assert.equal(feeds.length,2);
  const responses=await lab.probeSystemEvents(feeds,org,site,async(id,p)=>{
    assert.deepEqual(p.apiFilters,{start:'940',end:'1000'});
    assert.equal(p.resultLimit,1);
    assert.equal(p.returnAll,false);
    return [{pages:[{statusCode:200}],data:[{private:'sensitive'}]}];
  },1000);
  assert.equal(responses.length,4);
  assert.ok(!JSON.stringify(responses).includes('sensitive'));
  await assert.rejects(lab.probeSystemEvents(feeds,org,site,async()=>[{pages:[{statusCode:200}],data:[{},{}]}]),/unbounded/);
});

test('mixed campaigns compare like snapshots and still detect a changed WLAN',async()=>{
  const sites=[{id:site,org_id:org}];
  const guard=lab.continuationGuard(org,sites,async()=>[]);
  const wlan={id:randomUUID(),org_id:org,name:'original'};
  const get=async id=>id==='listOrgSites'?sites:id==='listOrgWlans'?[wlan]:[];
  const check=(kind)=>guard({org,parent:org,get,plan:plans.find(p=>p.guard===kind),
    body:{},changed:{},phase:'restored'});
  await check('unusedAp');
  await check('detachedTunnel');
  wlan.name='changed';
  for(const kind of ['unusedAp','detachedTunnel'])await assert.rejects(check(kind),/dependency drift/);
});

test('rename verifies both versions, rejects changed settings and never replays an uncertain PUT',async()=>{
  const plan=plans.find(p=>p.guard==='unusedZone');
  const {operations}=read('nodes/Mist/generated/catalog.json');
  const origin='https://api.gc1.mist.com';
  for(const failure of ['none','drift','timeout']){
    const journal=[],previews=[],calls=[];
    let current,body;
    const invoke=async(id,p,mode,version)=>{
      const op=operations.find(o=>o.id===id);
      if(mode==='preview'){
        if(p.bodyMode==='json')body=JSON.parse(p.body);
        if(id===plan.actions.update)previews.push([version,p.bodyMode]);
        return [{request:{url:origin+op.path.replace('{org_id}',org).replace('{securityzone_id}',current?.id),
          method:op.method,body:op.method==='DELETE'?undefined:body}}];
      }
      if(op.method==='GET'){
        const data=current?[{...current}]:[];
        return p.outputMode==='full'?[{complete:true,pages:[{statusCode:200}],data}]:data;
      }
      calls.push(op.method);
      assert.equal(p['confirm_'+id],true);
      if(op.method==='POST')current={...body,id:randomUUID(),org_id:org,modified_time:1};
      if(op.method==='PUT'){
        current={...current,...body,modified_time:2};
        if(failure==='timeout')throw Error('timeout');
        if(failure==='drift')current.foreign=true;
      }
      if(op.method==='DELETE')current=undefined;
      return [current];
    };
    const runner=lab.createRunner({plans:[plan],org,operations,origin,invoke,guard:async()=>{},
      ledger:{append:r=>journal.push(r)},approved:[plan.actions.create,plan.actions.update]});
    const execute=()=>runner.continuation(plan.actions.create);
    if(failure==='none'){
      await execute();
      assert.deepEqual(calls,['POST','PUT','DELETE']);
      assert.deepEqual(previews,[[1,'json'],[1.1,'json'],[1,'fields'],[1.1,'fields']]);
      assert.equal(audit.auditRenames([journal],[plan],org,origin).deleted,1);
      for(const field of ['id','revision','parent']){
        const bad=structuredClone(journal);
        bad.find(r=>r.phase==='remove-ack')[field]=randomUUID();
        assert.throws(()=>audit.auditRenames([bad],[plan],org,origin));
      }
    }else{
      await assert.rejects(execute);
      assert.deepEqual(calls,['POST','PUT']);
      assert.equal(journal.at(-1).phase,'reconcile');
      assert.throws(()=>audit.auditRenames([journal],[plan],org,origin));
    }
  }
});
