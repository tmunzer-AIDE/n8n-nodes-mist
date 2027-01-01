const assert = require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {parse}=require('/usr/local/lib/node_modules/n8n/node_modules/flatted');
const {randomUUID,createHmac}=require('node:crypto');
const {spawn}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {createServer}=require('node:https');
const org_id=randomUUID(), site_id=randomUUID();
let dropBeforeCreate=false;
const remote=new Map(), writes=[], reads=[];
const token=randomUUID();
const pings=[];
const deliveryKeys=require('/opt/mist-prototype/dist/generated/webhook-registration.json').site.diagnostics.topics;
const origin='https://workflows.example.org';
const fixture=createServer({cert:readFileSync('/certs/cert.pem'),key:readFileSync('/certs/key.pem')},async(req,res)=>{
  const path=new URL(req.url,'https://api.eu.mist.com').pathname.slice('/api/v1'.length);
  const send=(code,data)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
  if(req.headers.authorization!=='Token '+token) return send(401,{});
  if(req.method==='GET') reads.push(path);
  if(path==='/const/webhook_topics') return send(200,[...deliveryKeys.map(key=>({key,for_org:true,has_delivery_results:true})),{key:'client-latency'}]);
  if(path==='/sites/'+site_id) return send(200,{id:site_id,org_id});
  const scope=path.startsWith('/sites/')?'site':'org';
  const base=scope==='site'?'/sites/'+site_id+'/webhooks':'/orgs/'+org_id+'/webhooks';
  if(path!==base && !path.startsWith(base+'/')) return send(400,{});
  const id=path.slice(base.length+1);
  if(req.method==='GET' && !id) {
    const rows=[...remote.values()].filter(r=>!!r.site_id===(scope==='site'));
    res.setHeader('X-Page-Total',rows.length);
    res.setHeader('X-Page-Limit',100);
    res.setHeader('X-Page-Page',1);
    return send(200,rows);
  }
  if(req.method==='POST' && !id) {
    let raw='';
    for await(const part of req) raw+=part;
    const {secret,...data}=JSON.parse(raw);
    assert.ok(secret===secrets[scope] && data.url.startsWith(origin+'/webhook/') && data.verify_cert && data.type==='http-post');
    if(dropBeforeCreate) { writes.push('unresolved');return req.socket.destroy(); }
    const row={...data,id:randomUUID(),org_id,...(scope==='site'?{site_id}:{})};
    remote.set(row.id,row);
    writes.push(scope+' create');
    if(scope==='site') return req.socket.destroy();
    return send(200,row);
  }
  const [webhook_id,action,kind]=id.split('/');
  if(remote.has(webhook_id) && action==='ping' && req.method==='POST') {
    const target=remote.get(webhook_id);
    const raw=JSON.stringify({topic:'ping',events:[{org_id,...(scope==='site'?{site_id}:{}),timestamp:1700000000}]});
    const sig=createHmac('sha256',secrets[scope]).update(raw).digest('hex');
    const res=await fetch('http://127.0.0.1:5678'+new URL(target.url).pathname,{method:'POST',
      headers:{'content-type':'application/json','x-mist-signature-v2':sig},body:raw});
    pings.push([scope,res.status]);
    return send(200,{});
  }
  if(remote.has(webhook_id) && action==='events' && req.method==='GET'){
    const query=new URL(req.url,'https://api.eu.mist.com').searchParams;
    const topic=query.get('topic');
    if(!deliveryKeys.includes(topic) || query.get('duration')!=='1h')return send(400,{});
    const sensitive={req_url:'SECRET_CANARY',resp_headers:'SECRET_CANARY',req_headers:'SECRET_CANARY',req_payload:'SECRET_CANARY',resp_body:'SECRET_CANARY',error:'SECRET_CANARY'};
    if(kind==='count' && query.get('distinct')==='status')return send(200,{results:[{count:1,status:'success',...sensitive}],total:1});
    if(kind==='search' && query.get('sort')==='-timestamp'){
      const owner={org_id,...(scope==='site'?{site_id}:{}),webhook_id,topic};
      return send(200,{results:[
        {...owner,status:'success',timestamp:1700000000.125,status_code:pings.at(-1)[1],...sensitive},
        {...owner,status:'failure',timestamp:1699999900.25,status_code:401,...sensitive},
      ],total:2});
    }
    return send(400,{});
  }
  if(!remote.has(id)) return send(404,{});
  if(req.method==='GET') return send(200,remote.get(id));
  if(req.method==='DELETE') {
    assert.equal(reads.at(-1),path);
    remote.delete(id);
    writes.push(scope+' delete');
    if(scope==='site') return req.socket.destroy();
    return send(200,{});
  }
  send(400,{});
});
const secrets={site:randomUUID(),org:randomUUID()};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let cookie='',server;
async function api(path,body) {
  const response=await fetch('http://127.0.0.1:5678/rest/'+path,{method:body?'POST':'GET',
    headers:{cookie,'content-type':'application/json'},body:JSON.stringify(body)});
  if(response.headers.get('set-cookie')) cookie=response.headers.get('set-cookie').split(';')[0];
  const result=await response.json();
  if(!response.ok) throw Error(path+' '+response.status+' '+String(result.message).slice(0,200));
  return result.data;
}
async function credential(type,data) {
  const {id,name}=await api('credentials',{name:type+randomUUID(),type,data});
  return {id,name};
}
async function diagnostics(scope,mistTokenApi,target) {
  const route=randomUUID();
  const nodes=[{id:randomUUID(),webhookId:randomUUID(),name:'Start',type:'n8n-nodes-base.webhook',typeVersion:2,
    position:[0,0],parameters:{httpMethod:'POST',path:route,responseMode:'onReceived',options:{}}}];
  const connections={};
  function add(name,operation,extra={},typeVersion=1){
    const params={mode:'request',operation,scope,orgId:org_id,siteId:site_id,webhookId:target.id,
      duration:'1h',expectedUrl:target.url,...extra};
    for(const key of ['orgId','siteId','webhookId'])params[key]={__rl:true,mode:'id',value:params[key]};
    connections[nodes.at(-1).name]={main:[[{node:name,type:'main',index:0}]]};
    nodes.push({id:randomUUID(),name,type:'CUSTOM.mist',typeVersion,position:[nodes.length*200,0],
      credentials:{mistTokenApi},parameters:{
        executionMode:params.mode,scope:scope+'s',resource:scope+'s:webhookDiagnostics',
        operation:'diagnose'+(scope==='org'?'Org':'Site')+'Webhook'+operation[0].toUpperCase()+operation.slice(1),
        ...(scope==='org'?{path_org_id:params.orgId}:{lookupOrgId:params.orgId,path_site_id:params.siteId}),
        path_webhook_id:params.webhookId,expectedUrl:params.expectedUrl,confirmPing:params.confirmPing,
        deliveryDuration:params.duration,deliveryTopic:params.topic,historySize:params.limit,
      },onError:'continueRegularOutput'});
  }
  for(const version of [1,1.1]){
    add('Default '+version,'history',{mode:'preview',topic:deliveryKeys[0]},version);
    add('Explicit '+version,'history',{mode:'preview',topic:deliveryKeys[0],limit:37},version);
  }
  add('Preview','ping',{mode:'preview'});
  add('Setup','setup');
  add('Setup mismatch','setup',{expectedUrl:origin+'/webhook/'+randomUUID()+'/mist'});
  add('Missing','setup',{webhookId:randomUUID()});
  add('Blocked','ping',{confirmPing:false});
  add('Wrong URL','ping',{confirmPing:true,expectedUrl:origin+'/webhook/'+randomUUID()+'/mist'});
  add('Ping','ping',{confirmPing:true});
  for(const topic of deliveryKeys){
    add('History '+topic,'history',{topic,limit:10});
    add('Counts '+topic,'counts',{topic});
  }
  const wf=await api('workflows',{name:'Diagnostics '+scope,nodes,connections,settings:{executionOrder:'v1',saveDataSuccessExecution:'all'}});
  const preview=nodes.find(n=>n.name==='Preview');
  const group=require('/opt/mist-prototype/dist/nodes/Mist/generated/composites.json').find(g=>g.owner===scope);
  const field=group.inputs.find(f=>f.name==='path_webhook_id');
  const methodName=field.modes.find(m=>m.name==='list').typeOptions.searchListMethod;
  const search=allowLiveLookups=>api('dynamic-node-parameters/resource-locator-results',{
    workflowId:wf.id,methodName,path:'parameters.path_webhook_id',filter:'',
    nodeTypeAndVersion:{name:preview.type,version:preview.typeVersion},credentials:preview.credentials,
    currentNodeParameters:{...preview.parameters,allowLiveLookups}});
  const before=reads.length;
  await assert.rejects(search(false));
  assert.equal(reads.length,before);
  const choices=await search(true);
  assert.equal(choices.results[0].value,target.id);
  assert.match(choices.results[0].name,/Mist#/);
  assert.equal(reads.length,before+1);
  console.log('Verified integrated opt-in and scoped webhook selector',scope);
  await api('workflows/'+wf.id+'/activate',{versionId:wf.versionId});
  const db=new DatabaseSync('/home/node/.n8n/database.sqlite',{readOnly:true});
  try {
    for(let i=0;i<100&&!db.prepare('select 1 from webhook_entity where workflowId=?').get(wf.id);i++)await wait(100);
    const sent=await fetch('http://127.0.0.1:5678/webhook/'+route,{method:'POST'});
    assert.equal(sent.status,200);
    let row;
    for(let i=0;i<160;i++){
      row=db.prepare("select e.status,d.data from execution_entity e join execution_data d on e.id=d.executionId where e.workflowId=? and e.status in ('success','error')").get(wf.id);
      if(row)break;
      await wait(150);
    }
    assert.equal(row?.status,'success');
    const data=parse(row.data).resultData.runData;
    const output=name=>data[name][0].data.main[0][0].json;
    assert.ok(!JSON.stringify(data).includes('SECRET_CANARY'));
    for(const version of [1,1.1]){
      assert.equal(output('Default '+version).limit,50);
      assert.equal(output('Explicit '+version).limit,37);
    }
    console.log('Verified integrated history defaults and explicit limits',scope);
    assert.equal(output('Preview').sent,false,output('Preview').error);
    assert.deepEqual(output('Setup').issues,[]);
    assert.match(output('Setup mismatch').issues.join(' '),/callback/);
    assert.match(output('Missing').error,/Refresh/);
    assert.match(output('Blocked').error,/Confirm Ping/);
    assert.match(output('Wrong URL').error,/callback/);
    assert.equal(output('Ping').accepted,true,output('Ping').error);
    for(const key of deliveryKeys){
      const history=output('History '+key),counts=output('Counts '+key);
      assert.equal(history.deliveries?.[0].statusCode,200,history.error);
      assert.equal(history.deliveries[0].timestamp,1700000000.125);
      assert.match(history.deliveries[1].advice,/signing secret/);
      assert.equal(counts.counts?.[0].count,1,counts.error);
    }
    assert.deepEqual(pings.filter(([key])=>key===scope),[[scope,200]]);
    console.log('Verified',scope,'setup, confirmation, signed ping, history and counts for',deliveryKeys.length,'topics');
  } finally {db.close();}
  await api('workflows/'+wf.id+'/deactivate',{});
}
async function checkSavedBinding(saved,scope) {
  const {NodeHelpers}=require('/usr/local/lib/node_modules/n8n/node_modules/n8n-workflow');
  const {MistTrigger}=require('/opt/mist-prototype/dist/nodes/MistTrigger/MistTrigger.node.js');
  const {getRequestHelperFunctions}=require('/usr/local/lib/node_modules/n8n/node_modules/n8n-core/dist/execution-engine/node-execution-context/utils/request-helper-functions.js');
  const node=structuredClone(saved.nodes.find(n=>n.name==='Receiver'));
  const trigger=new MistTrigger();
  const hooks=trigger.webhookMethods.default;
  const props=trigger.description.properties;
  const normalize=(parameters,defaults)=>NodeHelpers.getNodeParameters(props,parameters,defaults,false,{...node,parameters},trigger.description);
  for(const params of [{topics:['alarms','device-events']}, {...node.parameters,topics:['alarms','asset-raw-rssi']},node.parameters]){
    const compact=normalize(params,false);
    const loaded=normalize(JSON.parse(JSON.stringify(compact)),true);
    assert.deepEqual(loaded.topics,params.topics);
    assert.equal(loaded.registration,params.registration??'manual');
  }
  const global=structuredClone(saved.staticData.global);
  const key='mistWebhook_'+node.id;
  const binding=global[key].mistRegistration;
  const legacy={};
  const helper=getRequestHelperFunctions({},node,{});
  const signing={secret:secrets[scope],scope,orgId:org_id,siteId:site_id,trustedOrigin:origin};
  const ctx={
    getMode:()=>'trigger',getActivationMode:()=>'init',getNode:()=>node,getWorkflow:()=>({id:saved.id}),
    getNodeParameter:(k,d)=>node.parameters[k]??d,getNodeWebhookUrl:()=>binding.url,
    getWorkflowStaticData:k=>k==='global'?global:legacy,
    getCredentials:k=>{assert.equal(k,'mistManagedWebhookApi');return {...signing,cloud:'api.eu.mist.com',token}},
    helpers:{httpRequest:o=>{assert.equal(o.method,'GET');return helper.httpRequest(o)}},
  };
  node.name='Renamed Receiver';
  assert.equal(await hooks.checkExists.call(ctx),true);
  signing.secret=randomUUID();
  await assert.rejects(hooks.checkExists.call(ctx),/credential binding changed/);
  signing.secret=secrets[scope];
  await assert.rejects(hooks.checkExists.call({...ctx,getWorkflow:()=>({id:randomUUID()})}),/ownership/);
  const previous=node.credentials.mistManagedWebhookApi.id;
  node.credentials.mistManagedWebhookApi.id=randomUUID();
  await assert.rejects(hooks.checkExists.call(ctx),/credential binding changed/);
  node.credentials.mistManagedWebhookApi.id=previous;
  delete global[key];
  await assert.rejects(hooks.checkExists.call(ctx),/ownership/);
  const {proof,credentialId,...old}=binding;
  legacy.mistRegistration=old;
  assert.equal(await hooks.checkExists.call(ctx),true);
  assert.equal(global[key].mistRegistration.proof,proof);
  assert.deepEqual(legacy,{});
  console.log('Verified n8n normalization, rename, copy, rotation, lost state and legacy migration',scope);
}
async function exerciseListener(path,node,scope) {
  const snapshot=[writes.length,reads.length,...remote.keys()];
  const listen=async()=>{
    const result=await api(path+'/run',{triggerToStartFrom:{name:node.name}});
    assert.equal(result.waitingForWebhook,true);
  };
  const send=async(test,expected)=>{
    const topic=node.parameters.topics[0];
    const raw=JSON.stringify({topic,events:[{org_id,...(scope==='site'?{site_id}:{site_id:null}),timestamp:123.75}]});
    const sig=createHmac('sha256',secrets[scope]).update(raw).digest('hex');
    const res=await fetch('http://127.0.0.1:5678/'+(test?'webhook-test':'webhook')+'/'+node.webhookId+'/mist',
      {method:'POST',headers:{'content-type':'application/json','x-mist-signature-v2':sig},body:raw});
    assert.equal(res.status,expected,'listener '+scope+' '+test+' returned '+res.status);
  };
  // The cancel response can arrive before n8n has finished deregistration.
  // Never send another valid event while waiting for asynchronous cleanup.
  async function closed(){
    for(let i=0;i<50;i++){
      const res=await fetch('http://127.0.0.1:5678/webhook-test/'+node.webhookId+'/mist',
        {method:'POST',headers:{'content-type':'application/json'},body:'{}'});
      if(res.status===404) return;
      assert.equal(res.status,401);
      await wait(100);
    }
    throw Error('Test listener did not close');
  }
  await listen();
  await send(true,200);
  await closed();
  await send(false,200);
  const db=new DatabaseSync('/home/node/.n8n/database.sqlite',{readOnly:true});
  try {
    const executions=()=>db.prepare("select e.mode,d.data from execution_entity e join execution_data d on e.id=d.executionId where e.workflowId=? and e.status='success'").all(path.split('/')[1]);
    for(let i=0;i<60&&executions().length<2;i++)await wait(150);
    const rows=executions();
    assert.deepEqual(rows.map(r=>r.mode).sort(),['manual','webhook']);
    for(const row of rows){
      const event=parse(row.data).resultData.runData.End[0].data.main[0][0].json.event;
      assert.equal(event.site_id,scope==='org'?null:site_id);
    }
  }finally{db.close();}
  await listen();
  const cancel=await fetch('http://127.0.0.1:5678/rest/test-webhook/'+path.split('/')[1],{method:'DELETE',headers:{cookie}});
  assert.equal(cancel.ok,true);
  await closed();
  await send(false,200);
  assert.deepEqual([writes.length,reads.length,...remote.keys()],snapshot);
  console.log('Verified signed test execution, listener consumption, cancellation and production isolation',scope);
  if(scope==='org' && process.env.CHECK_EXPIRY==='1'){
    await listen();
    await wait(123000);
    await send(true,404);
    await send(false,200);
    assert.deepEqual([writes.length,reads.length,...remote.keys()],snapshot);
    console.log('Verified real n8n listener timeout with production still active');
  }
}
async function start(){
  server=spawn('n8n',['start'],{stdio:['ignore','inherit','inherit']});
  for(let i=0;i<240;i++) {
    if(await fetch('http://127.0.0.1:5678/healthz/readiness').then(r=>r.ok).catch(()=>false))return;
    await wait(500);
  }
  throw Error('n8n did not start');
}
(async()=>{
  await new Promise(resolve=>fixture.listen(443,'127.0.0.1',resolve));
  await start();
  await api('owner/setup',{email:'managed@example.test',firstName:'Synthetic',lastName:'Test',password:randomUUID()+'Aa1!'});
  const mistTokenApi=await credential('mistTokenApi',{token,cloud:'api.eu.mist.com'});
  for(const scope of ['org','site']) {
    const mistManagedWebhookApi=await credential('mistManagedWebhookApi',{token,cloud:'api.eu.mist.com',secret:secrets[scope],scope,orgId:org_id,siteId:site_id,trustedOrigin:origin});
    const node={id:randomUUID(),webhookId:randomUUID(),name:'Receiver',type:'CUSTOM.mistTrigger',typeVersion:1,position:[0,0],
      credentials:{mistManagedWebhookApi},parameters:{registration:'managed',registrationScope:scope,confirmRegistration:true,
        topics:scope==='org'?['audits']:['client-latency'],orgId:{__rl:true,mode:'id',value:org_id},siteId:{__rl:true,mode:'id',value:site_id}}};
    const workflow=await api('workflows',{name:'Managed '+scope,nodes:[node,{id:randomUUID(),type:'n8n-nodes-base.noOp',name:'End',typeVersion:1,position:[250,0],parameters:{}}],
      connections:{Receiver:{main:[[{node:'End',type:'main',index:0}]]}},settings:{executionOrder:'v1'}});
    const path='workflows/'+workflow.id;
    const options=async(liveTopics,topics=[])=>api('dynamic-node-parameters/options',{
      workflowId:workflow.id, methodName:'managedTopics', path:'parameters.topics',
      nodeTypeAndVersion:{name:node.type,version:1},credentials:node.credentials,
      currentNodeParameters:{...node.parameters,liveTopics,topics}});
    const before=reads.length;
    const offline=await options(false);
    assert.equal(offline.length,scope==='org'?8:18);
    assert.equal(reads.length,before);
    const live=await options(true,['asset-raw-rssi']);
    assert.ok(live.some(o=>o.value==='alarms'));
    assert.equal(live.some(o=>o.value==='client-latency'),scope==='site');
    assert.match(live.find(o=>o.value==='asset-raw-rssi').name,/Unavailable/);
    assert.ok(!live.some(o=>o.value==='ping'||o.value==='client-info'));
    assert.equal(reads.length,before+1);
    console.log('Verified n8n picker, opt-in and saved unavailable values',scope);
    for(let i=0;i<2;i++) {
      const current=await api(path);
      await api(path+'/activate',{versionId:current.versionId});
      for(let j=0;j<40&&!remote.size;j++) await wait(150);
      if(!remote.size) console.log('Missing activation',reads.length,writes,(await api(path)).active);
      assert.equal(remote.size,1);
      let saved=await api(path);
      for(let j=0;j<40&&!JSON.stringify(saved.staticData??{}).includes([...remote.keys()][0]);j++){
        await wait(100);
        saved=await api(path);
      }
      const serialized=JSON.stringify(saved.staticData);
      assert.ok(serialized.includes([...remote.keys()][0]) && !serialized.includes(token) && !serialized.includes(secrets[scope]),'missing or unsafe state');
      if(!i) await checkSavedBinding(saved,scope);
      if(!i) await exerciseListener(path,node,scope);
      if(!i && scope==='org'){
        const original=[...remote.keys()][0];
        const stopped=new Promise(resolve=>server.once('exit',resolve));
        server.kill('SIGTERM');
        await stopped;
        await start();
        await wait(2000);
        const restored=await api(path);
        assert.ok(JSON.stringify(restored.staticData).includes(original));
        assert.deepEqual([...remote.keys()],[original]);
        assert.deepEqual(writes,['org create']);
        console.log('Verified n8n restart and retained registration');
      }
      if(!i)await diagnostics(scope,mistTokenApi,[...remote.values()][0]);
      await api(path+'/deactivate',{});
      for(let j=0;j<40&&remote.size;j++) await wait(150);
      assert.equal(remote.size,0);
    }
    if(scope==='site') {
      dropBeforeCreate=true;
      const current=await api(path);
      await api(path+'/activate',{versionId:current.versionId});
      for(let j=0;j<80&&!writes.includes('unresolved');j++)await wait(100);
      await wait(5500);
      assert.equal(writes.filter(w=>w==='unresolved').length,1);
      assert.equal(remote.size,0);
      // Cancel n8n's pending activation retry while the synthetic HTTPS service is still available.
      const pending=await api(path);
      if(pending.active||pending.activeVersionId)await api(path+'/deactivate',{});
      const inactive=await api(path);
      assert.ok(!inactive.active&&!inactive.activeVersionId);
      assert.equal(remote.size,0);
      console.log('Verified unresolved activation does not repeat the write and is inactive');
    }
    console.log('Verified activation, ownership state, cleanup and republish',scope);
  }
  assert.deepEqual(writes,['org create','org delete','org create','org delete','site create','site delete','site create','site delete','unresolved']);
  console.log('Verified eight writes, including lost site responses without replay');
})().catch(err=>{console.error(err.message.slice(0,300));process.exitCode=1;}).finally(async()=>{
  if(server&&server.exitCode===null&&server.signalCode===null){
    const stopped=new Promise(resolve=>server.once('exit',resolve));
    server.kill('SIGTERM');
    await stopped;
  }
  fixture.close();
});
