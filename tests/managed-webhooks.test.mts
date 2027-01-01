import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { registrationHooks as hooks } from '../lib/webhook-registration.ts';
import { compileRegistration } from '../scripts/webhook-registration.mjs';
import { readFileSync } from 'node:fs';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));

function setup(scope='site'){
  const orgId=randomUUID(),siteId=randomUUID(),webhookId=randomUUID();
  const api={cloud:'api.eu.mist.com',token:randomUUID()};
  const signing={orgId,siteId,scope,secret:randomUUID(),trustedOrigin:'https://demo.example.org'};
  const params:any={registration:'managed',registrationScope:scope,orgId,siteId,topics:['alarms'],confirmRegistration:true};
  const workflow={id:randomUUID()},node={id:randomUUID(),webhookId};
  const state:any={},legacy:any={},rows:any[]=[],requests:any[]=[];
  const flags={detailFailure:false,lost:false,fail:false,badOwner:false,internal:false,for_org:true,activation:'activate',mode:'trigger'};
  const ctx:any={
    getMode:()=>flags.mode,getActivationMode:()=>flags.activation,getWorkflow:()=>workflow,getNode:()=>node,
    getNodeParameter:(k:string,f:any)=>params[k]??f,getWorkflowStaticData:(scope:string)=>scope==='global'?state:legacy,
    getNodeWebhookUrl:()=>signing.trustedOrigin+'/webhook/'+webhookId+'/mist',
    getCredentials:async(k:string)=>{assert.equal(k,'mistManagedWebhookApi');return {...api,...signing}},
    helpers:{httpRequest:async(o:any)=>{
      requests.push(o.method);
      assert.equal(o.headers.Authorization,'Token '+api.token);
      assert.equal(o.disableFollowRedirect,true);
      const path=new URL(o.url).pathname;
      const send=(body:any,statusCode=200,headers={})=>({body,statusCode,headers});
      if(path.endsWith('/webhook_topics'))return send([{key:'alarms',internal:flags.internal,for_org:flags.for_org},{key:'location'}]);
      if(path.endsWith('/sites/'+siteId))return send({id:siteId,org_id:flags.badOwner?'other':orgId});
      if(o.method==='POST'){
        const {secret,...data}=o.body;
        assert.equal(secret,signing.secret);
        if(flags.fail)throw Error('lost');
        rows.push({...data,id:randomUUID(),org_id:orgId,...(scope==='site'?{site_id:siteId}:{})});
        if(flags.lost)throw Error('lost');
        return send(rows.at(-1));
      }
      if(path.endsWith('/webhooks'))return send(rows,200,{'x-page-total':String(rows.length),'x-page-limit':'100','x-page-page':'1'});
      const i=rows.findIndex(r=>path.endsWith('/'+r.id));
      if(i<0)return send({},404);
      if(o.method==='DELETE'){
        if(!flags.fail)rows.splice(i,1);
        if(flags.lost||flags.fail)throw Error('lost');
        return send({});
      }
      if(flags.detailFailure)throw Error('interrupted');
      return send(rows[i]);
    }},
  };
  return {api,signing,state,legacy,key:'mistWebhook_'+node.id,params,workflow,flags,rows,requests,ctx,
    check:()=>hooks.checkExists.call(ctx),create:()=>hooks.create.call(ctx),remove:()=>hooks.delete.call(ctx)};
}

