import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {diagnoseWebhook} from '../lib/webhook-diagnostics.ts';
import {Mist} from '../nodes/Mist/Mist.node.ts';
import {compileRegistration} from '../scripts/webhook-registration.mjs';

function example(scope='site'){
  const orgId=randomUUID(),siteId=randomUUID(),webhookId=randomUUID();
  const expectedUrl='https://demo.example.org/webhook/'+randomUUID()+'/mist';
  const input={orgId,siteId,webhookId,scope,expectedUrl,mode:'request',operation:'history',topic:'alarms'};
  const credentials={cloud:'api.eu.mist.com',token:'SECRET_CANARY'};
  const webhook:any={org_id:orgId,...(scope==='site'?{site_id:siteId}:{}),id:webhookId,topics:['alarms'],
    enabled:true,verify_cert:true,type:'http-post',url:expectedUrl,secret:'SECRET_CANARY'};
  const row:any={org_id:orgId,webhook_id:webhookId,topic:'alarms',status:'failure',status_code:401,timestamp:12.25,
    error:'SECRET_CANARY',resp_headers:'SECRET_CANARY',resp_body:'SECRET_CANARY',req_url:expectedUrl,
    req_headers:'SECRET_CANARY',req_payload:'SECRET_CANARY'};
  const capabilities:any[]=[{key:'alarms',for_org:true,has_delivery_results:true}];
  const calls:any[]=[];
  const flags={next:'',fail:0,lost:false};
  const http=async(o:any)=>{
    calls.push(o);
    const url=new URL(o.url);
    const reply=(body:any,statusCode=200)=>({statusCode,headers:{},body});
    if(flags.fail)return reply({detail:'SECRET_CANARY'},flags.fail);
    if(url.pathname.endsWith('/'+siteId))return reply({id:siteId,org_id:orgId});
    if(url.pathname.endsWith('/webhook_topics'))return reply(capabilities);
    if(url.pathname.endsWith('/ping')){
      if(flags.lost)throw Error('SECRET_CANARY');
      return reply({secret:'SECRET_CANARY'});
    }
    if(url.pathname.endsWith('/search'))return reply({results:[row],next:url.search?undefined:flags.next||undefined});
    if(url.pathname.endsWith('/count'))return reply({results:[{...row,count:3}]});
    return reply(webhook);
  };
  return {calls,row,flags,webhook,capabilities,input,credentials,http,run:(extra={})=>diagnoseWebhook(http,credentials,{...input,...extra})};
}
function integrated(input:any, kind:string) {
  return {...input,executionMode:input.mode,scope:'sites',resource:'sites:webhookDiagnostics',
    operation:'diagnoseSiteWebhook'+kind,lookupOrgId:input.orgId,path_site_id:input.siteId,path_webhook_id:input.webhookId,
    deliveryTopic:input.topic};
}
test('all diagnostics default to offline preview and ping requires confirmation, one input and no workflow retry',async()=>{
  const h=example(),node=new Mist();
  for(const operation of ['ping','history','counts','setup']){
    assert.equal((await h.run({operation,mode:'preview'})).sent,false);
  }
  await assert.rejects(h.run({operation:'ping'}),/Confirm Ping/);
  for(const retryOnFail of [true,false]){
    const params={...integrated(h.input,'Ping'),confirmPing:true};
    const [results]=await node.execute.call({getCredentials:()=>h.credentials,getNode:()=>({retryOnFail}),
      helpers:{httpRequest:h.http},getInputData:()=>retryOnFail?[{}]:[{},{}],
      continueOnFail:()=>true,getNodeParameter:(k:string)=>params[k]} as any);
    assert.match(String(results[0].json.error),/Retry On Fail/);
  }
  assert.equal(h.calls.length,0);
});
test('ping is one guarded request with an exact verified callback and no automatic replay',async()=>{
  for(const scope of ['org','site']){
    const h=example(scope);
    const ping={operation:'ping',confirmPing:true};
    await assert.rejects(h.run({...ping,expectedUrl:h.input.expectedUrl.replace('demo.', 'other.')}),/callback/);
    const result=await h.run(ping);
    assert.equal(result.deliveryVerified,false);
    assert.equal(result.accepted,true);
    h.flags.lost=true;
    await assert.rejects(h.run(ping),/Inspect delivery history/);
    assert.equal(h.calls.filter(c=>c.method==='POST').length,2);
    assert.doesNotMatch(JSON.stringify(result),/SECRET_CANARY|https/);
  }
});
test('setup identifies unsafe settings and rejects conflicting scope or missing permissions',async()=>{
  const h=example();
  Object.assign(h.webhook,{enabled:false,type:'oauth2',verify_cert:false,url:'http://private.local'});
  const report=await h.run({operation:'setup'});
  assert.ok((report.issues as string[]).length>=4);
  assert.doesNotMatch(JSON.stringify(report),/SECRET_CANARY|private.local/);
  await assert.rejects(h.run({operation:'ping',confirmPing:true}),/Enable the webhook/);
  h.webhook.site_id=randomUUID();
  await assert.rejects(h.run(),/Reselect/);
  for(const [code,hint] of [[401,/API token/],[403,/permissions/],[404,/Refresh/],[429,/rate limiting/]] as const){
    h.flags.fail=code;await assert.rejects(h.run({operation:'setup'}),hint);
  }
});
test('delivery evidence, verified ownership, bounded pagination and strict projection',async()=>{
  const h=example();
  await assert.rejects(h.run({topic:'device-events'}),/supported/);
  h.capabilities[0].has_delivery_results=false;
  await assert.rejects(h.run(),/does not confirm/);
  h.capabilities[0].has_delivery_results=true;
  h.capabilities[0].internal=true;
  await assert.rejects(h.run(),/does not confirm/);
  delete h.capabilities[0].internal;
  h.flags.next='?search_after=opaque';
  const history=await h.run();
  assert.equal((history.deliveries as any[]).length,2);
  assert.match((history.deliveries as any[])[0].advice,/signing secret/);
  const counts=await h.run({operation:'counts'});
  assert.deepEqual(counts.counts,[{status:'failure',count:3}]);
  assert.doesNotMatch(JSON.stringify([counts,history]),/SECRET_CANARY|https/);
  h.flags.next='?topic=ping';
  await assert.rejects(h.run());
  h.flags.next='';
  for(const key of ['webhook_id','org_id','site_id','topic','status']){
    const old=h.row[key];h.row[key]='other';await assert.rejects(h.run(),/inconsistent/);h.row[key]=old;
  }
});
test('OAS diagnostic discovery follows renamed operations and rejects missing capability and filter contracts',()=>{
  const read=(file:string)=>JSON.parse(readFileSync(file,'utf8'));
  const spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json');
  const compile=()=>compileRegistration(spec,catalog,read('generated/webhook-coverage.json').topics,read('oas/webhook-registration.json'));
  const ping=spec.paths['/api/v1/sites/{site_id}/webhooks/{webhook_id}/ping'].post;
  catalog.operations.find(o=>o.id===ping.operationId).id=ping.operationId='anotherPing';
  assert.equal(compile().site.diagnostics.ping,'anotherPing');
  const field=spec.components.schemas.const_webhook_topic.properties.has_delivery_results;
  field.type='integer';assert.throws(compile);field.type='boolean';
  spec.components.schemas.webhook_delivery_topic.enum.push('unreviewed');
  assert.throws(compile);
});

test('diagnostic node preserves HTTP context without exposing the upstream response',async()=>{
  const h=example();
  h.flags.fail=403;
  const node=new Mist();
  const context={
    getNode:()=>({name:'Diagnostics',type:'mist',typeVersion:1.1}),
    getInputData:()=>[{}], getCredentials:()=>h.credentials,
    getNodeParameter:(name:string,_index:number,fallback:unknown)=>(integrated(h.input,'History') as any)[name]??fallback,
    helpers:{httpRequest:h.http},continueOnFail:()=>false,
  };
  await assert.rejects(node.execute.call(context as any),(error:any)=>{
    assert.equal(error.name,'NodeApiError');
    assert.equal(String(error.httpCode),'403');
    assert.equal(error.context.itemIndex,0);
    assert.match(error.message,/permissions/);
    assert.doesNotMatch(JSON.stringify(error),/SECRET_CANARY/);
    return true;
  });
  const [results]=await node.execute.call({...context,continueOnFail:()=>true} as any);
  assert.deepEqual(results[0].pairedItem,{item:0});
  assert.match(String(results[0].json.error),/permissions/);
  assert.doesNotMatch(JSON.stringify(results),/SECRET_CANARY/);
});
