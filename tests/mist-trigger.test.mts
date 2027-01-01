import test from 'node:test';
import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { MistTrigger } from '../nodes/MistTrigger/MistTrigger.node.ts';
import { MistWebhookApi } from '../credentials/MistWebhookApi.credentials.ts';
import catalog from '../generated/webhook-coverage.json' with {type:'json'};
import fixtures from '../generated/webhook-fixtures.json' with {type:'json'};

const node = new MistTrigger();
const alarms = fixtures.find(f => f.topic === 'alarms')!;
const { org_id: orgId, site_id: siteId } = alarms.events[0];
const secret = 'synthetic secret for one site';
const binding = { secret, scope:'site', siteId, orgId };
const headers = { 'content-type':'application/json' };

async function receive(payload:unknown, options:any={}) {
  const rawBody = options.raw ?? Buffer.from(JSON.stringify(payload));
  const key = await webcrypto.subtle.importKey('raw',Buffer.from(options.signWith ?? secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const digest = Buffer.from(await webcrypto.subtle.sign('HMAC',key,rawBody)).toString('hex');
  const request = { method:'POST',rawBody,headers:{ ...headers,'x-mist-signature-v2':digest,...options.headers }, ...options.req };
  const params = {topics:['alarms'],...options.params};
  let status = 200;
  const result = await node.webhook.call({
    getWorkflow:()=>({id:options.workflow??'synthetic-workflow'}),
    getNode:()=>({id:'node',webhookId:options.receiver??'first'}),
    getMode:()=>options.mode??'webhook',
    getRequestObject:()=>request,
    getResponseObject:()=>({status(code:number){ status=code;return {end(){}}; }}),
    getCredentials:async(name:string)=>{
      assert.equal(name,params.registration==='managed'?'mistManagedWebhookApi':'mistWebhookApi');
      return {...binding,...options.credential};
    },
    getNodeParameter:(name:string, fallback:unknown)=>params[name] ?? fallback,
  } as any);
  if (status!==200) assert.deepEqual(result,{noWebhookResponse:true});
  return {status,items:result.workflowData?.[0].map(item=>item.json)};
}

test('Mist Trigger uses a dedicated storage-only credential and defaults to manual registration',()=>{
  assert.equal(node.description.credentials?.[0].name,new MistWebhookApi().name);
  assert.equal(node.description.properties.find(p=>p.name==='registration')?.default,'manual');
  assert.deepEqual(node.description.properties.find(p=>p.name==='topics')?.options?.map(o=>o.value),catalog.topics.filter(t=>!t.diagnostic).map(t=>t.topic));
});
test('signature requires exact bytes, strict v2 hex and uncompressed UTF-8 JSON',async()=>{
  for (const options of [
    {signWith:'other'}, {req:{headers:{...headers,'x-mist-signature':'legacy'}}},
    ...['', 'a'.repeat(65), 'z'.repeat(64), 'aa, bb'].map(value=>({headers:{'x-mist-signature-v2':value}}))
  ]) assert.equal((await receive(alarms,options)).status,401);
  assert.equal((await receive(alarms,{req:{rawBody:undefined,body:alarms}})).status,400);
  for(const raw of [Buffer.from('{'),Buffer.from([255]),Buffer.from('null')]) assert.equal((await receive(null,{raw})).status,400);
  for(const h of [{'content-type':'text/plain'},{'content-encoding':'gzip'}]) assert.equal((await receive(alarms,{headers:h})).status,415);
});
test('validate all scope fields atomically while preserving original events, missing IDs and duplicates',async()=>{
  const event={timestamp:0, future:{value:false}};
  const delivery={topic:'alarms',events:[event,event]};
  assert.deepEqual((await receive(delivery)).items,[{topic:'alarms',event},{topic:'alarms',event}]);
  for(const mismatch of [{org_id:siteId},{site_id:orgId},{org_id:null},{site_id:0}]) {
    assert.equal((await receive({...delivery,...mismatch})).status,403);
    assert.equal((await receive({...delivery,events:[event,mismatch]})).status,403);
  }
  for(const credential of [{orgId:''},{scope:'unknown'},{siteId:''},{secret:' '}]) {
    assert.equal((await receive(delivery,{credential})).status,503);
  }
  assert.equal((await receive({...delivery,events:[null]})).status,400);
  assert.equal((await receive(delivery,{params:{topics:[]}})).status,403);
  assert.equal((await receive({...delivery,topic:'unknown'},{params:{topics:['unknown']}})).status,403);
  const ping = {topic:'ping',events:[event]};
  assert.deepEqual(await receive(ping),{status:200,items:undefined});
  assert.equal((await receive({...ping,site_id:orgId})).status,403);
  assert.deepEqual((await receive(ping,{params:{emitPing:true,output:'envelope'}})).items,[ping]);
});

test('every generated wire topic is gated independently and preserves both output shapes',async()=>{
  for (const delivery of fixtures) {
    const {topic,events} = delivery;
    const diagnostic = catalog.topics.find(t=>t.topic===topic)!.diagnostic;
    const params = {topics:diagnostic ? [] : [topic],emitPing:true};
    assert.deepEqual((await receive(delivery,{params})).items,events.map(event=>({topic,event})));
    assert.deepEqual((await receive(delivery,{params:{...params,output:'envelope'}})).items,[delivery]);
    assert.equal((await receive(delivery,{params,signWith:'wrong'})).status,401);
    if (!diagnostic) {
      const wrong = topic==='alarms' ? 'device-events' : 'alarms';
      assert.equal((await receive(delivery,{params:{topics:[wrong]}})).status,403);
    }
  }
});

test('only OAS-nullable event IDs outside the bound scope may be null',async()=>{
  const payload={topic:'audits',events:[{org_id:orgId,site_id:null}]};
  const org={credential:{scope:'org'},params:{topics:['audits','alarms']}};
  assert.deepEqual((await receive(payload,org)).items,[{topic:'audits',event:payload.events[0]}]);
  assert.equal((await receive(payload,{params:org.params})).status,403);
  for(const invalid of [{...payload,site_id:null},{...payload,topic:'alarms'},
      {...payload,events:[...payload.events,{site_id:'invalid'}]},{...payload,events:[{org_id:null}]}]){
    assert.equal((await receive(invalid,org)).status,403);
  }
  assert.deepEqual(catalog.topics.filter(t=>t.exampleWarnings.length).map(t=>[t.topic,t.exampleWarnings]),[['rssizone',['site_id']]]);
});

test('manual and managed modes select exactly one credential and only the signing key authenticates deliveries',async()=>{
  for(const [registration,credential] of [['manual','mistWebhookApi'],['managed','mistManagedWebhookApi']]){
    const visible=node.description.credentials?.filter(c=>c.displayOptions?.show?.registration?.includes(registration));
    assert.deepEqual(visible?.map(c=>c.name),[credential]);
  }
  const params={registration:'managed'};
  const token='synthetic-api-token';
  assert.equal((await receive(alarms,{params,credential:{token}})).status,200);
  assert.equal((await receive(alarms,{params,credential:{token},signWith:token})).status,401);
  assert.equal((await receive(alarms,{params,credential:{token:secret}})).status,503);
  assert.equal((await receive(alarms,{params:{registration:'unknown'}})).status,503);
});

test('opt-in suppression follows validation and is scoped, byte-exact and time limited',async t=>{
  t.mock.timers.enable({apis:['Date'],now:100});
  const options={params:{deliveryOptions:{deduplicate:true}}};
  assert.equal((await receive(alarms,{...options,signWith:'wrong'})).status,401);
  assert.ok((await receive(alarms,options)).items);
  const duplicate=await receive(alarms,options);
  assert.equal(duplicate.status,200);
  assert.equal(duplicate.items,undefined);
  assert.equal((await receive(alarms,{...options,signWith:'wrong'})).status,401);
  assert.ok((await receive(alarms,{...options,mode:'manual'})).items);
  assert.ok((await receive(alarms,{...options,receiver:'second'})).items);
  assert.ok((await receive(alarms,{...options,workflow:'another'})).items);
  assert.ok((await receive(alarms,{...options,raw:Buffer.from(JSON.stringify(alarms,null,2))})).items);
  assert.ok((await receive(alarms)).items);
  t.mock.timers.tick(300001);
  assert.ok((await receive(alarms,options)).items);
});