test('manual, test listening and missing confirmation never contact Mist',async()=>{
  for(const key of ['manual','mode','activation','confirm']){
    const h=setup();
    if(key==='manual')h.params.registration='manual';
    if(key==='mode')h.flags.mode='manual';
    if(key==='activation')h.flags.activation='manual';
    if(key==='confirm'){h.params.confirmRegistration=false;await assert.rejects(h.create());}
    else {await h.check();await h.create();await h.remove();}
    assert.deepEqual(h.requests,[]);
  }
});
test('reject unsafe or mismatched callbacks and unsupported topics before mutation',async()=>{
  for(const origin of ['http://example.org','https://127.0.0.1','https://private.local','https://a.org:8080','https://a.org@b.org','https://foo.org?x','https://localhost']){
    const h=setup();h.signing.trustedOrigin=origin;await assert.rejects(h.create());assert.deepEqual(h.requests,[]);
  }
  for(const key of ['badOwner','internal','for_org','mismatch','topic','test','origin','init']){
    const h=setup(key==='for_org'?'org':'site');
    if(key==='badOwner'||key==='internal')h.flags[key]=true;
    if(key==='for_org')h.flags.for_org=false;
    if(key==='mismatch')h.signing.orgId=randomUUID();
    if(key==='topic')h.params.topics=['ping'];
    if(key==='test')h.ctx.getNodeWebhookUrl=()=>h.signing.trustedOrigin+'/webhook-test/id/mist';
    if(key==='origin')h.ctx.getNodeWebhookUrl=()=>'https://other.example.org/webhook/'+h.ctx.getNode().webhookId+'/mist';
    if(key==='init')h.flags.activation='init';
    await assert.rejects(h.create());assert.ok(!h.requests.includes('POST'));
  }
});
test('owned registrations survive repeated activation, recover missing records and reconcile lost responses',async()=>{
  for(const scope of ['site','org']){
    const h=setup(scope);h.flags.lost=true;
    assert.equal(await h.check(),false);await h.create();
    assert.equal(await h.check(),true);await h.create();
    assert.equal(h.rows.length,1);
    assert.ok(!JSON.stringify(h.state).includes(h.signing.secret));
    h.rows.length=0;
    assert.equal(await h.check(),false);await h.create();
    await h.remove();await h.remove();
    assert.deepEqual(h.requests.filter(m=>m!=='GET'),['POST','POST','DELETE']);
    assert.deepEqual(h.state,{});
  }
});
test('never adopt or delete a foreign, copied or modified registration',async()=>{
  for(const field of ['name','url','topics','org_id','site_id','type','verify_cert','copy','unowned']){
    const h=setup();await h.create();
    if(field==='copy')h.workflow.id=randomUUID();
    else if(field==='unowned')delete h.state[h.key];
    else h.rows[0][field]='changed';
    await assert.rejects(h.create());
    await h.remove(); // n8n rollback after failed activation
    const fresh={...h.ctx,getWorkflowStaticData:(key:string)=>key==='global'?structuredClone(h.state):{}};
    if(field!=='unowned')await assert.rejects(hooks.delete.call(fresh));
    assert.deepEqual(h.requests.filter(m=>m!=='GET'),['POST']);
  }
});
test('inconclusive writes stop after a single attempt and retain cleanup state',async()=>{
  const h=setup();h.flags.fail=true;await assert.rejects(h.create(),/verified/);
  assert.equal(h.requests.filter(m=>m==='POST').length,1);
  await assert.rejects(h.create());assert.equal(h.requests.filter(m=>m==='POST').length,1);
  h.flags.fail=false;h.params.recoveryAttempt=1;await h.create();h.flags.fail=true;await assert.rejects(h.remove(),/verified/);
  await assert.rejects(h.remove());assert.ok(h.state[h.key].mistRegistration);assert.equal(h.requests.filter(m=>m==='DELETE').length,1);
});
test('compile registration from OAS operations and reject stale policies and capability drift',()=>{
  const spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json');
  const topics=read('generated/webhook-coverage.json').topics,policy=read('oas/webhook-registration.json');
  const compile=()=>compileRegistration(spec,catalog,topics,policy);
  assert.deepEqual(compile(),read('generated/webhook-registration.json'));
  const post=spec.paths['/api/v1/sites/{site_id}/webhooks'].post;
  catalog.operations.find(o=>o.id===post.operationId).id=post.operationId='anotherName';
  assert.equal(compile().site.create,'anotherName');
  policy.additionalSiteTopics.push('ping');assert.throws(compile);policy.additionalSiteTopics.pop();
  delete spec.components.schemas.const_webhook_topic.properties.internal;assert.throws(compile);
});

