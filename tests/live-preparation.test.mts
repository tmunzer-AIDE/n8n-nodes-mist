import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {Mist} from '../nodes/Mist/Mist.node.ts';
import {migrate} from '../scripts/migrate-mist.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};

const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const plan=read('generated/live-plan.json');
const org='11111111-2222-4333-8444-555555555555';
const action={scope:'orgs',resource:'orgs:sitegroups',operation:'createOrgSiteGroup',executionMode:'request',
  path_org_id:org,confirm_createOrgSiteGroup:true,body:'{"name":"Lab"}'};
const get={scope:'orgs',resource:'orgs:details',operation:'getOrg',executionMode:'request',path_org_id:org};
function runner(params:any[],retryOnFail=true,continued=false){
  let requests=0;
  const ctx:any={
    getInputData:()=>params.map(()=>({json:{}})),getNode:()=>({name:'Mist',typeVersion:1.1,retryOnFail}),
    getNodeParameter:(name:string,i:number,fallback:unknown)=>params[i][name]??fallback,
    getCredentials:async()=>({token:'TEST_TOKEN',cloud:'api.eu.mist.com'}),continueOnFail:()=>continued,
    helpers:{httpRequest:async()=>{requests++;return {statusCode:200,headers:{},body:{id:org,name:'Lab'}}}}
  };
  return {execute:()=>new Mist().execute.call(ctx),requests:()=>requests};
}
test('all confirmed operations block host retries before the first item, upload or command',async()=>{
  const confirmed=catalog.operations.filter(o=>o.api.confirm&&!o.api.previewOnly);
  assert.equal(confirmed.length,554);
  for(const op of confirmed){
    const r=runner([get,{scope:op.scope,resource:op.resource,operation:op.id,executionMode:'request',
      ['confirm_'+op.id]:true,['collect_'+op.id]:true}],true,true);
    await assert.rejects(r.execute(),/Retry On Fail/);
    assert.equal(r.requests(),0);
  }
  const r=runner([get,{...action,executionMode:'preview'}]);
  await r.execute();assert.equal(r.requests(),1);
});
test('single dispatch per confirmed input, partial execution is visible before a manual rerun',async()=>{
  const r=runner([action,{...action,body:'{'},action],false,true);
  const [results]=await r.execute();
  assert.equal(r.requests(),2);
  assert.match(String(results[1].json.error),/Confirmed attempts so far: 1/);
  assert.deepEqual(results.map(x=>x.pairedItem),[{item:0},{item:1},{item:2}]);
});
test('live planning is offline, covers every endpoint and never upgrades ambiguous writes to reads',()=>{
  const {operations}=plan;
  assert.equal(operations.length,catalog.operations.length);
  assert.equal(new Set(operations.map((x:any)=>x.id)).size,operations.length);
  const docs=readFileSync('docs/live-operations.md','utf8');
  for(const op of catalog.operations){
    const row=operations.find((x:any)=>x.id===op.id);
    assert.equal(row.path,op.requestPath ?? op.path);
    assert.equal(row.method,op.method);
    assert.ok(docs.includes('## '+op.id+'\n'));
    if(op.api.previewOnly)assert.equal(row.category,'unsupported authentication');
    if(/read/.test(row.category))assert.ok(!op.api.confirm&&!op.api.previewOnly&&op.method==='GET');
    if(row.category==='initial read candidate')assert.ok(!row.flagged&&!row.required.length&&!row.deprecated);
  }
  assert.equal(operations.filter((x:any)=>x.deprecated).length,5);
  assert.equal(operations.filter((x:any)=>x.cleanup).length,1);
  assert.throws(()=>execFileSync(process.execPath,['scripts/live-plan.mjs','--execute'],{stdio:'pipe'}));
});
test('response sensitivity inventories schema paths without responses or credentials',()=>{
  const info=read('generated/response-sensitivity.json');
  assert.equal(Object.keys(info.rest).length,1093);
  assert.equal(Object.keys(info.webhooks).length,30);
  assert.equal(Object.keys(info.streams).length,14);
  assert.ok(info.rest.getOrgApiToken['200 application/json.key']);
  assert.ok(info.streams['site-clients-stats'].mac);
  assert.ok(info.rest.downloadSiteRfdiagRecording.$);
  assert.ok(info.rest.getOrgSsrRegistrationCommands.$);
  assert.ok(!JSON.stringify(info).includes('TEST_TOKEN'));
});
test('example migration round trips type names without modifying parameters, credentials or other nodes',()=>{
  const types=new Set();
  for(const dir of ['examples','examples/installed']){
    for(const file of readdirSync(dir).filter(f=>f.endsWith('.json'))){
      const wf=read(dir+'/'+file);
      if(!wf.nodes)continue;
      const before=structuredClone(wf);
      const installed=dir.endsWith('installed');
      const reverse=wf.nodes.some((n:any)=>n.type.startsWith('n8n-nodes-mist-prototype.'));
      const converted=installed?wf:migrate(wf,reverse);
      assert.deepEqual(wf,before);
      if(!installed)assert.deepEqual(migrate(converted,!reverse),before);
      if(installed){
        assert.equal(wf.active,false);
        for(const node of wf.nodes.filter((n:any)=>n.type.startsWith('n8n-nodes-mist.'))){
          types.add(node.type);assert.ok(!node.credentials&&!node.retryOnFail);
          assert.notEqual(node.parameters.executionMode,'request');
          assert.notEqual(node.parameters.mode,'request');
        }
      }
    }
  }
  assert.equal(types.size,3);
});

