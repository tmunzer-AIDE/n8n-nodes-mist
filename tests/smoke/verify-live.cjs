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
let reads=0,writes=0, siteReads=0;
const certPages=[];
const countReads=[];
const usageReads=[];
const modelDefaults={'Example AP':{a:1,b:0,c:-2}};
const missingRoutes=[
  ['getOrgApplicationList','orgs:wxtags','wxtags/apps'],
  ['listSiteSecurityZonesDerived','sites:security-zones','securityzones/derived'],
  ['listSiteZonePoliciesDerived','sites:zone-policies','zonepolicies/derived'],
  ['countOrgVtepStats','orgs:stats-vtep-peers','stats/vtep_peers/count'],
  ['countSiteVtepStats','sites:stats-vtep-peers','stats/vtep_peers/count'],
  ['searchOrgVtepStats','orgs:stats-vtep-peers','stats/vtep_peers/search'],
  ['searchSiteVtepStats','sites:stats-vtep-peers','stats/vtep_peers/search'],
  ['listSiteApps','sites:applications','apps'],
  ['searchSiteFlows','sites:utilities-lan','flows/search'],
].map(([operation,resource,suffix])=>{
  const scope=resource.split(':')[0],owner=scope==='orgs'?org_id:site_id;
  return {operation,scope,resource,owner,path:'/api/v1/'+scope+'/'+owner+'/'+suffix};
});
const missingReads=[];
const metricWindow={start:0,end:7200,interval:3600};
const orgSeries={...metricWindow,limit:168,page:1,rt:['1970-01-01T00:00:00Z','1970-01-01T01:00:00Z'],num_aps:[null,0]};
const guardedReads=[];
function registrationField(id){
  if(id.includes('Aoscx'))return 'cli_commands';
  if(id.includes('Edgeconnect'))return 'registration_code';
  if(id.includes('128T'))return 'conductor_cmd';
  if(id.includes('Ssr'))return 'router_shell_cmd';
  return 'cmd';
}
let guarded=[];
const sparseIds=[site_id,randomUUID()];
const sparseRule={action:'allow',order:0,name:'Default',src_wxtags:[],dst_wxtags:[],dst_allow_wxtags:[],dst_deny_wxtags:[]};
const defaultRule={order:-1,action:'allow',id:randomUUID(),src_wxtags:[],dst_wxtags:[]};
const customRule={...defaultRule,order:1,action:'block'};
const populatedRule={...sparseRule,src_wxtags:[randomUUID()],client_mac:['020000000001'],usage:{[randomUUID()]:{num_flows:2}}};
const metadata={site_id,org_id,for_site:true,enabled:false,created_time:100,modified_time:101,template_id:null};
let metadataFixture;
let usageRows=[sparseRule];
const capabilityRows=[{key:'alarms',for_org:true,has_delivery_results:true},{key:'ping',internal:true},{key:'vbeacon'}];
const fixture=createServer({cert:readFileSync('/certs/cert.pem'),key:readFileSync('/certs/key.pem')},(req,res)=>{
  assert.ok(req.headers.authorization==='Token '+token);
  const {pathname,searchParams:q}=new URL(req.url,'https://api.eu.mist.com');
  if(req.method==='GET' && pathname==='/api/v1/orgs/'+org_id+'/psks/'+site_id){
    res.writeHead(200,{'content-type':'application/json'});
    return res.end(JSON.stringify({id:site_id,passphrase:'SYNTHETIC_PSK',old_passphrase:'SYNTHETIC_OLD',nested:{secret:'SYNTHETIC_HIDDEN'}}));
  }
  if(req.method==='GET' && pathname==='/api/v1/orgs/'+org_id+'/setting/mist_scep/client_certs'){
    const page=Number(q.get('page'));
    assert.equal(q.get('limit'),'1000');
    certPages.push(page);
    if(page===2 && certPages.length===2)return req.socket.destroy();
    res.writeHead(200,{'content-type':'application/json'});
    return res.end(JSON.stringify({page,total:2,limit:1,results:[{id:sparseIds[page-1]}]}));
  }
  if(req.method==='GET' && pathname==='/api/v1/orgs/'+org_id+'/sites'){
    siteReads++;
    res.writeHead(200,{'content-type':'application/json','x-page-page':'1','x-page-limit':'100','x-page-total':'1'});
    return res.end(JSON.stringify([{id:site_id,name:'Demo Site',org_id}]));
  }
  if(metadataFixture?.path===pathname){
    assert.equal(req.method,'GET');
    if(metadataFixture.page){
      const {headers,body}=metadataFixture.page(Number(q.get('page')),q);
      res.writeHead(200,{'content-type':'application/json',...headers});
      return res.end(JSON.stringify(body));
    }
    res.writeHead(200,{'content-type':'application/json','x-page-page':'1','x-page-limit':'100','x-page-total':'1'});
    return res.end(JSON.stringify(metadataFixture.body));
  }
  if(pathname==='/api/v1/sites/'+site_id+'/wxrules'){
    assert.equal(req.method,'GET');
    res.writeHead(200,{'content-type':'application/json','x-page-page':'1','x-page-limit':'100','x-page-total':String(usageRows.length)});
    return res.end(JSON.stringify(usageRows));
  }
  if(pathname==='/api/v1/sites/'+site_id+'/stats/wxrules'||pathname==='/api/v1/const/webhook_topics'){
    assert.equal(req.method,'GET');
    res.writeHead(200,{'content-type':'application/json'});
    return res.end(JSON.stringify(pathname.endsWith('wxrules')?usageRows:capabilityRows));
  }
  if(pathname==='/api/v1/orgs/'+org_id+'/wxtags/'+site_id+'/clients'){
    assert.equal(req.method,'GET');
    res.writeHead(404,{'content-type':'text/html'});
    return res.end('<html>PRIVATE_MARKUP</html>');
  }
  const guard=guarded.find(o=>o.path.replace('{org_id}',org_id)===pathname);
  if(guard){
    assert.equal(req.method,'GET');
    guardedReads.push(guard.id);
    res.writeHead(200,{'content-type':'application/json'});
    res.end(JSON.stringify({synthetic:true,...(guard.api.effect==='registration'?{[registrationField(guard.id)]:'private fixture'}:{})}));return;
  }
  if(pathname==='/api/v1/sites/'+site_id+'/wan_usages/count'){
    assert.equal(req.method,'GET');
    usageReads.push(Object.fromEntries(q));
    res.writeHead(400,{'Content-Type':'application/json','X-Request-ID':'safe-400'});
    res.end(JSON.stringify({details:'unknown'}));
    return;
  }
  if(missingRoutes.some(route=>route.path===pathname)){
    assert.equal(req.method,'GET');
    missingReads.push({pathname,cursor:q.get('search_after')});
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','X-Request-ID':'safe-404'});
    res.end('<!doctype html><html>PRIVATE_MARKUP '+token+'</html>');
    return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/stats/maps/'+sparseIds[1]+'/discovered_assets'){
    res.setHeader('content-length','0');res.end();return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/stats/discovered_assets'){
    res.writeHead(200,{'content-length':'0'});res.end();return;
  }
  res.writeHead(200,{'content-type':'application/json'});
  const countScope=pathname==='/api/v1/orgs/'+org_id+'/wan_clients/events/count'?'orgs':
    pathname==='/api/v1/sites/'+site_id+'/wan_clients/events/count'?'sites':null;
  if(countScope){
    assert.equal(req.method,'GET');
    assert.deepEqual(Object.fromEntries(q),{distinct:'type',duration:'1h',limit:'3',type:'sample'});
    countReads.push(countScope);
    res.end(JSON.stringify({distinct:'type',limit:3,start:10,end:3610,total:1,results:[{name:'sample',count:2}]}));
    return;
  }
  if(req.method==='GET' && pathname==='/api/v1/orgs/'+org_id+'/insights/summary'){
    assert.equal(q.get('duration'),'1d');
    res.end(JSON.stringify(orgSeries));return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/anomaly/ap-availability'){
    res.end(JSON.stringify(metricWindow));return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/location/ml/defaults'){
    res.end(JSON.stringify(modelDefaults));return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/uisettings/derived'){
    res.end('[]');return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/networktemplates/derived'){
    res.end(JSON.stringify(sparseIds.map(id=>({id,org_id}))));return;
  }
  if(req.method==='GET' && pathname==='/api/v1/sites/'+site_id+'/stats/calls/summary'){
    res.end('[]');return;
  }
  if(req.method==='GET' && pathname==='/api/v1/orgs/'+org_id+'/insights/sites-sle'){
    const page=Number(q.get('page'));
    assert.ok([1,2].includes(page));
    const row={site_id:sparseIds[page-1]};
    if(q.get('sle')==='wan')row.unexpected=true;
    res.end(JSON.stringify({start:10,end:20,page,limit:1,total:2,results:[row]}));return;
  }
  if(req.method==='GET'){
    reads++;assert.equal(req.url,'/api/v1/orgs/'+org_id);
    res.end(JSON.stringify({id:org_id,name:'Demo'}));
  }else{
    assert.equal(req.method,'POST');assert.equal(req.url,'/api/v1/orgs/'+org_id+'/sitegroups');
    writes++;res.end(JSON.stringify({id:randomUUID(),org_id,name:'Demo'}));
  }
});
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
  // Cold n8n databases can spend several minutes applying migrations on shared runners.
  const deadline=Date.now()+300000;
  while(Date.now()<deadline) {
    if(server.exitCode!==null || server.signalCode)throw Error("n8n exited before readiness");
    if(await fetch('http://127.0.0.1:5678/healthz/readiness').then(r=>r.ok).catch(()=>false))return;
    await wait(500);
  }
  throw Error('n8n did not become ready in five minutes');
}
(async()=>{
  await new Promise(resolve=>fixture.listen(443,'127.0.0.1',resolve));
  await start();
  await api('owner/setup',{email:'managed@example.test',firstName:'Synthetic',lastName:'Test',password:randomUUID()+'Aa1!'});
  const mistTokenApi=await credential('mistTokenApi',{token,cloud:'api.eu.mist.com'});
  const db=new DatabaseSync('/home/node/.n8n/database.sqlite',{readOnly:true});
  let beforeUpgrade=true;
  const signingSecret=randomUUID();
  async function save(example,retryOnFail=false){
    const wf=structuredClone(example);
    wf.settings={executionOrder:'v1',saveManualExecutions:true};
    const node=wf.nodes.find(n=>n.type.startsWith('n8n-nodes-mist-prototype.'));
    if(process.env.MIGRATE_RELEASE&&beforeUpgrade)node.type='n8n-nodes-mist-prototype'+'.'+node.type.split('.').at(-1);
    node.credentials=node.type.endsWith('.mistTrigger')?{mistWebhookApi:await credential('mistWebhookApi',{orgId:org_id,siteId:site_id,scope:'site',secret:signingSecret})}:{mistTokenApi};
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
  if(!process.env.CHECK_UPGRADE)for(const version of [1,1.1]){
    const locator=value=>({__rl:true,mode:'id',value});
    const exercise=async(parameters,fail=false)=>{
      const wf=structuredClone(examples.rest),node=wf.nodes[1];
      node.typeVersion=version;
      node.parameters={executionMode:'request',outputMode:'full',...parameters};
      const saved=await save(wf);
      const restored=await api('workflows/'+saved.id);
      assert.deepEqual(restored.nodes[1].parameters,saved.nodes[1].parameters);
      return run(restored,fail);
    };
    const psk={scope:'orgs',resource:'orgs:psks',operation:'getOrgPsk',path_org_id:locator(org_id),path_psk_id:locator(site_id)};
    for(const outputMode of ['items','full']){
      const [row]=await exercise({...psk,outputMode});
      assert.equal((row.data?.[0]??row).passphrase,'[REDACTED]');
      assert.ok(!JSON.stringify(row).includes('SYNTHETIC_'));
    }
    const [revealed]=await exercise({...psk,responseOptions:{includeSecrets:true}});
    assert.equal(revealed.data[0].passphrase,'SYNTHETIC_PSK');
    certPages.length=0;
    const [certs]=await exercise({scope:'orgs',resource:'orgs:scep',operation:'listOrgIssuedClientCertificates',path_org_id:locator(org_id),returnAll:true});
    assert.equal(certs.complete,true);
    assert.deepEqual(certs.data.map(x=>x.id),sparseIds);
    assert.deepEqual(certPages,[1,2,2]);
    if(version===1.1){
      const wf=await save(examples.rest);
      for(const filter of ['Demo','Site','absent']){
        const found=await api('dynamic-node-parameters/resource-locator-results',{
          workflowId:wf.id,methodName:'searchSites',path:'parameters.path_site_id',filter,
          nodeTypeAndVersion:{name:wf.nodes[1].type,version},credentials:{mistTokenApi},
          currentNodeParameters:{scope:'sites',resource:'sites:stats-wxrules',operation:'getSiteWxRulesUsage',
            allowLiveLookups:true,executionMode:'preview',lookupOrgId:locator(org_id)}});
        assert.deepEqual(found.results.map(r=>r.value),filter==='absent'?[]:[site_id]);
      }
      assert.equal(siteReads,1);
    }
    console.log('Verified REL-07 masked Items and Full Response, explicit access, page size, transient retry and scoped choices',version);
    const wx={scope:'sites',resource:'sites:stats-wxrules',operation:'getSiteWxRulesUsage',path_site_id:locator(site_id)};
    const [full]=await exercise(wx);
    assert.deepEqual(full.data,[sparseRule]);
    assert.deepEqual(full.responseAdvisories.warnings.map(x=>x.code),['conditionallyAbsent','conditionallyAbsent']);
    assert.deepEqual(await exercise({...wx,outputMode:'items'}),[sparseRule]);
    usageRows=[defaultRule];
    const [observed]=await exercise(wx);
    assert.deepEqual(observed.data,usageRows);
    const warnings=observed.responseAdvisories.warnings;
    assert.equal(warnings.filter(w=>w.code==='conditionallyAbsent').length,5);
    assert.equal(warnings.find(w=>w.code==='undocumentedProperty').path,'$[].id');
    assert.ok(!JSON.stringify(warnings).includes(defaultRule.id));
    assert.deepEqual(await exercise({...wx,outputMode:'items'}),usageRows);
    usageRows=[customRule,populatedRule];
    const [custom]=await exercise(wx);
    assert.deepEqual(custom.data,usageRows);
    assert.equal(custom.responseAdvisories.warnings.filter(w=>w.code==='missingRequired').length,3);
    assert.ok(custom.responseAdvisories.warnings.every(w=>w.count===1));
    usageRows=[populatedRule];
    const [populated]=await exercise(wx);
    assert.deepEqual(populated.data,usageRows);
    assert.equal(populated.responseAdvisories,undefined);
    usageRows=[sparseRule];
    console.log('Verified LIVE-17 saved workflows',version);
    usageRows=[{...defaultRule,...metadata}];
    const [observedMetadata]=await exercise(wx);
    const notes=observedMetadata.responseAdvisories.warnings;
    assert.deepEqual(observedMetadata.data,usageRows);
    assert.deepEqual(notes.filter(w=>w.code==='configurationMetadata').map(w=>w.path).sort(),
      Object.keys(metadata).map(k=>'$[].'+k).sort());
    assert.equal(notes.filter(w=>w.code==='conditionallyAbsent').length,5);
    assert.ok(!JSON.stringify(notes).includes(site_id));
    assert.deepEqual(await exercise({...wx,outputMode:'items'}),usageRows);
    const config={scope:'sites',resource:'sites:wxrules',operation:'listSiteWxRules',path_site_id:locator(site_id),returnAll:true};
    const [cfg]=await exercise(config);
    assert.deepEqual(cfg.data,usageRows);
    assert.equal(cfg.responseAdvisories,undefined);
    usageRows=[{...populatedRule,...metadata,template_id:randomUUID()},{...populatedRule,...metadata,site_id:randomUUID()},
      {...populatedRule,...metadata,for_site:false},{...populatedRule,...metadata,template_id:'private-bad-uuid'}];
    const [mixed]=await exercise(wx);
    const check=mixed.responseAdvisories.warnings.filter(w=>w.path==='$[].template_id');
    assert.equal(check.find(w=>w.code==='configurationMetadata').count,1);
    assert.equal(check.find(w=>w.code==='unexpectedType').count,2);
    assert.equal(check.find(w=>w.code==='unexpectedFormat').count,1);
    assert.ok(!JSON.stringify(check).includes('private-bad-uuid'));
    assert.deepEqual(mixed.data,usageRows);
    usageRows=[sparseRule];
    console.log('Verified LIVE-18 saved workflows',version);
    const edge={versions:{mxagent:'private-version',tunterm:'private-version'},ntp_servers:['private-address']};
    const asset={tag_id:randomUUID()},site={routertemplate_id:null};
    const target=randomUUID(),mac='020000000001';
    const cases=[
      ['getOrgMxEdgeStats','orgs:stats-mxedges','mxedges/'+target,edge,{path_mxedge_id:locator(target)}],
      ['listOrgMxEdgesStats','orgs:stats-mxedges','mxedges',[edge]],
      ['listSiteMxEdgesStats','sites:stats-mxedges','mxedges',[edge]],
      ['getOrgOtherDeviceStats','orgs:stats-other-devices','otherdevices/'+mac,{model:'private-model',state:'private-state'},{path_device_mac:mac}],
      ['getSiteAssetStats','sites:stats-assets','assets/'+target,asset,{path_asset_id:locator(target)}],
      ['listOrgAssetsStats','orgs:stats-assets','assets',[asset]],
      ['listSiteAssetsStats','sites:stats-assets','assets',[asset]],
      ['getSiteStats','sites:stats','',site],
      ['listOrgSiteStats','orgs:stats-sites','sites',[site]],
      ['listSiteBeaconsStats','sites:stats-beacons','beacons',[{ibeacon_major:1,ibeacon_minor:65535,ibeacon_uuid:null}]],
      ['getSiteWxRulesUsage','sites:stats-wxrules','wxrules',[{apply_tags:['private-tag'],blocked_apps:['private-app']}]],
    ];
    let recognized=0;
    for(const [operation,resource,suffix,body,params] of cases){
      const scope=resource.split(':')[0],owner=scope==='orgs'?org_id:site_id;
      const path='/api/v1/'+scope+'/'+owner+'/stats'+(suffix?'/'+suffix:'');
      const p={operation,scope,resource,[scope==='orgs'?'path_org_id':'path_site_id']:locator(owner),...params};
      metadataFixture={path,body};
      const [response]=await exercise(p);
      assert.deepEqual(response.data,[body].flat(),operation);
      const warnings=response.responseAdvisories.warnings;
      const keys=Object.keys(Array.isArray(body)?body[0]:body);
      for(const k of keys)assert.ok(warnings.some(w=>w.code==='configurationMetadata'&&w.path.endsWith('.'+k)),operation+' '+k);
      assert.ok(!JSON.stringify(warnings).includes('private-'));
      recognized+=keys.length;
      assert.deepEqual(await exercise({...p,outputMode:'items'}),[body].flat());
      if(['getSiteStats','listOrgSiteStats'].includes(operation)){
        const list=Array.isArray(body);
        const prefix=list?'$[].':'$.';
        assert.ok(!warnings.some(w=>w.path.startsWith(prefix+'num_router')));
        for(const [values,codes] of [
          [{num_router:7,num_router_connected:0},['observedCounter','observedCounter']],
          [{num_router_connected:3},['observedCounter']],
          [{num_router:'private-counter',num_router_connected:1.5},['unexpectedType','unexpectedType']],
        ]){
          const record={...site,...values};
          metadataFixture.body=list?[record]:record;
          const [full]=await exercise(p);
          assert.deepEqual(full.data,[record]);
          const findings=full.responseAdvisories.warnings.filter(w=>w.path.startsWith(prefix+'num_router'));
          assert.deepEqual(findings.map(w=>w.path).sort(),Object.keys(values).map(k=>prefix+k).sort());
          assert.deepEqual(findings.map(w=>w.code),codes);
          assert.ok(!JSON.stringify(findings).includes('private-counter'));
          assert.deepEqual(await exercise({...p,outputMode:'items'}),[record]);
        }
        console.log('Verified LIVE-20 saved workflow',version,operation);
      }
      if(operation==='listSiteBeaconsStats'){
        metadataFixture.body=[{ibeacon_major:0,ibeacon_minor:65536,ibeacon_uuid:'private-invalid'}];
        const [bad]=await exercise(p);
        assert.equal(bad.responseAdvisories.warnings.filter(w=>w.code==='outOfRange').length,2);
        assert.ok(bad.responseAdvisories.warnings.some(w=>w.code==='unexpectedFormat'));
      }
      if(operation==='listSiteBeaconsStats'){
        const filtered={...p,apiFilters:{duration:'1h'}};
        const requests=[];
        const pages=(respond)=>{
          metadataFixture.page=(page,q)=>{
            assert.equal(q.get('duration'),'1h');
            requests.push(page);
            return respond(page);
          };
        };
        pages(()=>({body:[]}));
        for(const returnAll of [false,true]){
          const [empty]=await exercise({...filtered,returnAll});
          assert.ok(empty.complete);
          assert.deepEqual(empty.data,[]);
          assert.equal(empty.pages.length,1);
        }
        pages(()=>({body:[{mac:'020000000001'}]}));
        const [bounded]=await exercise(filtered);
        assert.equal(bounded.complete,false);
        assert.equal(bounded.data.length,1);
        const all={...filtered,returnAll:true};
        await exercise(all,/omitted pagination headers/);
        pages(()=>({body:[],headers:{'x-page-total':'0'}}));
        await exercise(all,/invalid pagination headers/);
        pages(()=>({body:[],headers:{'x-total-count':'2'}}));
        await exercise(all,/conflicting pagination/);
        assert.deepEqual(requests.splice(0),[1,1,1,1,1,1]);
        const headers=page=>({'x-page-total':'2','x-page-page':String(page),'x-page-limit':'1'});
        pages(page=>({body:[{mac:'02000000000'+page}],headers:headers(page)}));
        const [both]=await exercise(all);
        assert.ok(both.complete&&both.data.length===2);
        pages(page=>({body:[{mac:'020000000001'}],headers:headers(page)}));
        await exercise(all,/Repeated pagination/);
        pages(page=>page===1?{body:[{mac:'020000000001'}],headers:headers(page)}:{body:[]});
        await exercise(all,/Missing or conflicting pagination/);
        assert.deepEqual(requests,[1,2,1,2,1,2]);
        console.log('Verified LIVE-21 saved workflow',version);
      }
      metadataFixture=undefined;
    }
    assert.equal(recognized,18);
    console.log('Verified LIVE-19 saved workflows',version,recognized);
    for(const [operation,resource,path,inputs] of [
      ['getSiteWirelessClientsStatsByMap','sites:stats-clients-wireless','/sites/'+site_id+'/stats/maps/'+sparseIds[1]+'/clients',
        {path_site_id:locator(site_id),path_map_id:locator(sparseIds[1]),apiFilters:{duration:'1h'}}],
      ['listOrgApsMacs','orgs:devices','/orgs/'+org_id+'/devices/radio_macs',{path_org_id:locator(org_id)}],
    ]){
      const params={operation,scope:resource.split(':')[0],resource,...inputs};
      const requests=[];
      let fixtureBody=[],fixtureHeaders={};
      metadataFixture={path:'/api/v1'+path,page:(page,q)=>{
        if(inputs.apiFilters)assert.equal(q.get('duration'),'1h');
        requests.push(page);
        return {body:fixtureBody,headers:fixtureHeaders};
      }};
      for(const returnAll of [false,true]){
        const [result]=await exercise({...params,returnAll});
        assert.ok(result.complete&&result.pages.length===1);
        assert.deepEqual(result.data,[]);
        assert.deepEqual(await exercise({...params,returnAll,outputMode:'items'}),[]);
      }
      fixtureBody=[{mac:'020000000001'}];
      const [limited]=await exercise(params);
      assert.ok(!limited.complete&&limited.data.length===1);
      await exercise({...params,returnAll:true},/omitted pagination headers/);
      fixtureBody=[];
      fixtureHeaders={'x-page-limit':'1'};
      await exercise({...params,returnAll:true},/invalid pagination headers/);
      assert.deepEqual(requests,Array(7).fill(1));
      metadataFixture=undefined;
      console.log('Verified LIVE-22 saved workflow',version,operation);
    }
    assert.equal(deferred.length,20);
    for(const {operation,scope,resource,path,shape} of deferred){
      const params={operation,scope,resource};
      const route=path.replace(/\{(\w+)\}/g,(_,name)=>{
        const id=name==='site_id'?site_id:name==='org_id'?org_id:randomUUID();
        params['path_'+name]=locator(id);
        return id;
      });
      const calls=[];
      const records=[{id:randomUUID()},{id:randomUUID()}];
      metadataFixture={path:route,page:(page,q)=>{
        calls.push(page);
        assert.equal(q.get('limit'),page===1&&calls.length===1?'1':'100');
        return {body:[shape==='array'?[records[page-1]]:records[page-1]],
          headers:{'x-page-page':String(page),'x-page-limit':'1','x-page-total':'2'}};
      }};
      const expected=shape==='array'?records.map(row=>({value:[row]})):records;
      const [limited]=await exercise({...params,resultLimit:1});
      assert.ok(!limited.complete&&limited.pages.length===1,operation);
      assert.deepEqual(limited.data,expected.slice(0,1));
      const [all]=await exercise({...params,returnAll:true});
      assert.ok(all.complete&&all.pages.length===2,operation);
      assert.deepEqual(all.data,expected);
      assert.deepEqual(calls,[1,1,2]);
      metadataFixture=undefined;
    }
    console.log('Verified LIVE-23 saved workflows',version,deferred.length);
    const [cap]=await exercise({scope:'constants',resource:'constants:definitions',operation:'listWebhookTopics'});
    assert.deepEqual(cap.data,capabilityRows);
    assert.equal(cap.topicCapabilities.topics.find(x=>x.key==='vbeacon').state,'cloudOnly');
    assert.equal(cap.topicCapabilities.topics.find(x=>x.key==='ping').managedSite,false);
    assert.equal(cap.topicCapabilities.topics.find(x=>x.key==='site-sle').state,'schemaOnly');
    await exercise({scope:'orgs',resource:'orgs:wxtags',operation:'getOrgCurrentMatchingClientsOfAWxTag',
      path_org_id:locator(org_id),path_wxtag_id:locator(site_id)},/HTML 404/);
    console.log('Verified LIVE-16 saved workflows',version);
  }
  const legacy=structuredClone(examples.rest);
  const old=legacy.nodes[1];
  old.typeVersion=1;
  old.parameters={executionMode:'request',scope:'orgs',resource:'orgs:details',operation:'getOrg',path_org_id:{__rl:true,mode:'id',value:org_id}};
  const saved=await save(legacy);
  const savedUsage=[];
  for(const version of [1,1.1]){
    const wf=structuredClone(examples.rest),node=wf.nodes[1];
    node.typeVersion=version;
    node.continueOnFail=version===1;
    node.parameters={scope:'sites',resource:'sites:wan-usages',operation:'countSiteWanUsage',
      executionMode:'request',path_site_id:{__rl:true,mode:'id',value:site_id},
      queryParameters:{distinct:'policy',policy:'PRIVATE_FILTER',duration:'1h',limit:3}};
    savedUsage.push(await save(wf));
  }
  const savedMissing=[];
  for(const route of missingRoutes)for(const version of [1,1.1]){
    const wf=structuredClone(examples.rest),node=wf.nodes[1];
    const {operation,scope,resource,owner}=route;
    node.typeVersion=version;
    node.continueOnFail=version===1;
    node.parameters={scope,resource,operation,executionMode:'request',
      ['path_'+scope.slice(0,-1)+'_id']:{__rl:true,mode:'id',value:owner}};
    if(version===1 && operation==='searchSiteFlows')node.parameters.queryParameters={search_after:'saved-cursor',limit:3};
    savedMissing.push({wf:await save(wf),route,version});
  }
  const savedCounts=[];
  for(const scope of ['orgs','sites'])for(const version of [1,1.1]){
    const wf=structuredClone(examples.rest);
    wf.nodes[1].typeVersion=version;
    wf.nodes[1].parameters={scope,resource:scope+':clients-wan',executionMode:'request',
      operation:scope==='orgs'?'countOrgWanClientEvents':'countSiteWanClientEvents',
      ['path_'+scope.slice(0,-1)+'_id']:{__rl:true,mode:'id',value:scope==='orgs'?org_id:site_id},
      queryParameters:{distinct:'type',duration:'1h',limit:3,type:'sample'}};
    savedCounts.push(await save(wf));
  }
  if(process.env.CHECK_UPGRADE){
    const stopped=new Promise(resolve=>server.once('exit',resolve));
    server.kill('SIGTERM');await stopped;
    if(process.env.MIGRATE_RELEASE){
      execFileSync('npm',['uninstall','--offline','--ignore-scripts','--no-audit','--no-fund','--legacy-peer-deps','n8n-nodes-mist-prototype'],{cwd:'/home/node/.n8n/nodes'});
    }
    execFileSync('sh',['/mist/install.sh'],{stdio:'inherit'});
    await start();
    beforeUpgrade=false;
    if(process.env.MIGRATE_RELEASE){
      for(const wf of [saved,...savedUsage,...savedMissing.map(x=>x.wf),...savedCounts]){
        const original=await api('workflows/'+wf.id);
        const next=migrateTo(original);
        assert.equal(next.nodes[1].type,'n8n-nodes-mist.mist');
        assert.deepEqual(migrateTo(next,'n8n-nodes-mist-prototype'),original);
        await api('workflows/'+wf.id,{nodes:next.nodes,versionId:original.versionId},'PATCH');
        const loaded=await api('workflows/'+wf.id);
        assert.deepEqual(loaded.nodes,next.nodes);
        assert.deepEqual(loaded.connections,original.connections);
      }
    }
    const restored=await api('workflows/'+saved.id);
    assert.deepEqual(restored.nodes[1].parameters,saved.nodes[1].parameters);
    assert.equal(restored.nodes[1].credentials.mistTokenApi.id,mistTokenApi.id);
    console.log('Verified installed upgrade with saved v1 node and credential',process.env.CHECK_UPGRADE);
  }
  assert.equal((await run(saved))[0].id,org_id);
  for(const wf of savedUsage){
    const restored=await api('workflows/'+wf.id);
    assert.deepEqual(restored.nodes[1].parameters,wf.nodes[1].parameters);
    const continued=wf.nodes[1].typeVersion===1;
    const out=await run(restored,continued?false:/without a specific, recognized reason/);
    const diagnostics=continued?out[0].diagnostics:out.context.diagnostics;
    const message=continued?out[0].error:out.message;
    assert.match(message,/HTTP 400/);
    assert.match(message,/distinct grouping/);
    assert.equal(diagnostics.code,'ambiguous400');
    assert.equal(diagnostics.category,'validation');
    assert.equal(diagnostics.operationId,'countSiteWanUsage');
    assert.equal(diagnostics.outcome,'rejected');
    assert.equal(diagnostics.requestId,'safe-400');
    assert.equal(diagnostics.attempts,1);
    assert.equal(diagnostics.field,undefined);
    const visible=message+JSON.stringify(diagnostics);
    assert.doesNotMatch(visible,/PRIVATE_FILTER|unknown/);
    assert.ok(!visible.includes(site_id));
    assert.deepEqual(usageReads.splice(0),[{distinct:'policy',policy:'PRIVATE_FILTER',duration:'1h',limit:'3'}]);
  }
  console.log('Verified saved WAN usage filters, ambiguous 400, native and continued errors, redaction and single dispatch');
  for(const {wf,route,version} of savedMissing){
    const restored=await api('workflows/'+wf.id);
    assert.deepEqual(restored.nodes[1].parameters,wf.nodes[1].parameters);
    const output=await run(restored,version===1?false:/HTML 404 instead of the documented JSON response/);
    const diagnostics=version===1?output[0].diagnostics:output.context.diagnostics;
    if(version===1)assert.match(output[0].error,/HTML 404/);
    assert.equal(diagnostics.category,'notFound');
    assert.equal(diagnostics.code,'html404');
    assert.equal(diagnostics.operationId,route.operation);
    assert.equal(diagnostics.requestId,'safe-404');
    assert.equal(diagnostics.attempts,1);
    assert.ok(!JSON.stringify(diagnostics).includes(route.owner));
    assert.doesNotMatch(JSON.stringify(diagnostics),/PRIVATE_MARKUP|saved-cursor/);
    assert.deepEqual(missingReads.splice(0),[{pathname:route.path,
      cursor:version===1&&route.operation==='searchSiteFlows'?'saved-cursor':null}]);
  }
  console.log('Verified nine HTML 404 routes, continued and native diagnostics, saved cursor and single dispatch');
  for(const wf of savedCounts){
    const restored=await api('workflows/'+wf.id);
    assert.deepEqual(restored.nodes[1].parameters,wf.nodes[1].parameters);
    assert.equal(restored.nodes[1].typeVersion,wf.nodes[1].typeVersion);
    assert.deepEqual(await run(restored),[{name:'sample',count:2}]);
  }
  assert.deepEqual(countReads,['orgs','orgs','sites','sites']);
  console.log('Verified saved WAN client event counts on both scopes and node versions');
  async function responseCase(version,operation,resource,options,fail=false){
    const wf=structuredClone(examples.rest);
    const scope=resource.split(':')[0];
    wf.nodes[1].typeVersion=version;
    wf.nodes[1].parameters={scope,resource,operation,executionMode:'request',outputMode:'full',
      ['path_'+scope.slice(0,-1)+'_id']:{__rl:true,mode:'id',value:scope==='orgs'?org_id:site_id},...options};
    return run(await save(wf),fail);
  }
  guarded=require('/opt/mist-prototype/dist/nodes/Mist/generated/catalog.json').operations.filter(o=>o.api.effect);
  assert.equal(guarded.length,7);
  for(const version of [1,1.1]){
    for(const {id,resource} of guarded){
      const params=id==='getOrgSsrRegistrationCommands'?{queryParameters:{ttl:60}}:{};
      const count=guardedReads.length;
      await responseCase(version,id,resource,params,/Confirm Action/);
      assert.equal(guardedReads.length,count);
      const [full]=await responseCase(version,id,resource,{...params,['confirm_'+id]:true});
      assert.deepEqual(full.data,[{synthetic:true,...(guarded.find(o=>o.id===id).api.effect==='registration'?{[registrationField(id)]:'[REDACTED]'}:{})}]);
      assert.deepEqual(guardedReads.slice(count),[id]);
    }
    console.log('Verified seven guarded GETs on node version',version);
    for(const [id,resource,rows] of [
      ['getSiteDefaultPlfForModels','sites:location',[modelDefaults]],
      ['listSiteUiSettingDerived','sites:ui-settings',[]]
    ]){
      assert.deepEqual((await responseCase(version,id,resource,{}))[0].data,rows);
      assert.deepEqual(await responseCase(version,id,resource,{outputMode:'items'}),rows);
    }
    console.log('Verified model dictionary and derived UI settings on node version',version);
    for(const [operation,resource,metric,records] of [
      ['getOrgSle','orgs:sles','summary',[orgSeries]],
      ['listSiteAnomalyEvents','sites:anomaly','ap-availability',[]]
    ]){
      const params={path_metric:{__rl:true,mode:'id',value:metric},...(metric==='summary'&&{queryParameters:{duration:'1d'}})};
      const [full]=await responseCase(version,operation,resource,params);
      assert.equal(full.complete,false);
      assert.deepEqual(full.data,records);
      assert.deepEqual(full.pages[0].metadata,records.length?{...metricWindow,limit:168,page:1}:metricWindow);
      assert.deepEqual(await responseCase(version,operation,resource,{...params,outputMode:'items'}),records);
    }
    const [preview]=await responseCase(version,'getOrgOauthAppLinkedStatus','orgs:linked-applications',
      {executionMode:'preview',path_app_name:'zoom',query_forward:'https://example.invalid/PRIVATE_FORWARD'});
    assert.equal(preview.request.query.forward,'[REDACTED]');
    assert.ok(!JSON.stringify(preview).includes('PRIVATE_FORWARD'));
    console.log('Verified metric windows, series and redirect masking on node version',version);
    const mapAssets = mode => responseCase(version,'getSiteDiscoveredAssetByMap','sites:stats-assets',
      {outputMode:mode,path_map_id:{__rl:true,mode:'id',value:sparseIds[1]}});
    const [assets] = await mapAssets('full');
    assert.equal(assets.complete,false);
    assert.deepEqual(assets.data,[]);
    assert.deepEqual(await mapAssets('items'),[]);
    const derived = mode => responseCase(version,'listSiteNetworkTemplatesDerived','sites:network-templates',{outputMode:mode});
    const rows = sparseIds.map(id=>({id,org_id}));
    assert.deepEqual((await derived('full'))[0].data,rows);
    assert.deepEqual(await derived('items'),rows);
    for(const [operation,resource,complete] of [
      ['getSiteCallsSummary','sites:stats-calls',true],['listSiteDiscoveredAssets','sites:stats-assets',false]
    ]){
      const [full]=await responseCase(version,operation,resource,{});
      assert.deepEqual(full.data,[]);
      assert.equal(full.complete,complete);
      assert.equal(full.pages[0].statusCode,200);
      assert.deepEqual(await responseCase(version,operation,resource,{outputMode:'items'}),[]);
    }
    const [all]=await responseCase(version,'getOrgSitesSle','orgs:sles',{returnAll:true});
    assert.equal(all.complete,true);
    assert.equal(all.pages.length,2);
    assert.deepEqual(all.data[0].results,sparseIds.map(site_id=>({site_id})));
    assert.ok(!('interval' in all.data[0]));
  }
  const [manual]=await responseCase(1,'getOrgSitesSle','orgs:sles',{queryParameters:{limit:1,page:2},outputMode:'items'});
  assert.equal(manual.page,2);
  assert.deepEqual(manual.results,[{site_id:sparseIds[1]}]);
  await responseCase(1.1,'getOrgSitesSle','orgs:sles',{apiFilters:{sle:'wan'}},/identity row/);
  await responseCase(1.1,'listSiteDiscoveredAssets','sites:stats-assets',{returnAll:true},/cannot verify completeness/);
  console.log('Verified derived arrays, four no-data responses, strict errors and saved query compatibility');
  const previous=reads;
  for(const [name,example] of Object.entries(examples)){
    const workflow=await save(example);
    if(name==='webhook')continue;
    const rows=await run(workflow);
    if(name==='stream')assert.equal(rows.length,3);
    if(name==='diagnostics')assert.equal(rows[0].sent,false);
    if(name==='rest')assert.ok(rows[0].mockResponse);
  }
  assert.equal(reads,previous);assert.equal(writes,0);
  const action=structuredClone(legacy);
  action.nodes[1].parameters={...old.parameters,resource:'orgs:sitegroups',operation:'createOrgSiteGroup',confirm_createOrgSiteGroup:true,body:'{"name":"Demo"}'};
  await run(await save(action,true),true);assert.equal(writes,0);
  await run(await save(action));assert.equal(writes,1);
  console.log('Verified installed examples, credential reuse, REST read, blocked retry and one confirmed synthetic POST');
  db.close();
})().catch(err=>{console.error(err.stack);process.exitCode=1;}).finally(()=>{server?.kill('SIGTERM');fixture.close()});