test('binding proof detects credential replacement and in-place signing rotation without persisting secrets',async()=>{
  for(const key of ['mistManagedWebhookApi','secret']){
    const h=setup(),node=h.ctx.getNode();
    node.credentials={mistManagedWebhookApi:{id:randomUUID()}};
    const old=h.signing.secret;
    await h.create();
    if(key==='secret')h.signing.secret=randomUUID();
    else node.credentials[key].id=randomUUID();
    assert.ok(!JSON.stringify(h.state).includes(old) && !JSON.stringify(h.state).includes(h.api.token));
    h.requests.length=0;
    await assert.rejects(h.check(),/credential binding changed/);
    await h.remove();
    assert.deepEqual(h.requests,[]);
    const fresh={...h.ctx,getWorkflowStaticData:(k:string)=>k==='global'?h.state:{}};
    if(key==='secret')await hooks.delete.call(fresh);
    else await assert.rejects(hooks.delete.call(fresh),/original credentials/);
    assert.equal(h.rows.length,key==='secret'?0:1);
  }
});
test('verified legacy ownership migrates by stable node ID and survives rename, restart and test cleanup',async()=>{
  const h=setup();
  await h.create();
  const old=h.state[h.key].mistRegistration;
  delete old.proof;
  delete h.state[h.key];
  h.legacy.mistRegistration=old;
  h.flags.activation='init';
  assert.equal(await h.check(),true);
  assert.deepEqual(h.legacy,{});
  assert.ok(h.state[h.key].mistRegistration.proof);
  h.ctx.getNode().name='Renamed';
  const restored=structuredClone(h.state);
  const fresh={...h.ctx,getWorkflowStaticData:(key:string)=>key==='global'?restored:{}};
  assert.equal(await hooks.checkExists.call(fresh),true);
  const test={...fresh,getNodeWebhookUrl:()=>fresh.getNodeWebhookUrl().replace('/webhook/','/webhook-test/')};
  await hooks.delete.call(test);
  assert.equal(h.rows.length,1);
  h.params.registration='manual';
  await hooks.delete.call(fresh);
  assert.equal(h.rows.length,1);
  h.params.registration='managed';
  await hooks.delete.call(fresh);
  assert.deepEqual(restored,{});
  assert.deepEqual(h.requests.filter(m=>m!=='GET'),['POST','DELETE']);
});
test('managed topic options stay offline by default and retain unsupported saved choices',async()=>{
  const {MistTrigger}=await import('../nodes/MistTrigger/MistTrigger.node.ts');
  for(const scope of ['org','site']){
    const h=setup(scope);
    const load=()=>new MistTrigger().methods.loadOptions.managedTopics.call(h.ctx);
    assert.equal((await load()).length,scope==='org'?8:18);
    assert.deepEqual(h.requests,[]);
    h.params.liveTopics=true;
    h.params.topics=['alarms','asset-raw-rssi'];
    const options=await load();
    assert.deepEqual(options.map(x=>x.value).sort(),scope==='org'?['alarms','asset-raw-rssi']:['alarms','asset-raw-rssi','location']);
    assert.match(options.find(x=>x.value==='asset-raw-rssi')!.name,/Unavailable/);
    h.flags.internal=true;
    assert.match((await load()).find(x=>x.value==='alarms')!.name,/Unavailable/);
    await assert.rejects(h.create(),/supported managed topics/);
    h.params.registration='manual';
    await assert.rejects(load());
    assert.deepEqual(h.requests,['GET','GET']);
  }
});
test('explicit recovery after the POST receipt verifies the saved ID without replaying a creation',async()=>{
  const h=setup();
  h.flags.detailFailure=true;
  await assert.rejects(h.create());
  const restored=JSON.parse(JSON.stringify(h.state));
  const restart={...h.ctx,getWorkflowStaticData:(k:string)=>k==='global'?restored:{}};
  assert.equal(restored[h.key].mistPending.id,h.rows[0].id);
  h.flags.detailFailure=false;
  await assert.rejects(hooks.checkExists.call(restart),/verified/);
  h.params.recoveryAttempt=1;
  h.flags.activation='init';
  await assert.rejects(hooks.checkExists.call(restart),/verified/);
  h.flags.activation='activate';
  assert.equal(await hooks.checkExists.call(restart),true);
  assert.equal(restored[h.key].mistRegistration.id,h.rows[0].id);
  assert.equal(restored[h.key].mistPending,undefined);
  assert.deepEqual(h.requests.filter(m=>m!=='GET'),['POST']);
});
test('uncertain cleanup requires verified absence and explicit recovery before recreation',async()=>{
  const h=setup();await h.create();h.flags.fail=true;
  await assert.rejects(h.remove());
  h.params.recoveryAttempt=1;
  await assert.rejects(h.check());
  h.rows.length=0;h.flags.fail=false;
  assert.equal(await h.check(),false);await h.create();
  assert.equal(h.rows.length,1);
  assert.deepEqual(h.requests.filter(m=>m!=='GET'),['POST','DELETE','POST']);
});

test('managed credentials check cloud, secret separation and callback origin offline',async()=>{
  const {MistTrigger}=await import('../nodes/MistTrigger/MistTrigger.node.ts');
  const {MistManagedWebhookApi}=await import('../credentials/MistManagedWebhookApi.credentials.ts');
  const {MistWebhookApi}=await import('../credentials/MistWebhookApi.credentials.ts');
  const manual=new MistWebhookApi(),managed=new MistManagedWebhookApi();
  assert.ok(!manual.properties.some(p=>['cloud','token','trustedOrigin'].includes(p.name)));
  assert.deepEqual(managed.properties.filter(p=>p.typeOptions?.password).map(p=>p.name),['token','secret']);
  const check=new MistTrigger().methods.credentialTest.validateManagedScope;
  const h=setup(),data={...h.api,...h.signing};
  for(const invalid of [{token:data.secret},{cloud:'bad.example.org'},{trustedOrigin:'https://demo.example.org/path'},{secret:''},{orgId:''},{}]){
    const result=await check.call({} as any,{data:{...data,...invalid}} as any);
    assert.equal(result.status,Object.keys(invalid).length?'Error':'OK');
    assert.ok(!result.message.includes(data.secret)&&!result.message.includes(data.token));
  }
  h.signing.secret=h.api.token;
  await assert.rejects(h.create(),/separate signing secret/);
  assert.deepEqual(h.requests,[]);
});
