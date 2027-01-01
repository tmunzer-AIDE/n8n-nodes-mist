import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {credentialPlans,read} from '../scripts/crud-plan.mjs';
import lab from '../scripts/lab/crud-runner.cjs';

const plans=credentialPlans(),org=randomUUID(),marker='n8n-l25-1234567890abcd';
test('credential groups stay scoped to the exact filter and epoch expiry contracts',()=>{
  assert.deepEqual(plans.map(p=>p.actions.list),['listOrgPsks','listSitePsks']);
  const catalog=read('nodes/Mist/generated/catalog.json');
  for(const plan of plans){
    const field=catalog.operations.find(o=>o.id===plan.actions.list).parameters.find(p=>p.name==='ssid');
    field.schema.type='array';
    assert.throws(()=>credentialPlans(undefined,catalog),/credential batch/);
    field.schema.type='string';
  }
  const spec=read('oas/mist.openapi.json');
  delete spec.components.schemas.psk.properties.expire_time.description;
  assert.throws(()=>credentialPlans(spec),/credential batch/);
  const rules=read('oas/crud-overrides.json');
  rules.psk.fields.notify_expiry=true;
  assert.throws(()=>credentialPlans(undefined,undefined,rules),/credential batch/);
});
test('all local, organization and inherited WLANs must exclude the proposed SSID',async()=>{
  const sites=[{org_id:org,id:randomUUID()}],guard=lab.batchGuard(org,sites);
  for(const source of ['listOrgWlans','listSiteWlans','listSiteWlansDerived']){
    const get=async id=>id==='listOrgSites'?sites:id===source?[{org_id:org,ssid:marker}]:[];
    await assert.rejects(guard({org,plan:plans[0],targets:[],marker,parent:org,get}),/SSID collision/);
  }
});
test('ephemeral keys stay off workflow parameters, return data and errors',async()=>{
  for(const plan of plans){
    const parent=plan.scope==='orgs'?org:randomUUID(),id=randomUUID(),expiry=Math.floor(Date.now()/1000)+1800;
    const origin='https://api.gc1.mist.com',url=origin+plan.path.replace('{'+plan.owner+'}',parent);
    const event={org,parent,marker,expiry,origin,create:plan.actions.create,phase:'create-pending',nextName:marker+'-1'};
    const body={name:event.nextName,ssid:marker,passphrase:randomUUID(),expire_time:expiry,notify_expiry:false,notify_on_create_or_edit:false};
    const transport=lab.credentialTransport();
    let count=0,secret;
    const http=async req=>{
      count++;
      secret=req.body.passphrase;
      return {statusCode:200,body:{...req.body,id,[plan.owner]:parent,old_passphrase:secret,extra:secret},headers:{unsafe:secret}};
    };
    const send=(r,a='create',e=event)=>transport.send(http,r,plan,e,plan.actions[a]);
    for(const patch of [{qs:{upsert:true}},{body:{...body,notify_on_create_or_edit:true}},{body:{...body,email:'unsafe'}},{body:{...body,expire_time:0}},{url:url+'/other'}])
      await assert.rejects(send({url,method:'POST',body,...patch}));
    await assert.rejects(send({url,method:'GET',qs:{limit:1,page:1}},'list'));
    assert.equal(count,0);
    const response=await send({url,method:'POST',body});
    assert.ok(secret!==body.passphrase&&secret.length===48&&!JSON.stringify([event,response,body]).includes(secret));
    await assert.rejects(send({url,method:'POST',body}),/repeated/);
    assert.equal(count,1);
    const first=secret;
    await send({url:url+'/'+id,method:'PUT',body:{...body,name:body.name+'-b'}},'update',{...event,id,nextName:body.name+'-b',phase:'update-pending'});
    assert.ok(first===secret);
    await assert.rejects(transport.send(async()=>{throw Error(secret)}, {url,method:'GET',qs:{limit:1,page:1,ssid:marker}},plan,event,plan.actions.list),e=>!e.message.includes(secret));
    transport.clear();
  }
});
test('nil site evidence is exclusive to organization credentials without a site flag',()=>{
  assert.equal(plans[0].nilSiteEvidence,'scopedExpiry');
  assert.equal(plans[1].nilSiteEvidence,undefined);
  const spec=read('oas/mist.openapi.json');
  spec.components.schemas.psk.properties.for_site={type:'boolean',readOnly:true};
  assert.throws(()=>credentialPlans(spec),/credential batch/);
});

test('wire projection preserves only compatible undocumented scope flags and discards current and old keys',async()=>{
  for(const plan of plans){
    const parent=plan.scope==='orgs'?org:randomUUID(),id=randomUUID(),expiry=Math.floor(Date.now()/1000)+1800;
    const origin='https://api.gc1.mist.com',url=origin+plan.path.replace('{'+plan.owner+'}',parent);
    const event={org,parent,marker,expiry,origin,create:plan.actions.create};
    const site=parent!==org;
    const row={id,org_id:org,site_id:site?parent:'00000000-0000-0000-0000-000000000000',
      for_site:site,name:marker+'-1',ssid:marker,expire_time:expiry,modified_time:1,passphrase:'synthetic',old_passphrase:'old'};
    const transport=lab.credentialTransport();
    const read=()=>transport.send(async()=>({statusCode:200,body:[row],headers:{'x-page-total':'1'}}),
      {method:'GET',url,qs:{ssid:marker,page:1,limit:1}},plan,event,plan.actions.list);
    const result=await read();
    assert.equal(result.body[0].for_site,site);
    assert.ok(!JSON.stringify(result).includes('passphrase'));
    row.for_site=!site;
    await assert.rejects(read(),/unexpected scope/);
    transport.clear();
  }
});
