import test from 'node:test';
import assert from 'node:assert/strict';
import { collectCommand } from '../lib/command-results.ts';
import { compileCommands } from '../scripts/command-results.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import policies from '../oas/api-overrides.json' with { type:'json' };
import spec from '../oas/mist.openapi.json' with { type:'json' };
import { Mist } from '../nodes/Mist/Mist.node.ts';

const credentials = { cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' };
const site = '54000000-0000-4000-8000-000000000001';
const device = '00000000-0000-0000-1000-020000000003';
const channel = '/sites/' + site + '/devices/' + device + '/cmd';
const ack = { channel, event:'channel_subscribed' };
const frame = (raw:any,session='test') => ({ channel,event:'data',data:{ session,raw } });
const action = (id:string) => catalog.operations.find(o=>o.id===id)!;
const bounce = action('bounceDevicePort');
function fixture(op = bounce) {
  const plan = { method:'POST',query:{},url:'https://' + credentials.cloud + op.path.replace('{site_id}',site).replace('{device_id}',device) };
  const cancel = new AbortController();
  const state = { calls:0, closed:0, opened:0, subscribe:'', url:'', auth:'', body:{} as any };
  const socket:any = { close:()=>state.closed++,send:(v:string)=>state.subscribe=JSON.parse(v).subscribe };
  const send = (v:any) => socket.onmessage?.({ data:JSON.stringify(v) });
  const start = (after:()=>void = ()=>{}, before:()=>void = ()=>send(ack), timeout=30) =>
    collectCommand(op, plan, credentials, timeout, cancel.signal, async ()=>{
      state.calls++;
      after();
      return { pages:[{ body:state.body,headers:{},statusCode:200 }],records:[state.body],complete:true };
    },(url,headers)=>{
      state.opened++;
      state.url=url;
      state.auth=headers.Authorization;
      queueMicrotask(()=>{ socket.onopen(); before(); });
      return socket;
    });
  state.body = { session:'test' };
  return { start,state,send,plan,cancel,socket };
}

test('discovery separates channel, eligibility and completion, and refuses stale assumptions',()=>{
  const operations = catalog.operations.map(({ command,...rest })=>rest);
  const { report } = compileCommands(spec,{ operations },policies.commandResults);
  assert.equal(report.length,catalog.operations.length);
  assert.equal(report.filter(r=>r.classification==='OAS').length,21);
  assert.equal(report.filter(r=>r.classification==='Override').length,6);
  assert.equal(report.filter(r=>r.completion==='No verified marker').length,22);
  for (const id of ['validateOrgIdpCredential','runSiteSrxTopCommand','createSiteDeviceShellSession']) assert.equal(action(id).command,undefined);
  assert.throws(()=>compileCommands(spec,{ operations },{ unknown:{} }),/Unused/);
  assert.throws(()=>compileCommands(spec,{ operations },{ ping:policies.commandResults.clear_arp }),/Incompatible/);
  const controls = new Mist().description.properties.filter(p=>p.name.startsWith('collect_'));
  assert.equal(controls.length,27);
  for (const field of controls) {
    assert.equal(field.default,false);
    assert.deepEqual(field.displayOptions?.show?.executionMode,['request']);
    assert.deepEqual(field.displayOptions?.show?.operation,[field.name.slice(8)]);
  }
});

test('early data requires exact subscription, channel, session and terminal text',async()=>{
  const f=fixture();
  const { commandResult:r }=await f.start(()=>{
    f.send(frame('wrong','another'));
    f.send({ ...frame('wrong'),channel:channel+'/' });
    f.send(frame('not Port bounce complete.'));
    f.send(frame('Port bounce complete.'));
  },()=>{ f.send(frame('old')); f.send(ack); f.send(ack); });
  assert.equal(f.state.url,'wss://api-ws.eu.mist.com/api-ws/v1/stream');
  assert.equal(f.state.auth,'Token '+credentials.token);
  assert.equal(f.state.subscribe,channel);
  assert.equal(f.state.calls,1);
  assert.equal(f.state.closed,1);
  assert.deepEqual(r.output,['not Port bounce complete.','Port bounce complete.']);
  assert.equal(r.status,'completed');
});

test('missing session, cancellation, disconnect, invalid message and budgets never replay',async()=>{
  for (const reason of ['missingSession','cancelled','disconnected','invalidMessage','bufferLimit','socketError']) {
    const f=fixture();
    const { commandResult:r }=await f.start(()=>{
      f.send(frame('first'));
      if (reason==='missingSession') f.state.body={};
      if (reason==='cancelled') f.cancel.abort();
      if (reason==='disconnected') f.socket.onclose();
      if (reason==='invalidMessage') f.socket.onmessage({ data:'{' });
      if (reason==='bufferLimit') f.send(frame('x'.repeat(1024*1024)));
      if (reason==='socketError') f.socket.onerror();
    });
    assert.equal(r.reason,reason);
    assert.equal(r.status,reason==='missingSession'?'unknown':'partial');
    assert.equal(f.state.calls,1);
    assert.equal(f.state.closed,1);
  }
  const f=fixture();
  await assert.rejects(f.start(()=>{ throw Error('HTTP failure'); }),/HTTP failure/);
  assert.equal(f.state.closed,1);
  assert.equal(f.state.calls,1);
});

test('preflight rejects unexpected hosts, timeout values and absent acknowledgment',async()=>{
  const f=fixture();
  await assert.rejects(f.start(undefined,undefined,121),/timeout/);
  f.plan.url+='/';
  await assert.rejects(f.start(),/target/);
  assert.equal(f.state.opened,0);
  for (const stop of ['cancel','subscribe_failed','close']) {
    const g=fixture();
    await assert.rejects(g.start(undefined,()=>{
      g.send({ ...ack,channel:'foreign' });
      if (stop==='cancel') g.cancel.abort();
      else if (stop==='close') g.socket.onclose();
      else g.send({ event:stop,channel });
    }),/not sent/);
    assert.equal(g.state.calls,0);
    assert.equal(g.state.closed,1);
  }
});

test('nested MAC must belong to the exact device and outer channel',async()=>{
  const f=fixture(action('releaseSiteSsrDhcpLease'));
  const wrap=(inner:string)=>f.send({ event:'data',channel,data:JSON.stringify({ ...frame('Successfully released DHCP lease.'),channel:inner }) });
  const { commandResult:r }=await f.start(()=>{
    wrap(channel.replace(device,'020000000004'));
    wrap(channel.replace(device,'020000000003'));
  });
  assert.equal(r.status,'completed');
  assert.equal(r.output.length,1);
});

test('subscription, first result, idle and total timers close without claiming completion',async t=>{
  t.mock.timers.enable({ apis:['setTimeout'] });
  const f=fixture();
  const failure=assert.rejects(f.start(undefined,()=>{}),/subscriptionTimeout/);
  t.mock.timers.tick(10001);
  await failure;
  for (const [why,ms] of [['firstResultTimeout',15001],['idle',3001],['deadline',1001]] as const) {
    const g=fixture(action('pingFromDevice'));
    const result=g.start(()=>{ if (why!=='firstResultTimeout') g.send(frame('Port bounce complete.')); },undefined,why==='deadline'?1:30);
    await new Promise(resolve=>setImmediate(resolve));
    t.mock.timers.tick(ms);
    assert.equal((await result).commandResult.reason,why);
    assert.equal(g.state.closed,1);
  }
});

test('Preview, mock modes, stale switches and unconfirmed requests never connect', async t=>{
  let sockets=0, calls=0;
  t.mock.method(globalThis,'WebSocket',function(){ sockets++; throw Error('unexpected connection'); });
  const node=new Mist();
  const inputs:any={ scope:bounce.scope, resource:bounce.resource,operation:bounce.id,
    path_site_id:site,path_device_id:device,body:'{"ports":["ge-0/0/0"]}',collect_bounceDevicePort:true };
  const run=()=>node.execute.call({
    getInputData:()=>[{ json:{} }], getCredentials:async()=>credentials,
    getNodeParameter:(name:string,_:number,fallback:unknown)=>inputs[name] ?? fallback,
    getNode:()=>({ name:'Mist',typeVersion:1.1 }),continueOnFail:()=>false,
    helpers:{ httpRequest:async()=>{ calls++; return { statusCode:200,headers:{},body:{ session:'test' } }; } },
  } as any);
  for (const mode of ['request','mock','both']) {
    inputs.previewOutput=mode;
    await run();
  }
  inputs.executionMode='request';
  await assert.rejects(run(),/Confirm Action/);
  assert.equal(calls,0);
  inputs.confirm_bounceDevicePort=true;
  inputs.collect_pingFromDevice=true;
  delete inputs.collect_bounceDevicePort;
  assert.deepEqual((await run())[0][0].json,{ session:'test' });
  assert.equal(calls,1);
  assert.equal(sockets,0);
});

test('a buffered terminal marker survives early close and unrelated messages consume the shared cap', async()=>{
  const f=fixture();
  const result=await f.start(()=>{ f.send(frame('Port bounce complete.')); f.socket.onclose(); });
  assert.equal(result.commandResult.status,'completed');
  const g=fixture();
  const capped=await g.start(()=>{ for(let i=0;i<512;i++) g.send(frame('noise','unrelated')); });
  assert.equal(capped.commandResult.reason,'bufferLimit');
  assert.deepEqual(capped.commandResult.output,[]);
});
