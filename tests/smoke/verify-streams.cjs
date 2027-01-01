const assert = require('node:assert/strict');
const {DatabaseSync}=require('node:sqlite');
const {parse}=require('/usr/local/lib/node_modules/n8n/node_modules/flatted');
const {randomUUID}=require('node:crypto');
const {spawn}=require('node:child_process');
const {readFileSync}=require('node:fs');
const {createServer}=require('node:https');
const org_id=randomUUID(), site_id=randomUUID();
let token=randomUUID();
const { WebSocketServer }=require('node:module').createRequire('/usr/local/lib/node_modules/n8n/node_modules/n8n-core/package.json')('ws');
const {streams}=require('/opt/mist-prototype/dist/generated/websocket-coverage.json');
const map_id=randomUUID();
let reads=0;
const fixture=createServer({cert:readFileSync('/certs/cert.pem'),key:readFileSync('/certs/key.pem')},(req,res)=>{
  assert.equal(req.method,'GET');
  assert.equal(req.headers.authorization,'Token '+token);
  reads++;
  if(['401','403'].includes(scenario)){res.writeHead(Number(scenario));res.end('{}');return;}
  if(scenario==='stale'){res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify({id:site_id,org_id:randomUUID()}));return;}
  const data={
    '/self':{privileges:[{scope:'org',org_id,name:'Demo'}]},
    ['/orgs/'+org_id+'/sites']:[{id:site_id,name:'Demo',org_id}],
    ['/sites/'+site_id+'/maps']:[{id:map_id,name:'Demo',site_id}],
    ['/orgs/'+org_id]:{id:org_id},
    ['/sites/'+site_id]:{id:site_id,org_id},
    ['/sites/'+site_id+'/maps/'+map_id]:{id:map_id,site_id},
  }[req.url.split('?')[0].slice(7)];
  assert.ok(data,req.url);
  if(Array.isArray(data)){
    res.setHeader('X-Page-Total',1);
    res.setHeader('X-Page-Page',1);
    res.setHeader('X-Page-Limit',100);
  }
  res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));
});
const live=new WebSocketServer({server:fixture,path:'/api-ws/v1/stream'});
const channel=s=>s.channel.replace('{org_id}',org_id).replace('{site_id}',site_id).replace('{map_id}',map_id);
let opens=0,scenario='',flapUntil=0;
live.on('connection',(socket,req)=>{
  assert.equal(req.headers.host,'api-ws.eu.mist.com');
  assert.equal(req.headers.authorization,'Token '+token);
  socket.once('message',raw=>{
    const ch=JSON.parse(raw).subscribe;
    socket.ch=ch;
    const s=streams.find(item=>channel(item)===ch);
    assert.ok(s);
    opens++;
    const send=(event,data,channel=ch)=>socket.send(JSON.stringify({event,data,channel}));
    if(scenario==='rate'){send('channel_subscribed');setTimeout(()=>socket.send(JSON.stringify({event:'error',code:429,channel:ch})),100);return;}
    if(scenario==='burst'){
      send('channel_subscribed');
      socket.send('broken');
      let n=0;
      const timer=setInterval(()=>{
        for(let i=0;i<100;i++)send('data',{sequence:n++});
        if(n===2000)clearInterval(timer);
      },20);
      socket.once('close',()=>clearInterval(timer));
      return;
    }
    if(scenario==='noAck')return;
    if(scenario==='flap'&&opens<=flapUntil){
      send('channel_subscribed');send('data',{sequence:opens});
      setTimeout(()=>socket.terminate(),100);return;
    }
    if(scenario==='silent'){send('channel_subscribed');return;}
    if(scenario==='denied'){send('subscribe_failed',{secret:'CANARY'});return;}
    if(scenario==='oversized'){send('channel_subscribed');send('data',{value:'x'.repeat(1048576)});return;}
    const sample={...s.sample,...(s.scope==='map'?{map_id}:{}),...(s.scope!=='org'?{site_id}:{})};
    send('data',{bad:true});
    send('channel_subscribed');
    send('data',{bad:true},ch+'/other');
    send('data',{...s.sample,org_id:randomUUID(),bad:true});
    send('data',sample);
    send('data',JSON.stringify(sample));
  });
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let cookie='',server;
async function api(path,body,method=body?'POST':'GET') {
  const response=await fetch('http://127.0.0.1:5678/rest/'+path,{method,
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
  async function until(fn,label){
    for(let i=0;i<160;i++){if(fn())return;await wait(100);}
    throw Error('timeout '+label+' opens='+opens+' sockets='+live.clients.size);
  }
  const workflows=[];
  const loc=value=>({__rl:true,mode:'id',value});
  for(const [index,s] of streams.entries()){
    const delivery=['individual','size','time'][index%3];
    const node={id:randomUUID(),name:'Stream',type:'CUSTOM.mistWebSocketTrigger',typeVersion:1,position:[0,0],
      credentials:{mistTokenApi},parameters:{stream:s.id,orgId:loc(org_id),siteId:loc(site_id),mapId:loc(map_id),
        advancedOptions:!index?{verbose:true,concurrency:1,rate:10}:{verbose:false,concurrency:0,rate:0},
        testMode:index===0?'sample':'live',delivery,...(delivery!=='individual'&&{batchOptions:{...(delivery==='size'&&{size:2}),ms:250}})}};
    const workflow=await api('workflows',{name:'Stream '+s.id,nodes:[node,{id:randomUUID(),type:'n8n-nodes-base.noOp',name:'End',typeVersion:1,position:[250,0],parameters:{}},
        {id:randomUUID(),type:'n8n-nodes-base.noOp',name:'Status',typeVersion:1,position:[250,200],parameters:{}}],
      connections:{Stream:{main:[[{node:'End',type:'main',index:0}],[{node:'Status',type:'main',index:0}]]}},settings:{executionOrder:'v1',saveDataSuccessExecution:'all',saveManualExecutions:true}});
    const path='workflows/'+workflow.id;
    const saved=(await api(path)).nodes[0].parameters;
    assert.deepEqual(saved.advancedOptions,node.parameters.advancedOptions);
    if(delivery!=='individual')assert.deepEqual(saved.batchOptions,node.parameters.batchOptions);
    function results(name='End'){
      const rows=db.prepare("select e.status,d.data from execution_entity e join execution_data d on e.id=d.executionId where e.workflowId=? and e.status in ('success','error')").all(workflow.id);
      return rows.flatMap(row=>{
        const run=parse(row.data).resultData;
        if(row.status==='error')throw Error(run.error?.message);
        return (run.runData[name]?.[0].data.main[0]??[]).map(item=>item.json);
      });
    }
    if(!index){
      await api(path+'/run',{triggerToStartFrom:{name:node.name}});
      await until(()=>results().length,'sample');
      assert.equal(results()[0].synthetic,true);assert.equal(reads,0);assert.equal(opens,0);
      for(const [methodName,field,id] of [['organizations','orgId',org_id],['sites','siteId',site_id],['maps','mapId',map_id]]){
        const found=await api('dynamic-node-parameters/resource-locator-results',{
          workflowId:workflow.id, methodName,path:'parameters.'+field,filter:'Demo',
          nodeTypeAndVersion:{name:node.type,version:1},credentials:node.credentials,
          currentNodeParameters:{...node.parameters,loadLists:true}});
        assert.equal(found.results[0].value,id);
      }
      console.log('Verified all three searchable selectors');
    }
    await api(path+'/activate',{versionId:workflow.versionId});
    await until(()=>results().filter(x=>!x.synthetic).length>=2,s.id);
    for(const row of results()){
      assert.equal(row.channel,channel(s));assert.equal(row.stream,s.id);
      if(!row.synthetic)assert.equal(row.cloud,'api.eu.mist.com');
      assert.ok(!row.data.bad);assert.equal(row.scope.org_id,org_id);
    }
    const sizes=db.prepare("select d.data from execution_entity e join execution_data d on e.id=d.executionId where e.workflowId=? and e.status='success'").all(workflow.id)
      .flatMap(row=>parse(row.data).resultData.runData.End?.map(x=>x.data.main[0].length)??[]);
    assert.ok(sizes.includes(index%3?2:1));
    workflows.push({path,results});
    console.log('Verified',s.id,delivery);
    if(index===1){
      await api(path+'/run',{triggerToStartFrom:{name:node.name}});
      await until(()=>results().length===4&&live.clients.size===2,'isolated live test');
    }
  }
  assert.equal(live.clients.size,14);
  const old=opens;
  [...live.clients].find(ws=>ws.ch===channel(streams[0])).terminate();
  await until(()=>opens>old && workflows[0].results().length>=5,'reconnect');
  await until(()=>['gap','resubscribed','dropped'].every(key=>workflows[0].results('Status').some(r=>r.status===key)),'diagnostics');
  console.log('Verified gap, subscription recovery and dropped message diagnostics');
  const batchSocket=[...live.clients].find(ws=>ws.ch===channel(streams[2]));
  for(let i=0;i<10;i++)batchSocket.send(JSON.stringify({event:'data',channel:batchSocket.ch,
    data:{...streams[2].sample,...(streams[2].scope==='map'?{map_id}:{}),...(streams[2].scope!=='org'?{site_id}:{}),queuedIndex:i}}));
  batchSocket.close(1001);
  const drained=()=>workflows[2].results().filter(row=>row.data?.queuedIndex!==undefined);
  await until(()=>drained().length===10 && live.clients.size===14,'partial batch across disconnect');
  assert.deepEqual(drained().map(r=>r.data.queuedIndex),Array.from({length:10},(_,i)=>i));
  assert.ok(drained().every(r=>r.generation===1));
  console.log('Verified 10 queued updates across disconnect');
  const before=workflows.map(w=>w.results().length);
  const stopped=new Promise(resolve=>server.once('exit',resolve));
  server.kill('SIGTERM');
  await stopped;
  await until(()=>live.clients.size===0,'shutdown');
  await start();
  await until(()=>live.clients.size===14 && workflows.every((w,i)=>w.results().length>=before[i]+2),'restart');
  console.log('Verified restart of all saved subscriptions');
  for(const wf of workflows)await api(wf.path+'/deactivate',{});
  await until(()=>live.clients.size===0,'cleanup');
  const current=await api(workflows[0].path);
  await api(workflows[0].path+'/activate',{versionId:current.versionId});
  await until(()=>live.clients.size===1,'republish');
  await api(workflows[0].path+'/deactivate',{});
  await until(()=>!live.clients.size,'republish cleanup');
  if(process.env.CHECK_EXPIRY){
    scenario='silent';
    const started=Date.now();
    await api(workflows[1].path+'/run',{triggerToStartFrom:{name:'Stream'}});
    await until(()=>live.clients.size===1,'manual idle');
    for(let i=0;i<130&&live.clients.size;i++)await wait(1000);
    assert.equal(live.clients.size,0);
    assert.ok(Date.now()-started>=119000);
    console.log('Verified actual manual listener expiry');
  }
  {
    const base=await api(workflows[9].path);
    const copy=async(name,extra={},two=false,slow=false)=>{
      const node={...base.nodes[0],id:randomUUID(),parameters:{...base.nodes[0].parameters,...extra}};
      const nodes=[node,...base.nodes.slice(1).map(n=>({...n,id:randomUUID()}))];
      const connections=structuredClone(base.connections);
      if(two){
        nodes.push({...node,id:randomUUID(),name:'Other',parameters:{...node.parameters,stream:'site-devices-stats'}});
        connections.Other=structuredClone(connections.Stream);
      }
      if(slow)Object.assign(nodes[1],{type:'n8n-nodes-base.wait',typeVersion:1.1,parameters:{resume:'timeInterval',amount:1,unit:'seconds'}});
      const wf=await api('workflows',{name,nodes,connections,settings:base.settings});
      const path='workflows/'+wf.id;
      const runs=()=>db.prepare("select e.status,d.data from execution_entity e join execution_data d on e.id=d.executionId where e.workflowId=? and e.status in ('success','error')").all(wf.id).map(r=>parse(r.data).resultData);
      const rows=(key='End')=>runs().flatMap(run=>run.runData[key]?.[0].data?.main[0].map(item=>item.json)??[]);
      return {path,rows,runs,start:()=>api(path+'/activate',{versionId:wf.versionId}),stop:()=>api(path+'/deactivate',{}),
        run:()=>api(path+'/run',{triggerToStartFrom:{name:'Stream'}})};
    };
    const demo=await copy('Sample sequence',{stream:'site-devices-stats',testMode:'sample',sampleOptions:{sampleCount:3,deviceType:'switch',simulateRecovery:true}});
    const count=reads;
    await demo.run();
    await until(()=>demo.rows().length===3,'sequence');
    assert.equal(demo.rows()[0].data.type,'switch');
    assert.equal(demo.rows('Status').length,2);
    assert.equal(count,reads);
    console.log('Verified offline device sequence and recovery');
    if(process.env.STRESS){
      for(const invalid of ['401','403','stale','denied','oversized']){
        scenario=invalid;
        const test=await copy('Failure '+invalid);
        const prev=opens;
        await test.run();
        await until(()=>test.runs().some(r=>r.error),'failure '+invalid);
        assert.ok(!JSON.stringify(test.runs()).includes('CANARY'));
        assert.equal(test.rows().length,0);
        if(['401','403','stale'].includes(invalid))assert.equal(opens,prev);
        await until(()=>!live.clients.size,'failure cleanup');
        console.log('Verified',invalid);
      }
      for(scenario of ['silent','noAck']){
      const cancel=await copy('Cancellation');
      const running=await cancel.run();
      await until(()=>live.clients.size===1,'manual cancel');
      await api('executions/'+running.executionId+'/stop',{});
      await until(()=>!live.clients.size,'cancel cleanup');
      console.log('Verified manual cancellation',scenario);
      }
      scenario='flap';
      flapUntil=opens+3;
      const unstable=await copy('Flapping connection',{advancedOptions:{verbose:true}});
      await unstable.start();
      await until(()=>unstable.rows('Status').filter(r=>r.status==='reconnecting').length>=3,'flapping');
      assert.deepEqual(unstable.rows('Status').filter(r=>r.status==='reconnecting').map(r=>r.attempt).sort(),[1,2,3]);
      await until(()=>unstable.rows().some(r=>r.generation===4),'flapping recovery');
      await unstable.stop();
      await until(()=>!live.clients.size,'flapping cleanup');
      console.log('Verified escalating backoff through three short connections');
      scenario='';
      const multi=await copy('Dual subscriptions',{},true);
      await multi.start();
      await until(()=>live.clients.size===2&&new Set(multi.rows().map(r=>r.stream)).size===2,'dual listeners');
      const nextToken=randomUUID();
      await api('credentials/'+mistTokenApi.id,{name:mistTokenApi.name,type:'mistTokenApi',data:{token:nextToken,cloud:'api.eu.mist.com'}},'PATCH');
      token=nextToken;
      const prev=opens;
      for(const ws of live.clients)ws.terminate();
      await until(()=>opens>=prev+2&&multi.rows().some(r=>r.generation===2),'rotated credential');
      await multi.stop();
      await until(()=>!live.clients.size,'dual cleanup');
      console.log('Verified duplicate workflow, two listeners and credential rotation');
      scenario='burst';
      const heavy=await copy('Slow consumer',{delivery:'size',batchOptions:{size:100,ms:200},advancedOptions:{concurrency:1,rate:2,verbose:true}},false,true);
      await heavy.start();
      await until(()=>heavy.rows('Status').some(r=>r.status==='queue_overflow'),'overflow');
      await until(()=>heavy.rows().length>=300,'slow consumer');
      assert.ok(heavy.rows('Status').every(r=>r.queued<=500&&r.inFlight<=1));
      await heavy.stop();
      await until(()=>!live.clients.size,'burst cleanup');
      console.log('Verified slow workflow, capacity and loss diagnostics');
      scenario='rate';
      const limited=await copy('Rate limit',{advancedOptions:{verbose:true}});
      await limited.start();
      await until(()=>limited.rows('Status').some(r=>r.status==='rate_limited'&&r.delayMs>=60000),'rate delay');
      await limited.stop();
      await until(()=>!live.clients.size,'rate cleanup');
      console.log('Verified rate-limit backoff and cancellation');
    }
  }
  db.close();
  console.log('Verified manual sample, manual live test, parallel activation, reconnect and cleanup');
})().catch(err=>{console.error(err.stack);process.exitCode=1;}).finally(()=>{
  server?.kill('SIGTERM');for(const ws of live.clients)ws.terminate();fixture.close();
});
