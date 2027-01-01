const assert = require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {parse}=require('/usr/local/lib/node_modules/n8n/node_modules/flatted');
const {randomUUID,createHmac}=require('node:crypto');
const {spawn}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {createServer}=require('node:https');
const org_id=randomUUID(), site_id=randomUUID();
const token=randomUUID();
const {execFileSync}=require('node:child_process');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const operations=require('/opt/mist-prototype/dist/nodes/Mist/generated/catalog.json').operations;
const rows=new Map();
let testSize;const temporary=new Map();
let fault='',writes=0;
const fixture=createServer({cert:readFileSync('/certs/cert.pem'),key:readFileSync('/certs/key.pem')},async(req,res)=>{
  assert.equal(req.headers.authorization,'Token '+token);
  const path=req.url.split('?')[0];
  const op=operations.find(o=>o.method===req.method&&new RegExp('^'+o.path.replace(/\{\w+\}/g,'[a-f0-9-]+')+'$').test(path));
  if(Object.values(filteredPlan.actions).includes(op?.id)){
    const query=new URL(req.url,'https://api.eu.mist.com').searchParams;
    let data;
    const id=path.split('/').pop();
    if(op.id===filteredPlan.actions.search){
      const mac=query.get('mac'),label=query.get('labels');
      assert.ok(!!mac!==!!label);
      const found=[...temporary.values()].filter(r=>mac?r.mac===mac:r.labels.includes(label));
      const size=testSize||Number(query.get('limit')),offset=Number(query.get('search_after')||0);
      assert.equal(query.get('page'),'1');
      data={results:found.slice(offset,offset+size),limit:size,total:found.length,start:1,end:10};
      if(offset+size<=found.length)data.next=path+'?page=1&start=1&end=10&limit='+size+'&search_after='+(offset+size);
    }else if(req.method==='GET')data=temporary.get(id);
    else if(req.method==='DELETE'){assert.ok(temporary.delete(id));data={};}
    else{
      let raw='';for await(const chunk of req)raw+=chunk;
      const body=JSON.parse(raw);
      assert.deepEqual(Object.keys(body).sort(),['labels','mac','name']);
      data={...body,id:req.method==='POST'?randomUUID():id};
      temporary.set(data.id,data);
    }
    res.writeHead(200,{'content-type':'application/json'});
    return res.end(JSON.stringify(data));
  }
  const plan=(typeof continuations==='undefined'?[...plans,...batches]:[...continuations,...plans]).find(p=>Object.values(p.actions).includes(op?.id)||p.derived===op?.id);
  assert.ok(plan,path);
  const list=rows.get(plan)??[];
  rows.set(plan,list);
  let result;
  if(op.id===plan.actions.list||op.id===plan.derived){
    if(plan.guard==='credentialBatch'){
      const ssid=new URL(req.url,'https://api.eu.mist.com').searchParams.get('ssid');
      assert.match(ssid,/^n8n-l25-[a-f0-9]{14}$/);
      assert.ok(list.every(r=>r.ssid===ssid));
    }
    for(const [key,value] of Object.entries(plan.filters??{}))assert.equal(new URL(req.url,'https://api.eu.mist.com').searchParams.get(key),value);
    const page=Number(new URL(req.url,'https://api.eu.mist.com').searchParams.get('page'));
    const size=testSize||100;
    result=list.slice((page-1)*size,page*size);
    res.setHeader('X-Page-Limit',String(size));
    res.setHeader('X-Page-Page',String(page));
    res.setHeader('X-Page-Total',String(list.length));
  }else if(req.method==='GET'){
    result={...list.find(x=>x.id===path.split('/').pop())};
    if(fault==='owner')result.org_id=randomUUID();
    if(fault==='revision')result.modified_time++;
  }else{
    writes++;
    let raw='';
    for await(const chunk of req)raw+=chunk;
    if(req.method==='DELETE'){list.pop();result={};}
    else if(req.method==='POST'){
      result={...JSON.parse(raw),id:randomUUID(),org_id,modified_time:1,[plan.owner]:path.split('/')[4]};
      if(plan.guard==='credentialBatch'){
        assert.equal(result.notify_expiry,false);
        assert.equal(result.notify_on_create_or_edit,false);
        assert.ok(result.expire_time>Date.now()/1000);
        delete result.passphrase;
      }
      if(plan.observation){
        assert.match(result.mac,/^02[0-9a-f]{10}$/);
        assert.equal(result.tag_id,undefined);
        result.tag_id=randomUUID().replaceAll('-','')+'-0-1';
      }
      if(plan.mapInput)assert.equal(result.map_id,rows.get(plans.find(p=>p.guard==='emptyMap'))[0].id);
      if(plan.guard==='polygon')result.map_id=rows.get(plans.find(p=>p.guard==='emptyMap'))[0].id;
      if(plan.nilSiteEvidence)Object.assign(result,{site_id:'00000000-0000-0000-0000-000000000000',for_site:false});
      if(plan.guard==='credentialBatch'&&plan.scope==='sites')result.for_site=true;
      if(plan.zeroSiteWhenOrg)Object.assign(result,{site_id:'00000000-0000-0000-0000-000000000000',for_site:false});
      list.push(result);
      if(fault==='duplicate')list.push({...result,id:randomUUID()});
    }else {
      result=Object.assign(list[0],JSON.parse(raw),{modified_time:2});
      if(plan.guard==='credentialBatch')delete result.passphrase;
    }
  }
  res.writeHead(200,{'content-type':'application/json'});
  res.end(JSON.stringify(result));
});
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
  const db=new DatabaseSync('/home/node/.n8n/database.sqlite',{readOnly:true});
  async function save(example,retryOnFail=false){
    const wf=structuredClone(example);
    wf.settings={executionOrder:'v1',saveManualExecutions:true};
    const node=wf.nodes.find(n=>n.type.startsWith('n8n-nodes-mist-prototype.'));
    node.credentials=node.type.endsWith('.mistTrigger')?{mistWebhookApi:await credential('mistWebhookApi',{orgId:org_id,siteId:site_id,scope:'site',secret:randomUUID()})}:{mistTokenApi};
    if(retryOnFail)Object.assign(node,{retryOnFail,maxTries:2,waitBetweenTries:100});
    return await api('workflows',wf);
  }
  async function run(wf,fail=false){
    const {executionId}=await api('workflows/'+wf.id+'/run',{triggerToStartFrom:{name:wf.nodes[0].name}});
    for(let i=0;i<180;i++){
      const row=db.prepare("select e.status,d.data from execution_entity e join execution_data d on e.id=d.executionId where e.id=? and e.status in ('success','error')").get(executionId);
      if(row){
        const result=parse(row.data).resultData;
        if(fail){
          assert.equal(row.status,'error');
          assert.match(result.error.message,fail===true?/Retry On Fail/:fail);
          assert.ok(!JSON.stringify(result.error).includes(token));
          assert.doesNotMatch(JSON.stringify(result.error),/PRIVATE_MARKUP/);
          return result.error;
        }
        assert.equal(row.status,'success',result.error?.message);
        assert.ok(!JSON.stringify(result).includes(token));
        const output=result.runData.Inspect ?? result.runData[wf.nodes[1].name];
        return output[0].data.main[0].map(x=>x.json);
      }
      await wait(100);
    }
    throw Error('Timed out '+wf.name);
  }
  let version=1.1;
  async function invoke(id,p,mode){
    const op=operations.find(o=>o.id===id);
    const wf=structuredClone(examples.rest),node=wf.nodes[1];
    node.typeVersion=version;
    node.parameters={scope:op.scope,resource:op.resource,operation:id,executionMode:mode,
      path_org_id:{__rl:true,mode:'id',value:org_id},...p};
    const result=await run(await save(wf));
    if(mode==='request'&&fault===op.method)throw Error('lost acknowledgement');
    return result;
  }
  if(typeof continuations!=='undefined'){
    const parent=plans.find(p=>p.guard==='parent'),map=plans.find(p=>p.guard==='emptyMap'),group=[parent,...continuations,...(continuations.some(p=>p.needsMap)?[map]:[])],notes=[];
    const runner=lab.createRunner({plans:group,operations,invoke:async(id,p,mode,v=1.1,size)=>{
      version=v;testSize=size;return invoke(id,p,mode);
    },org:org_id,approved:group.map(p=>p.actions.create),origin:'https://api.eu.mist.com',
      ledger:{append:r=>notes.push(r)},guard:async()=>{}});
    await runner.lifecycle(parent.actions.create,org_id,async site=>{
      for(const plan of continuations){
        if(plan.baseline)rows.set(plan,[{name:'existing',id:randomUUID(),org_id,modified_time:1}]);
        if(plan.needsMap)await runner.lifecycle(map.actions.create,site,async id=>{
          if(plan.mapInput)for(version of [1,1.1]){
            const op=operations.find(o=>o.id===plan.actions.create);
            const params={path_site_id:{__rl:true,mode:'id',value:site}};
            const legacy={name:'legacy',vertices:[{x:0,y:0}]};
            const [pv]=await invoke(op.id,{...params,body:JSON.stringify(legacy)},'preview');
            assert.deepEqual(pv.request.body,legacy);
            assert.ok(pv.warnings.some(w=>w.includes('map_id')));
            const body=lab.pilotBody(plan,'n8n-l29-abcdef12345678-1',id);
            const form=lab.fields(op,body),values=form[op.bodyEditor.collection];
            delete values.map_id;
            values.map_id_selection={__rl:true,mode:'id',value:id};
            const [both]=await invoke(op.id,{...params,...form,previewOutput:'both',outputMode:'items'},'preview');
            assert.deepEqual(both.request.body,body);
            assert.equal(both.mockResponse[0].map_id,id);
          }
          await runner.continuation(plan.actions.create,site,id);
        });
        else await runner.continuation(plan.actions.create,site);
        const phases=notes.filter(x=>x.create===plan.actions.create).map(x=>x.phase);
        assert.equal(phases.at(-1),'restored');
        for(const v of [1,1.1]){
          assert.ok(phases.includes('pagination-'+v));
          if(plan.derived)assert.ok(phases.includes('derived-'+v));
        }
        assert.equal(rows.get(plan).length,plan.baseline);
        console.log('Verified LIVE-'+(plan.campaign??26),plan.actions.list);
      }
    });
    assert.equal(writes,continuations.length*6+3+3*continuations.filter(p=>p.needsMap).length);
    return;
  }
  const phases=[];
  await filtered.lifecycle({plan:filteredPlan,org:org_id,origin:'https://api.eu.mist.com',approved:filteredPlan.actions.create,
    operations,fields:lab.fields,ledger:{append:r=>phases.push(r.phase)},guard:async()=>{},
    invoke:async(id,p,mode,v,size)=>{version=v;testSize=size;return invoke(id,p,mode);}});
  assert.equal(temporary.size,0);
  assert.ok(phases.includes('pagination-1')&&phases.includes('pagination-1.1')&&phases.at(-1)==='restored');
  console.log('Verified LIVE-24 filtered lifecycle and restoration');
  version=1.1;
  const parentPlan=plans.find(p=>p.guard==='parent');
  const group=[parentPlan,...batches],journal=[];
  const batchRunner=lab.createRunner({plans:group,operations,invoke:async(id,p,mode,v=1.1,size)=>{
    version=v;testSize=size;return invoke(id,p,mode);
  },org:org_id,approved:group.map(p=>p.actions.create),origin:'https://api.eu.mist.com',
    ledger:{append:r=>journal.push(r)},guard:async()=>{}});
  for(const plan of batches){
    if(plan.scope==='orgs')await batchRunner.batch(plan.actions.create,org_id,plan.guard==='credentialBatch');
    else await batchRunner.lifecycle(parentPlan.actions.create,org_id,site=>batchRunner.batch(plan.actions.create,site,plan.guard==='credentialBatch'));
    assert.deepEqual(journal.filter(r=>r.create===plan.actions.create&&r.phase.startsWith('pagination')).map(r=>r.phase),['pagination-1','pagination-1.1']);
    assert.equal(rows.get(plan).length,0);
    console.log('Verified LIVE-25',plan.actions.list);
  }
  assert.equal(writes,batches.length*7+batches.filter(p=>p.scope==='sites').length*3);
  writes=0;testSize=undefined;
  const approved=plans.map(p=>p.actions.create);
  const make=records=>lab.createRunner({plans,operations,invoke,org:org_id,approved,origin:'https://api.eu.mist.com',
    ledger:{append:r=>{records.push(r);if(r.phase==='restored'||r.phase==='halted')console.log(r.create,r.phase,fault);}},guard:async()=>{}});
  const runner=make([]);
  await runner.lifecycle('createOrgSite',org_id,async site=>{
    for(const p of plans.filter(p=>p.scope==='sites'))await runner.lifecycle(p.actions.create,site);
  });
  for(const p of plans.filter(p=>p.scope==='orgs'&&p.guard!=='parent'))await runner.lifecycle(p.actions.create);
  version=1;
  await runner.lifecycle('createOrgAssetFilter');
  await runner.lifecycle('createOrgSite',org_id,async site=>runner.lifecycle('createSiteMap',site));
  assert.equal(writes,39);
  for(fault of ['POST','PUT','DELETE','owner','duplicate','revision']){
    rows.clear();writes=0;
    const records=[],test=make(records);
    await assert.rejects(test.lifecycle('createOrgAssetFilter'));
    assert.equal(writes,({PUT:2,DELETE:3})[fault]??1,fault);
    assert.equal(records.at(-1).phase,'halted');
    const recovered=await make([]).inspect(records.at(-1));
    assert.equal(recovered.baselineRestored,fault==='DELETE');
    await assert.rejects(test.lifecycle('createOrgAssetFilter'),/not approved/);
  }
  console.log('Verified 10 CRUD families, v1 and v1.1, 6 interrupted or unsafe lifecycles');
})().catch(err=>{console.error(err.stack);process.exitCode=1;}).finally(()=>{server?.kill('SIGTERM');fixture.close()});
