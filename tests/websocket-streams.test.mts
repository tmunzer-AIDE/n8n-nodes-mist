import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { compileStreams, streamChanges } from '../scripts/websocket-streams.mjs';
import { subscription, message, sample, listen, reserveStreamConnection } from '../lib/websocket-stream.ts';
import { streamUrl } from '../lib/websocket-client.ts';
import { MistWebSocketTrigger } from '../nodes/MistWebSocketTrigger/MistWebSocketTrigger.node.ts';

const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const report=read('generated/websocket-coverage.json');
const org=randomUUID(),site=randomUUID(),map=randomUUID();
const target=subscription('site-clients-stats',org,site);
test('stream catalog requires vendor and OAS evidence and protects saved keys',()=>{
  const spec=read('oas/mist.openapi.json');
  const pin=read('oas/websocket-samples.json');
  const rules=read('oas/websocket-overrides.json');
  const generated=compileStreams(spec).report;
  assert.deepEqual(JSON.parse(JSON.stringify(generated)),report);
  assert.equal(report.streams.length,14);
  assert.equal(report.streams.filter((s:any)=>s.policy==='automatic').length,8);
  assert.equal(report.excluded.length,3);
  assert.throws(()=>compileStreams(spec,[...pin,pin[0]]));
  assert.throws(()=>compileStreams(spec,pin,{...rules,exclude:{...rules.exclude,unknown:'Unused'}}));
  delete spec.paths['/api/v1/sites/{site_id}/stats/clients'];
  assert.throws(()=>compileStreams(spec));
  assert.deepEqual(streamChanges(report,generated),[]);
  generated.streams[0].channel='/new';
  generated.streams.pop();
  assert.equal(streamChanges(report,generated).length,2);
});
test('all streams have safe offline samples and enforce matching scope and events',()=>{
  for(const s of report.streams){
    const t=subscription(s.id,org,site,map);
    const row=sample(t);
    assert.equal(row.synthetic,true);
    assert.ok(Object.keys(row.data as object).length);
    assert.equal(message(t,{org_id:randomUUID()}),undefined);
    if(s.scope==='map')assert.equal(message(t,{map_id:randomUUID()}),undefined);
    if(s.eventType)assert.equal(message(t,{event_type:'unexpected'}),undefined);
    assert.ok(message(t,JSON.stringify(row.data)));
  }
  assert.throws(()=>subscription('site-pcap',org,site));
  assert.throws(()=>subscription('location-ble-assets',org,site));
  assert.throws(()=>subscription('site-clients-stats',org,'/'));
});
test('all pinned cloud mappings, strict hosts and rolling budget',()=>{
  const token=randomUUID();
  for(const {host} of read('nodes/Mist/generated/catalog.json').clouds){
    assert.equal(streamUrl({cloud:host,token}),'wss://'+host.replace('api.','api-ws.')+'/api-ws/v1/stream');
    assert.throws(()=>streamUrl({cloud:host+'.invalid',token}));
  }
  for(let i=0;i<1800;i++)assert.ok(reserveStreamConnection(token,0));
  assert.equal(reserveStreamConnection(token,3599999),false);
  assert.ok(reserveStreamConnection(token,3600000));
});
function fake(manual=false,settings={}){
  const outputs:any[]=[],diagnostics:any[]=[],errors:Error[]=[],sent:string[]=[],sockets:any[]=[];
  const session=listen(target,{mode:'time',size:2,ms:100,...settings},{
    credentials:async()=>({token:randomUUID(),cloud:'api.eu.mist.com'}),manual,
    emit:rows=>{outputs.push(rows);},diagnostic:row=>diagnostics.push(row),failed:e=>errors.push(e)
  },()=>{
    const socket:any={send:(v:string)=>sent.push(JSON.parse(v)),close:()=>socket.closed=true};
    sockets.push(socket);return socket;
  });
  const frame=(event:string,data?:unknown,channel=target.channel,code?:number)=>sockets.at(-1).onmessage({data:JSON.stringify({event,data,channel,code})});
  return {session,frame,outputs,diagnostics,errors,sent,sockets};
}
test('bounded bursts, exact ack, malformed messages, quiet renewal and cancellation',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const f=fake();await Promise.resolve();
  f.sockets[0].onopen();
  f.frame('channel_subscribed',{},'/other');
  f.frame('data',{early:true});
  f.frame('channel_subscribed');await f.session.subscribed;
  f.frame('data','bad');
  for(let i=0;i<510;i++)f.frame('data',{sequence:i});
  t.mock.timers.tick(100);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.equal(f.outputs.length,1);
  assert.equal(f.outputs[0].length,500);
  assert.equal(f.outputs[0][0].data.sequence,0);
  assert.equal(f.diagnostics[0].dropped,11);
  t.mock.timers.tick(900000);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.equal(f.diagnostics.at(-1).status,'gap');
  f.session.close();
  t.mock.timers.tick(5000);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.equal(f.sockets.length,1);
  assert.ok(f.sockets[0].closed);
});
test('subscription rejection is sanitized, no token or vendor detail in errors',async()=>{
  const f=fake();await Promise.resolve();
  f.sockets[0].onopen();
  f.frame('subscribe_failed','SECRET_CANARY');
  await assert.rejects(f.session.subscribed,/^Error: Mist rejected this subscription\. Verify access to the selected channel\.$/);
  assert.ok(f.sockets[0].closed);
});
test('429 backs off and attempts a fresh subscription, manual timeout cleans up',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const f=fake();await Promise.resolve();
  f.sockets[0].onopen();
  f.frame('error',{},target.channel,429);
  t.mock.timers.tick(59999);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.equal(f.sockets.length,1);
  t.mock.timers.tick(16000);await new Promise<void>(resolve=>setImmediate(resolve));
  f.sockets[1].onopen();f.frame('channel_subscribed');
  await f.session.subscribed;
  f.session.close();
  const m=fake(true);await Promise.resolve();m.sockets[0].onopen();m.frame('channel_subscribed');
  await m.session.subscribed;
  t.mock.timers.tick(120001);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.ok(m.sockets[0].closed);
  assert.equal(m.errors.length,1);
});
test('stale site fails preflight before socket construction',async()=>{
  const params:any={stream:'site-clients-stats',siteId:site,orgId:org};
  const ctx:any={getNodeParameter:(name:string,def:any)=>params[name]??def,getMode:()=> 'trigger',
    getCredentials:async()=>({token:randomUUID(),cloud:'api.eu.mist.com'}),
    helpers:{httpRequest:async()=>({statusCode:200,headers:{},body:{id:site,org_id:randomUUID()}})}};
  await assert.rejects(new MistWebSocketTrigger().trigger.call(ctx),/permissions/);
});
test('a 101-message burst drains in pairs and retains the original final deadline',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const f=fake(false,{mode:'size'});
  await Promise.resolve();
  f.sockets[0].onopen();f.frame('channel_subscribed');await f.session.subscribed;
  for(let i=0;i<101;i++)f.frame('data',{i});
  t.mock.timers.tick(1);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.equal(f.outputs.length,50);
  t.mock.timers.tick(99);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.deepEqual(f.outputs.flat().map(x=>x.data.i),Array.from({length:101},(_,i)=>i));
  f.session.close();
});
test('a single update cannot reset the retry budget of an unstable socket',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const f=fake(false,{verbose:true});
  await Promise.resolve();
  for(let i=0;i<6;i++){
    const socket=f.sockets[i];
    socket.onopen();f.frame('channel_subscribed');await f.session.subscribed;
    f.frame('data',{rssi:-60});
    socket.onclose({code:1006});
    t.mock.timers.tick(21000);await new Promise<void>(resolve=>setImmediate(resolve));
  }
  assert.equal(f.sockets.length,6);
  assert.equal(f.errors.length,1);
  assert.equal(f.diagnostics.at(-1).status,'subscription_failed');
});
test('cancel while credentials resolve or before acknowledgment leaves no open socket',async()=>{
  for(const early of [true,false]){
    const f=fake();
    if(!early)await Promise.resolve();
    f.session.close();
    await assert.rejects(f.session.subscribed,/cancelled/);
    assert.ok(early?!f.sockets.length:f.sockets[0].closed);
  }
});
test('schema-backed sample variants preserve partial data and infer measurement times',()=>{
  const device=subscription('site-devices-stats',org,site);
  for(const type of ['ap','switch','gateway']){
    const row=sample(device,2,type);
    assert.equal((row.data as any).type,type);
    assert.equal(row.source_at,'2023-11-14T22:13:22.000Z');
  }
  const location=subscription('location-wi-fi-client-unconnected',org,site,map);
  assert.ok('x_m' in (sample(location,1).data as any));
  const upgrade=subscription('site-devices-upgrades',org,site);
  assert.equal((sample(upgrade,2).data as any).detail.progress,100);
  assert.equal((sample(upgrade).data as any).detail.progress,45);
  assert.deepEqual(message(device,{unknown:false})?.data,{unknown:false});
  assert.equal(message(device,{last_seen:'unknown'})?.source_at,undefined);
});
test('nested type changes, dropped example variants and event drift block upgrades',()=>{
  const next=structuredClone(report);
  next.streams.find((s:any)=>s.id==='site-devices-stats').variants[0].shape['ip_stat.ip']=['number'];
  next.streams.find((s:any)=>s.variants.length===2).variants.pop();
  next.streams.find((s:any)=>s.id==='org-mxedge-stats').variants[0].event='new';
  assert.equal(streamChanges(report,next).length,3);
});