import {applicationKey,getEffect} from '../scripts/get-safety.mjs';
test('GET safety depends on route and readable OAS evidence, never operation names',()=>{
  const text={type:'string'};
  const schema={type:'object',properties:{registration_code:text}};
  const op={operationId:'renamed',description:'Return a registration code'};
  const path='/api/v1/orgs/{org_id}/example/register_cmd';
  assert.equal(getEffect({},path,op,schema,undefined),'registration');
  assert.equal(getEffect({},path+'/history',op,schema,undefined),undefined);
  assert.throws(()=>getEffect({},path,op,{...schema,properties:{registration_code:{...text,writeOnly:true}}},undefined),/Review/);
  assert.throws(()=>getEffect({},path,op,schema,'test'),/Review/);
  assert.throws(()=>getEffect({},'/api/v1/orgs/{org_id}/setting/x/setup',op,schema,'test'),/Review/);
  const fields={name:text,key:{...text,description:'Machine-readable key that identifies the application'}};
  const list=(key:any)=>({type:'array',items:{type:'object',properties:{...fields,key}}});
  assert.ok(applicationKey({},list(fields.key)));
  for(const key of [{format:'password'},{writeOnly:true},{description:'Application API key'}])
    assert.equal(applicationKey({},list({...fields.key,...key})),false);
  const info=read('generated/response-sensitivity.json').rest;
  for(const id of ['getOrgApplicationList','getSiteApplicationList','listApplications','listGatewayApplications'])
    assert.ok(!Object.keys(info[id]).some(k=>k.endsWith('.key')));
  assert.ok(info.listApplications['200 application/json[].app_image_url']);
});
test('new protected GETs require their own confirmation and preserve offline preview',async()=>{
  const actions=plan.operations.filter((o:any)=>o.effect);
  assert.equal(actions.length,7);
  for(const {id,effect} of actions){
    const op=catalog.operations.find(o=>o.id===id)!;
    assert.equal(op.api.confirm,true);
    const p={scope:op.scope,resource:op.resource,operation:id,path_org_id:org,executionMode:'request',confirm_other:true};
    const no=runner([p],false);
    await assert.rejects(no.execute(),/Confirm Action/);assert.equal(no.requests(),0);
    const preview=runner([{...p,executionMode:'preview'}],false);
    await preview.execute();assert.equal(preview.requests(),0);
    const yes=runner([{...p,['confirm_'+id]:true}],false);
    await yes.execute();assert.equal(yes.requests(),1);
    assert.ok(['registration','integrationTest'].includes(effect));
  }
});
test('live planning distinguishes raw identity records from ordinary aggregate counts',()=>{
  const risks=read('generated/response-sensitivity.json').rest;
  assert.equal(risks.countOrgUserMacs.$,'identity records in count response');
  assert.equal(risks.getOrgOauthAppLinkedStatus.$,'account linking URL');
  assert.notEqual(risks.countSiteZoneSessions.$,'identity records in count response');
  execFileSync(process.execPath,['scripts/live-status.mjs'],{stdio:'pipe'});
});
