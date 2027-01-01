// Run in a disposable editor container. No access to existing credentials or workflow data.
const { execFileSync, spawn } = require('node:child_process');
const { writeFileSync, mkdtempSync } = require('node:fs');
const { createHmac, randomBytes, randomUUID } = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const { parse } = require('/usr/local/lib/node_modules/n8n/node_modules/flatted');
const assert = require('node:assert/strict');
const folder = mkdtempSync('/tmp/trigger-');
const env = { ...process.env, N8N_USER_FOLDER: folder, N8N_LISTEN_ADDRESS: '127.0.0.1',
  N8N_RUNNERS_ENABLED: 'false', N8N_PORT: '5691', N8N_RUNNERS_BROKER_PORT: '5692' };
const cli = (...args) => execFileSync('n8n', args, { env, stdio: 'inherit' });
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const secret = randomBytes(32).toString('hex');
const orgId = fixtures.alarms.events[0].org_id;
const siteId = fixtures.alarms.events[0].site_id;
const { topics } = require('/opt/mist-prototype/dist/generated/webhook-coverage.json');
assert.deepEqual(Object.keys(fixtures),topics.map(t=>t.topic));
const selected = topics.filter(t=>!t.diagnostic).map(t=>t.topic);
const routes = ['site','org','legacy'];
const bindings = routes.map(route => ({
  id: randomUUID(), name: 'Synthetic ' + route, type: 'mistWebhookApi',
  data: { scope:route==='org'?'org':'site', orgId, ...(route==='org'?{}:{siteId}), secret:secret + route },
}));
const workflows = bindings.map(({id,name,data:{scope}},index) => ({
  id: randomUUID(), name, active: false, settings: { executionOrder:'v1', saveDataSuccessExecution:'all' },
  nodes: [{ id: randomUUID(), webhookId:randomUUID(), name:'Receiver', type:'CUSTOM.mistTrigger', typeVersion:1,
    position:[0,0], credentials:{ mistWebhookApi:{id,name} },
    parameters:{ deliveryOptions:{deduplicate:index===0},topics:routes[index]==='legacy'?['alarms','device-events']:selected, emitPing:routes[index]!=='legacy', output:scope==='site'?'events':'envelope' } },
    {id:randomUUID(), name:'Delivered', type:'n8n-nodes-base.noOp', typeVersion:1, position:[250,0], parameters:{} }],
  connections:{ Receiver:{main:[[{node:'Delivered',type:'main',index:0}]]} }
}));
const base='http://127.0.0.1:5691';
let server;
(async()=>{
// n8n 3 creates the active credential encryption key on first server startup.
if (Number(require('/usr/local/lib/node_modules/n8n/package.json').version.split('.')[0]) >= 3) {
  server = spawn('n8n',['start'],{env,stdio:['ignore','inherit','inherit']});
  const stopped = new Promise(resolve=>server.once('exit',resolve));
  let ready=false;
  for(let i=0;i<180 && server.exitCode===null;i++){
    if(await fetch(base+'/healthz/readiness').then(r=>r.ok).catch(()=>false)){ ready=true; break; }
    await wait(500);
  }
  assert.ok(ready,'Initial n8n startup failed');
  server.kill('SIGTERM');
  await stopped;
}
for (const [type,list] of [['credentials',bindings],['workflow',workflows]]) {
  const file = folder + '/' + type + '.json';
  writeFileSync(file, JSON.stringify(list), {mode:0o600});
  cli('import:' + type, '--input=' + file);
}
for (const workflow of workflows) cli('publish:workflow', '--id=' + workflow.id);
server = spawn('n8n',['start'],{env,stdio:['ignore','inherit','inherit']});
const expected = [];
async function send(payload, status, scope='site', mode='valid') {
  const id = workflows[routes.indexOf(scope)].nodes[0].webhookId;
  const body = ' \n' + JSON.stringify(payload,null,2) + '\r\n';
  const mac = createHmac('sha256', secret + scope).update(mode==='bad'?body.trim():body).digest('hex');
  const headers = { 'Content-Type':'application/json; charset=utf-8' };
  if (mode!=='missing') headers['X-Mist-Signature-v2']=mac;
  const res = await fetch(base+(mode==='test'?'/webhook-test/':'/webhook/')+id+'/mist',{method:'POST',body,headers, signal:AbortSignal.timeout(6000)});
  assert.equal(res.status,status,scope+' '+payload.topic+' '+mode+' '+res.status);
  if (status===200 && mode!=='duplicate' && !(scope==='legacy' && payload.topic==='ping')) {
    expected.push(scope==='org' ? [payload] : payload.events.map(event=>({topic:payload.topic,event})));
  }
  console.log(scope,payload.topic,mode,res.status);
}
  for (let i=0;i<120;i++) {
    if (server.exitCode !== null) throw Error('n8n failed to start');
    if (await fetch(base+'/healthz/readiness').then(r=>r.ok).catch(()=>false)) break;
    await wait(500);
  }
  const db = new DatabaseSync(folder+'/.n8n/database.sqlite',{readOnly:true});
  // Readiness can precede activation of the published webhooks.
  const registered = () => db.prepare('select count(*) as n from webhook_entity').get().n;
  for (let i=0;i<100 && registered()<workflows.length;i++) await wait(200);
  assert.equal(registered(),workflows.length,'webhook routes did not activate');
  const alarms = structuredClone(fixtures.alarms);
  alarms.events.push({...alarms.events[0], message:'café', timestamp:123.75});
  const device = fixtures['device-events'];
  await send(device,404,'site','test');
  for(const sample of Object.values(fixtures)) {
    await send(sample,200,'site');
    await send(sample,200,'org');
  }
  await send(fixtures.alarms,200,'site','duplicate');
  await send(alarms,200,'legacy');
  await send(alarms,200,'legacy');
  await send(fixtures.audits,403,'legacy');
  await send({topic:'ping',events:[{}]},200,'legacy');
  const raw={topic:'asset-raw-rssi',events:Array.from({length:500},(_,i)=>({timestamp:i+0.125,future:{index:i}}))};
  await send(raw,200);
  await send({...raw,events:[...raw.events,{}]},413);
  await send({...raw,events:[...raw.events.slice(1),{site_id:randomUUID()}]},403);
  await send({...device,topic:'device_events'},403);
  await send(alarms,401,'site','bad');
  await send(device,401,'site','missing');
  await send({...alarms,events:[...alarms.events,{site_id:randomUUID()}]},403);
  await send({...device,org_id:randomUUID()},403);
  await send({...device,topic:'unknown'},403);
  await send({...device,events:[]},400);
  await send({...device,events:Array(501).fill({})},413);
  await send({...device,events:[{text:'x'.repeat(1048576)}]},413);
  await send({topic:'ping',events:[{}]},200,'org');

  await send({...device,events:[{org_id:randomUUID()}]},403,'org');

  const read = () => db.prepare('select e.status,d.data from execution_entity e join execution_data d on e.id=d.executionId order by e.id').all();
  for(let i=0;i<50 && read().filter(r=>r.status==='success').length<expected.length;i++) await wait(200);
  await wait(500);
  const rows=read();
  assert.deepEqual(rows.map(r=>r.status),Array(expected.length).fill('success'));
  const outputs = rows.map(r=>parse(r.data).resultData.runData.Delivered[0].data.main[0].map(item=>item.json));
  assert.deepEqual(outputs,expected);
  db.close();
  console.log('Verified',topics.length,'topics in both modes and',outputs.length,'exact workflow outputs, silent ping and no rejected executions');
})().catch(err=>{console.error(err.message.slice(0,400));process.exitCode=1}).finally(()=>server?.kill('SIGTERM'));
