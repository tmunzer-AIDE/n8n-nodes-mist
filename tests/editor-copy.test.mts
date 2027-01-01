import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { checkHints, dropdownLabels } from '../scripts/editor-copy.mjs';
import { MistTrigger } from '../nodes/MistTrigger/MistTrigger.node.ts';
import { MistWebSocketTrigger } from '../nodes/MistWebSocketTrigger/MistWebSocketTrigger.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};
import fields from '../nodes/Mist/generated/properties.json' with {type:'json'};
const {NodeHelpers}=createRequire(import.meta.url)('n8n-workflow');

test('concise names preserve every scoped action, ID and documented route',()=>{
  const all:any[]=fields.filter(p=>p.name==='operation').flatMap((p:any)=>p.options);
  const byId=new Map(all.map(o=>[o.value,o]));
  assert.equal(byId.size,catalog.operations.length);
  assert.equal(all.length,byId.size);
  let changed=0;
  for(const op of catalog.operations){
    const option=byId.get(op.id);
    assert.ok(option.action.endsWith(': '+op.name));
    assert.ok(option.description.startsWith(op.method+' '+(op.requestPath??op.path)));
    if(option.name!==op.name)changed++;
  }
  assert.equal(changed,324);
  assert.equal(byId.get('createOrgSite').name,'Create');
  assert.equal(byId.get('uninviteMspAdmin').name,'Cancel Invitation');
  assert.equal(byId.get('revokeOrgAdmin').name,'Revoke Access');
  assert.equal(byId.get('manageMspOrgs').name,'Assign or Unassign');
});

test('labels only remove a whole matching target and reject ambiguous or stale rules',()=>{
  const org={id:'a',resource:'orgs:policies',name:'Get Org Policy'};
  const extra={...org,id:'b',name:'Get Org Policy History'};
  const names=dropdownLabels([org,extra]);
  assert.equal(names.get('a'),'Get');
  assert.equal(names.get('b'),extra.name);
  assert.throws(()=>dropdownLabels([org,{...org,id:'b',name:'Get'}]),/Duplicate/);
  const rule={verb:'Get',resource:'policies',label:'Read'};
  assert.throws(()=>dropdownLabels([org],[rule,rule]),/Ambiguous/);
  assert.throws(()=>dropdownLabels([extra],[rule],true),/Unused/);
});

test('all generated hints fit and every guarded action retains an adjacent visible method, path and safety warning',()=>{
  checkHints(fields);
  assert.throws(()=>checkHints([{options:[{values:[{hint:'x'.repeat(121)}]}]}]),/Long hint/);
  const positions=new Map(fields.map((f,i)=>[f.name,i]));
  for(const op of catalog.operations.filter(o=>o.api.confirm&&!o.api.previewOnly)){
    const index=positions.get('confirm_'+op.id)!;
    const field=fields[index],route=fields[index-1];
    assert.equal(route.name,'confirmationRoute',op.id);
    assert.equal(route.displayName,op.method+' '+(op.requestPath??op.path));
    assert.deepEqual(route.displayOptions,field.displayOptions);
    assert.deepEqual(field.displayOptions?.show.executionMode,['request']);
    assert.equal(field.default,false);
    assert.match(field.hint!,/Recheck the target after any input change. Disable Retry On Fail/);
    assert.match(field.hint!,op.api.effect==='registration'?/credentials/:op.api.effect==='integrationTest'?/external connection/:/change Mist data/);
  }
});

test('n8n normalizes stream collections with explicit zero and false and mode-dependent fields',()=>{
  const d=new MistWebSocketTrigger().description;
  assert.equal(d.properties.find(p=>p.name==='stream')?.required,true);
  const input={stream:'site-devices-stats',testMode:'sample',delivery:'size',sampleOptions:{deviceType:'switch',sampleCount:3,simulateRecovery:true},
    advancedOptions:{rate:0,concurrency:0,verbose:false},batchOptions:{size:2,ms:250}};
  const normalize=(data:any)=>NodeHelpers.getNodeParameters(d.properties,data,true,false,{typeVersion:1},d);
  const saved=normalize(input);
  for(const key of ['sampleOptions','batchOptions','advancedOptions'] as const)assert.deepEqual(saved[key],input[key]);
  const live=normalize({...input,testMode:'live',delivery:'individual'});
  assert.equal(live.sampleOptions,undefined);
  assert.equal(live.batchOptions,undefined);
  const timed=normalize({...input,delivery:'time',stream:'site-clients-stats'});
  assert.deepEqual(timed.batchOptions,{ms:250});
  assert.equal(timed.sampleOptions.deviceType,undefined);
});
test('manual webhook topics stay optional while managed topics require selection',()=>{
  const d=new MistTrigger().description;
  for(const registration of ['manual','managed']){
    const topics=d.properties.filter(p=>p.name==='topics'&&NodeHelpers.displayParameter({registration},p,{typeVersion:1},d));
    assert.equal(topics.length,1);
    assert.equal(!!topics[0].required,registration==='managed');
  }
});