test('a disconnect drains ten queued rows before the next socket opens',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const f=fake(false,{ms:60000});
  await Promise.resolve();
  f.sockets[0].onopen();f.frame('channel_subscribed');await f.session.subscribed;
  for(let i=0;i<10;i++)f.frame('data',{i});
  f.sockets[0].onclose({code:1006});
  t.mock.timers.tick(1);await new Promise<void>(resolve=>setImmediate(resolve));
  assert.deepEqual(f.outputs.flat().map(row=>row.data.i),Array.from({length:10},(_,i)=>i));
  assert.equal(f.sockets.length,1);
  assert.equal(f.diagnostics[0].dropped,0);
  assert.equal(f.diagnostics[0].queued,10);
  f.session.close();
});

test('busy consumers preserve ordering without joining generations or emitting on shutdown',async t=>{
  t.mock.timers.enable({apis:['setTimeout','Date'],now:1000});
  const sockets:any[]=[], batches:any[]=[];
  let release!:()=>void;
  const blocked=new Promise<void>(ok=>{release=ok;});
  const session=listen(target,{mode:'size',size:2,ms:500,concurrency:1},{
    manual:false,credentials:async()=>({token:randomUUID(),cloud:'api.eu.mist.com'}),
    emit:rows=>{batches.push(rows);if(batches.length===1)return blocked;},
    diagnostic:()=>{},failed:err=>assert.fail(err),
  },()=>{const socket:any={send(){},close(){}};sockets.push(socket);return socket;});
  const tick=async(ms:number)=>{t.mock.timers.tick(ms);await new Promise<void>(ok=>setImmediate(ok));};
  function send(event:string,i=0){sockets.at(-1).onmessage({data:JSON.stringify({event,data:{i},channel:target.channel})});}
  await tick(1);sockets[0].onopen();send('channel_subscribed');await session.subscribed;
  send('data',1);send('data',2);await tick(1);
  send('data',3);sockets[0].onclose({code:1006});
  await tick(1500);sockets[1].onopen();send('channel_subscribed');send('data',4);
  assert.equal(batches.length,1);
  release();await tick(0);await tick(1);await tick(501);
  assert.deepEqual(batches.map(rows=>rows.map((r:any)=>[r.data.i,r.generation])),[[[1,1],[2,1]],[[3,1]],[[4,2]]]);
  send('data',5);session.close();await tick(1000);
  assert.equal(batches.length,3);
});
