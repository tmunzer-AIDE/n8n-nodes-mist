import { schedule, cancel } from './deadline';
import { createHash } from 'node:crypto';
import type { IDataObject, ICredentialDataDecryptedObject } from 'n8n-workflow';
import { streams } from '../generated/websocket-coverage.json';
import { decode, nativeSocket, streamUrl, type Connect, type Socket } from './websocket-client';
import { MistApiError } from './diagnostics';
import { uuid } from './webhook-diagnostics';

export function subscription(id:unknown, org:unknown, site?:unknown, map?:unknown) {
  const stream=streams.find(s=>s.id===id);
  if(!stream) throw Error('Select a documented Mist stream');
  const scope:Record<string,string>={};
  for(const [key,value] of Object.entries({org_id:org,site_id:site,map_id:map})){
    if(key!=='org_id' && !stream.channel.includes('{'+key+'}'))continue;
    if(!uuid(value))throw Error('Select a valid '+key);
    scope[key]=value;
  }
  const channel=stream.channel.replace(/\{(\w+)\}/g,(_,key)=>scope[key]);
  return {stream,scope,channel};
}
// Reserve headroom for finite commands. This ledger is local to this n8n process.
const attempts=new Map<string,number[]>();
export function reserveStreamConnection(token:string,now=Date.now()){
  const key=createHash('sha256').update(token).digest('hex');
  for(const [id,times] of attempts){
    if(times[times.length-1] <= now-3600000)attempts.delete(id);
  }
  const recent=(attempts.get(key)??[]).filter(time=>time>now-3600000);
  if(recent.length>=1800)return false;
  recent.push(now);
  attempts.set(key,recent);
  return true;
}

type Target=ReturnType<typeof subscription>;
export function message(target:Target, raw:unknown, synthetic=false):IDataObject|undefined {
  const {stream,channel,scope}=target;
  const data=decode(raw);
  if(!data || !Object.keys(data).length || Object.entries(scope).some(([k,id])=>k in data && data[k]!==id))return;
  if(stream.eventType && data.event_type!==stream.eventType)return;
  const key=stream.identity;
  let source:IDataObject={};
  for(const path of stream.timePaths){
    const value=path.startsWith('detail.')?decode(data.detail)?.[path.slice(7)]:data[path];
    if(typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<1e11){
      source={source_at:new Date(value*1000).toISOString(),source_field:path};
      break;
    }
  }
  return {...source,stream:stream.id,channel,scope,synthetic,received_at:new Date().toISOString(),
    ...(key && typeof data[key]==='string' && {entity:{[key]:data[key]}}),data:data as IDataObject};
}
export function sample(target:Target,index=0,deviceType='') {
  const examples=target.stream.examples;
  const data:Record<string,unknown>=structuredClone(examples[index%examples.length]);
  if(deviceType && (target.stream.deviceTypes as string[]).includes(deviceType)){
    const allowed=(target.stream.deviceFields as Record<string,string[]>)[deviceType];
    for(const key of Object.keys(data))if(!allowed.includes(key))delete data[key];
    data.type=deviceType;
  }
  if(typeof data.rssi==='number')data.rssi-=index;
  if(typeof data.uptime==='number')data.uptime+=index;
  if(typeof data.tx_bytes==='number')data.tx_bytes+=index*100;
  const detail=decode(data.detail);
  if(target.stream.eventType && detail && index){
    detail.progress=Math.min(100,45+index*30);
    if(detail.progress===100)detail.status='completed';
  }
  for(const obj of [data,detail])if(obj)for(const key of ['timestamp','last_seen']){
    if(typeof obj[key]==='number')obj[key]+=index;
  }
  for(const [k,id] of Object.entries(target.scope))if(target.stream.fields.includes(k))data[k]=id;
  return message(target,data,true)!;
}

export type Delivery={mode:string,size:number,ms:number,rate?:number,concurrency?:number,verbose?:boolean};
type Hooks={
  credentials:()=>Promise<ICredentialDataDecryptedObject>;
  emit:(rows:IDataObject[])=>void|Promise<unknown>;
  diagnostic:(info:IDataObject)=>void;
  failed:(err:Error)=>void;
  manual:boolean;
};

