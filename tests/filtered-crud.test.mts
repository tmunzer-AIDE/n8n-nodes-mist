import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {filteredPlans,read} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';
import filtered from '../scripts/lab/filtered-lifecycle.cjs';

const [plan]=filteredPlans(),catalog=read('nodes/Mist/generated/catalog.json');
test('filtered CRUD discovery rejects drift in search identity, ownership and bulk substitution',()=>{
  const spec=read('oas/mist.openapi.json'),rules=read('oas/crud-overrides.json');
  assert.equal(plan.actions.remove,'deleteOrgUserMac');
  for(const change of [
    s=>s.components.schemas.user_macs.items={$ref:'#/components/schemas/site'},
    s=>s.components.schemas.user_mac.properties.id={type:'string'},
    s=>delete s.paths[plan.detail].delete,
    s=>s.components.schemas.user_mac.properties.labels.writeOnly=true
  ]){
    const changed=structuredClone(spec);change(changed);
    assert.throws(()=>filteredPlans(changed,catalog,rules),/Incompatible/);
  }
  const targets=filtered.candidates(plan.prefix);
  assert.equal(new Set(targets.map(t=>t.mac)).size,3);
  assert.ok(targets.every(t=>/^00005e0053[a-f0-9]{2}$/.test(t.mac)&&t.labels[0]===targets[0].labels[0]));
});
test('collision, failed inventory, unavailable acknowledgement and missing approval never lead to blind mutations',async()=>{
  for(const fault of ['collision','guard','ack','approval']){
    const org=randomUUID(),origin='https://api.eu.mist.com';
    const calls=[],notes=[];
    const invoke=async(id,p,mode)=>{
      if(id===plan.actions.search)return [{data:fault==='collision'?[{}]:[],complete:true,pages:[{statusCode:200}]}];
      if(mode==='preview'){
        const op=catalog.operations.find(o=>o.id===id);
        const body=p.body?JSON.parse(p.body):{...p[op.bodyEditor.collection],mac:p[op.bodyEditor.fields.find(f=>f.name==='mac').parameter]};
        return [{sentToMist:false,request:{method:'POST',url:origin+plan.path.replace('{org_id}',org),body,query:{}}}];
      }
      calls.push(id);throw Error('uncertain');
    };
    await assert.rejects(filtered.lifecycle({plan,org,origin,approved:fault==='approval'?null:plan.actions.create,
      operations:catalog.operations,invoke,fields:lab.fields,ledger:{append:r=>notes.push(r.phase)},
      guard:async()=>{if(fault==='guard')throw Error('devices present')}}));
    assert.deepEqual(calls,fault==='ack'?[plan.actions.create]:[]);
    if(fault==='ack')assert.ok(notes.includes('create-pending')&&!notes.includes('create-ack'));
  }
});
