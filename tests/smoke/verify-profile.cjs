const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {DatabaseSync}=require('node:sqlite');
const {randomUUID}=require('node:crypto');
// Resolve from the host packages, independent of the workspace npm override.
const {createRequire}=require('node:module');
const host=createRequire('/usr/local/lib/node_modules/n8n/package.json');
assert.equal(host('./package.json').version,expectedHost);
for(const name of ['n8n-workflow','n8n-core','n8n-nodes-base']){
  const version=createRequire(host.resolve(name+'/package.json'))('axios/package.json').version;
  const stable=version.match(/^1[.](\d+)[.]\d+$/);
  assert.ok(stable && Number(stable[1])>=21, name+' Axios '+version+' needs review against GHSA-6746-99mh-37fc');
  console.log('Verified n8n',expectedHost,name,'Axios',version);
}
const server=spawn(command[0],command.slice(1),{stdio:['ignore','inherit','inherit']});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const base='http://127.0.0.1:5678';
(async()=>{
  for(let i=0;i<180;i++){
    if(await fetch(base+'/healthz/readiness').then(r=>r.ok).catch(()=>false))break;
    await wait(500);
  }
  const db=new DatabaseSync('/home/node/.n8n/database.sqlite',{readOnly:true});
  for(const table of ['credentials_entity','workflow_entity'])assert.equal(db.prepare('select count(*) n from '+table).get().n,0);
  const login=await fetch(base+'/rest/owner/setup',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({email:'owner@example.test',firstName:'Synthetic',lastName:'Owner',password:randomUUID()+'Aa1!'})});
  assert.ok(login.ok);
  const cookie=login.headers.get('set-cookie');
  assert.ok(/; Secure/i.test(cookie),'Expected secure cookie');
  const settings=(await (await fetch(base+'/rest/settings',{headers:{cookie:cookie.split(';')[0]}})).json()).data;
  assert.ok(JSON.stringify(settings).includes('workflows.example.org'),'Unexpected callback origin');
  const types=await fetch(base+'/types/nodes.json',{headers:{cookie:cookie.split(';')[0]}});
  const nodes=await types.text();
  for(const name of ['mist','mistTrigger','mistWebSocketTrigger'])assert.ok(nodes.includes(process.env.MIST_PACKAGE+'.'+name),name);
  assert.ok(!nodes.includes(process.env.MIST_PACKAGE+'.jevDecision'));
  if(process.env.MIST_PACKAGE==='n8n-nodes-mist'){
    const definitions=JSON.parse(nodes);
    const get=name=>definitions.find(d=>d.name===process.env.MIST_PACKAGE+'.'+name);
    const rest=get('mist');
    assert.deepEqual(['mist','mistTrigger','mistWebSocketTrigger'].map(name=>get(name).displayName),
      ['Juniper Mist','Juniper Mist Trigger','Juniper Mist WebSocket Trigger']);
    assert.equal(get('mistWebhookDiagnostics'),undefined);
    assert.equal(rest.properties.filter(f=>f.name==='operation' && f.displayOptions.show.resource[0].endsWith(':webhookDiagnostics')).flatMap(f=>f.options).length,8);
    for(const name of ['mist','mistTrigger','mistWebSocketTrigger']){
      const icons=get(name).iconUrl;
      const assets=[];
      for(const theme of ['light','dark']){
        assert.ok(icons[theme].startsWith('icons/'+process.env.MIST_PACKAGE+'/'));
        const response=await fetch(base+'/'+icons[theme],{headers:{cookie:cookie.split(';')[0]},redirect:'error'});
        assert.equal(response.status,200);
        assets.push(await response.text());
        assert.match(assets.at(-1),/^<svg/);
      }
      assert.notEqual(assets[0],assets[1]);
    }
    console.log('Verified both SVG themes served for all three Mist nodes');
    const actions=rest.properties.filter(f=>f.name==='operation').flatMap(f=>f.options);
    assert.equal(actions.find(o=>o.value==='createOrgSite').name,'Create');
    assert.equal(actions.find(o=>o.value==='revokeOrgAdmin').name,'Revoke Access');
    const confirm=rest.properties.findIndex(f=>f.name==='confirm_createOrgSite');
    assert.equal(rest.properties[confirm-1].displayName,'POST /api/v1/orgs/{org_id}/sites');
    assert.match(rest.properties[confirm].hint,/Disable Retry On Fail/);
    const checkHints=fields=>{for(const f of fields){
      if(f.hint)assert.ok(f.hint.length<=120,f.name);
      if(f.options)checkHints(f.options);
      if(f.values)checkHints(f.values);
    }};
    checkHints(rest.properties);
    assert.ok(rest.properties.length<5300 && !rest.properties.some(f=>f.name==='apiDescription'));
    assert.ok(actions.find(o=>o.value==='createOrgSite').description.startsWith('POST /api/v1/orgs/{org_id}/sites — '));
    const {Workflow}=host('n8n-workflow');
    const configs=[
      {scope:'constants',resource:'constants:definitions',operation:'listCountryCodes',executionMode:'preview',previewOutput:'both'},
      {scope:'orgs',resource:'orgs:sites',operation:'listOrgSites',executionMode:'request',returnAll:true},
      {scope:'sites',resource:'sites:wlans',operation:'createSiteWlan',executionMode:'preview',bodyMode:'json'},
    ];
    const timings=[];
    const definition={description:rest};
    for(let i=0;i<23;i++){
      const inputs=configs.map((parameters,k)=>({id:String(k),name:'Mist '+k,position:[k*200,0],
        type:rest.name,typeVersion:1.1,parameters:structuredClone(parameters)}));
      const start=performance.now();
      const workflow=new Workflow({id:'Synthetic',name:'test',active:false,nodes:inputs,connections:{},
        nodeTypes:{getByNameAndVersion:()=>definition},settings:{timezone:'UTC'}});
      const elapsed=performance.now()-start;
      if(i>=3)timings.push(elapsed/inputs.length);
      for(const row of inputs)assert.equal(workflow.getNode(row.name).parameters.operation,row.parameters.operation);
    }
    timings.sort((a,b)=>a-b);
    console.log('Verified',rest.properties.length,'properties, median host workflow construction',
      ((timings[9]+timings[10])/2).toFixed(1),'ms per Mist node (20 three-node workflows)');
    const controls=get('mistWebSocketTrigger').properties;
    for(const name of ['sampleOptions','batchOptions','advancedOptions'])assert.equal(controls.find(f=>f.name===name).type,'collection');
    console.log('Verified installed hints, confirmation route, operation labels and stream collections');
  }
  db.close();
  console.log('Verified clean profile, callback origin, secure cookie and installed Mist node types');
})().catch(err=>{console.error(err.message.slice(0,120));process.exitCode=1;}).finally(()=>server.kill('SIGTERM'));