// All state belongs to this activation. A stale event or late credential read can never reopen it.
export function listen(target:Target, delivery:Delivery, hooks:Hooks, connect:Connect=nativeSocket) {
  const {mode,size,ms,rate=0,concurrency=0,verbose=false}=delivery;
  if(!['individual','time','size'].includes(mode)||!Number.isInteger(size)||size<1||size>500||
    !Number.isInteger(ms)||ms<100||ms>60000||![rate,concurrency].every(x=>Number.isInteger(x)&&x>=0&&x<=100))
    throw Error('Check stream batch size, interval, rate and concurrency');
  let socket:Socket|undefined, stopped=false, acknowledged=false, activated=false;
  const queue:{row:IDataObject,arrival:number,length:number}[]=[];
  let bytes=0, failures=0, generation=0, dropped=0, cloudUrl='', cloud='';
  let invalid=0, overflow=0, received=0, delivered=0, busy=0, next=0, renewal=false;
  let timer:AbortController|undefined, batch:AbortController|undefined, deadline:AbortController|undefined;
  let ready!:()=>void, reject!:(err:Error)=>void;
  const subscribed=new Promise<void>((ok,fail)=>{ready=ok;reject=fail;});
  function report(status:string,extra:IDataObject={}){
    if(!hooks.manual && activated && !stopped)hooks.diagnostic({status,cloud,stream:target.stream.id,
      channel:target.channel,generation,dropped,received,delivered,queued:queue.length,queuedBytes:bytes,
      inFlight:busy,at:new Date().toISOString(),...extra});
  }
  function losses(){
    if(!dropped)return;
    report('dropped',{invalid,overflow});
    if(verbose&&invalid)report('invalid_message',{count:invalid});
    if(verbose&&overflow)report('queue_overflow',{count:overflow});
    dropped=invalid=overflow=0;
  }
  let lossTimer:AbortController|undefined;
  function discard(full=false){
    dropped++;
    if(full)overflow++;else invalid++;
    if(!lossTimer)lossTimer=schedule(()=>{lossTimer=undefined;losses();},1000);
  }
  const cap=mode==='individual'?1:mode==='size'?size:500;
  const spacing=rate?Math.ceil(1000/rate):mode==='individual'?10:0;
  // During backoff the previous generation can drain immediately. A blocked
  // downstream execution must not delay reconnection or mix two generations.
  const draining=()=>!acknowledged || queue[0]?.row.generation!==generation;
  function scheduleBatch(){
    if(stopped||!queue.length||batch||concurrency&&busy>=concurrency)return;
    const due=draining()||queue.length>=cap?0:queue[0].arrival+ms;
    batch=schedule(flush,Math.max(1,Math.max(next,due)-Date.now()));
  }
  function flush(){
    batch=undefined;
    if(stopped)return;
    losses();
    // Drain full batches in bounded turns. A partial batch keeps its first arrival deadline.
    for(let i=0;i<64&&queue.length&&!stopped;i++){
      if(concurrency&&busy>=concurrency)break;
      if(i && (spacing||!draining()&&queue.length<cap&&Date.now()<queue[0].arrival+ms))break;
      let count=1;
      while(count<cap && count<queue.length && queue[count].row.generation===queue[0].row.generation)count++;
      const pending=queue.splice(0,count);
      for(const entry of pending)bytes-=entry.length;
      next=Date.now()+spacing;
      delivered+=pending.length;
      const done=hooks.emit(pending.map(entry=>entry.row));
      if(done && typeof done.then==="function"){
        busy++;
        const release=()=>{busy--;scheduleBatch();};
        done.then(release,release);
      }
      if(hooks.manual)return close();
    }
    scheduleBatch();
  }
  let stable:AbortController|undefined;
  function detach(){
    cancel(timer);cancel(stable);
    const old=socket;
    socket=undefined;
    if(old){
      old.onmessage=old.onclose=old.onerror=old.onopen=null;
      try{if(acknowledged)old.send(JSON.stringify({unsubscribe:target.channel}));}catch{ /* The peer may already be disconnected. */ }
      try{old.close();}catch{ /* The peer may already be disconnected. */ }
    }
    acknowledged=false;
  }
  function close(){
    if(stopped)return;
    stopped=true;
    cancel(deadline);
    cancel(batch);
    cancel(lossTimer);queue.length=0;
    detach();
    if(!activated)reject(Error('Stream listener cancelled'));
  }
  function fail(reason:string){
    if(verbose)report('subscription_failed',{reason});
    const error=Error(reason);
    if(!activated)reject(error);
    close();
    if(activated)hooks.failed(error);
  }
  function disconnect(rateLimited=false,intentional=false){
    detach();
    if(stopped)return;
    renewal=intentional;
    if(hooks.manual || (!intentional && ++failures>5))
      return fail('Mist stream disconnected. Check cloud, token, permissions and connection limits.');
    const base=intentional?0:Math.max(rateLimited?60000:0,1000*2**(failures-1));
    const delayMs=Math.round(base*(1+Math.random()/4));
    if(activated){
      cancel(batch);batch=undefined;
      scheduleBatch();
      report('gap',{reason:intentional?'renewal':rateLimited?'rate_limit':'disconnect',delayMs});
      dropped=invalid=overflow=0;
      if(verbose&&!intentional)report(rateLimited?'rate_limited':'reconnecting',{attempt:failures,delayMs});
    }
    timer=schedule(open,delayMs);
  }
  async function open(){
    if(stopped)return;
    let credentials, url;
    try{
      credentials=await hooks.credentials();
      url=streamUrl(credentials);
      if(cloudUrl && cloudUrl!==url)throw Error();
      cloudUrl=url;
      cloud=String(credentials.cloud);
    } catch(error) {
      if(stopped)return;
      if(error instanceof MistApiError){
        if(error.statusCode===429)return disconnect(true);
        if(!error.statusCode||error.statusCode>=500)return disconnect();
      }
      return fail('Check Mist credentials, cloud and selected organization, site or map permissions.');
    }
    if(stopped)return;
    if(!reserveStreamConnection(String(credentials.token)))return fail('Mist connection budget exhausted. Reduce subscriptions and wait before reconnecting.');
    let current:Socket;
    try{current=socket=connect(url,{Authorization:'Token '+credentials.token});}
    catch{return disconnect();}
    generation++;
    let sent=false;
    const active=()=>!stopped && current===socket;
    timer=schedule(()=>disconnect(),10000);
    current.onopen=()=>{
      if(!active())return;
      if(sent)return;
      sent=true;
      try{current.send(JSON.stringify({subscribe:target.channel}));}catch{disconnect();}
    };
    current.onerror=e=>{
      if(!active())return;
      const status=(e as ErrorEvent).error?.statusCode;
      if(status===401||status===403)return fail('Mist denied the stream. Check the API token and scope.');
      disconnect(status===429);
    };
    current.onclose=e=>{
      if(!active())return;
      if([1008,4001,4003,4401,4403].includes(e.code))return fail('Mist denied the stream. Check the API token and scope.');
      disconnect(e.code===4429);
    };
    let lastActivity=0;
    const renew=()=>{
      if(!active())return;
      const remaining=15*60*1000-(Date.now()-lastActivity);
      if(remaining>0)timer=schedule(renew,remaining);
      else disconnect(false,true);
    };
    current.onmessage=({data})=>{
      if(!active()||!sent)return;
      if(typeof data!=='string'||Buffer.byteLength(data)>1024*1024)return fail('Unsupported or oversized Mist stream message');
      const frame=decode(data);
      if(!frame)return discard();
      if(frame.channel!==undefined && frame.channel!==target.channel)return;
      if(frame.event==='subscribe_failed'||frame.event==='error'){
        if(Number(frame.code??frame.status)===429)return disconnect(true);
        return fail('Mist rejected this subscription. Verify access to the selected channel.');
      }
      if(frame.channel!==target.channel)return;
      if(frame.event==='channel_subscribed'&&!acknowledged){
        acknowledged=true;cancel(timer);
        if(activated)report('resubscribed',{renewal});
        else if(verbose&&!hooks.manual)schedule(()=>{if(active())report('subscribed');},1);
        if(renewal&&verbose)report('connection_renewed');
        stable=schedule(()=>{failures=0;},60000);
        activated=true;ready();
        // Native WebSocket answers server pings but has no client ping API.
        // Renew quiet connections without claiming that telemetry is stale.
        lastActivity=Date.now();
        timer=schedule(renew,15*60*1000);
        return;
      }
      if(!acknowledged || frame.event!=='data')return;
      const row=message(target,frame.data);
      if(!row)return discard();
      received++;lastActivity=Date.now();
      row.cloud=cloud;
      row.generation=generation;
      let length:number;
      try{length=Buffer.byteLength(JSON.stringify(row));}
      catch{return fail('Mist stream message exceeded the supported nesting depth');}
      if(queue.length>=500||bytes+length>4*1024*1024)return discard(true);
      bytes+=length;
      queue.push({row,arrival:Date.now(),length});
      if(queue.length===cap){cancel(batch);batch=undefined;}
      scheduleBatch();
    };
  }
  if(hooks.manual)deadline=schedule(()=>fail('No matching Mist update within 120 seconds'),120000);
  void open();
  return {subscribed,close};
}
