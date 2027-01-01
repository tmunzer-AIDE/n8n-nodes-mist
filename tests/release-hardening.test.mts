import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { executeApi } from '../lib/api.ts';
import { apiContract } from '../scripts/api-contracts.mjs';
import { compileOutputRedaction } from '../scripts/preview-redaction.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};
import masks from '../nodes/Mist/generated/output-redaction.json' with {type:'json'};

const credentials={token:'TOKEN_SYNTHETIC_07',cloud:'api.eu.mist.com'};
const plan={method:'GET',url:'https://api.eu.mist.com/api/v1/self',query:{}};
const node=new Mist();

test('pack emits its checked path for both CI runtimes, independent of major version',()=>{
  const workflow=readFileSync('.github/workflows/ci.yml','utf8');
  assert.match(workflow,/id: pack\s+run: node scripts\/release-check.mjs/);
  assert.ok(workflow.includes('path: ${{ steps.pack.outputs.archive }}'));
  assert.ok(workflow.includes('if-no-files-found: error'));
});

test('one action node keeps routes, descriptions, stale warnings and payload examples',()=>{
  const fields=node.description.properties;
  assert.ok(fields.length<5300);
  assert.ok(!fields.some(f=>f.name==='apiDescription'));
  const all=fields.filter(f=>f.name==='operation').flatMap(f=>f.options as any[]);
  const picker=new Map(all.map(p=>[p.value,p.description]));
  for(const op of catalog.operations) if(op.description)assert.ok(picker.get(op.id).includes(' — '),op.id);
  for(const name of ['selectionNotice','confirmationRoute','payloadFieldReference','payloadExample_createOrgSite'])
    assert.ok(fields.some(p=>p.name===name));
});

test('output paths follow successful schemas including variants, lists, maps and envelope metadata',()=>{
  const hidden={type:'string',format:'password'};
  const schema={type:'object',properties:{nonce:hidden,results:{type:'array',items:{oneOf:[
    {type:'object',properties:{identities:{type:'object',additionalProperties:hidden}}},
    {type:'object',properties:{code:{type:'string',writeOnly:true}}}
  ]}}}};
  const spec={paths:{'/read':{get:{responses:{200:{content:{'application/json':{schema}}}}}}}};
  const rules=compileOutputRedaction(spec,{operations:[{id:'renamed',method:'GET',path:'/read',api:{response:'results'}}]});
  assert.deepEqual(rules.renamed.metadata,[['nonce']]);
  assert.ok(rules.renamed.rows.some((p:string[])=>p.join('.')==='identities.*'));
  assert.ok(rules.renamed.rows.some((p:string[])=>p.join('.')==='code'));
  assert.ok(masks.getOrgApiToken.rows.some(p=>p.join('.')==='key'));
  assert.ok(!Object.hasOwn(masks,'listApplications'));
  assert.ok(Object.keys(masks).every(id=>catalog.operations.some(op=>op.id===id&&!op.api.previewOnly)));
});

test('redaction is per item and never changes returned API objects or reveals the configured token',async()=>{
  const body={id:randomUUID(),passphrase:'demo-secret',nested:{secret:'hidden'},other:credentials.token};
  const params:any={scope:'orgs',operation:'getOrgPsk',resource:'orgs:psks',path_org_id:randomUUID(),path_psk_id:body.id,executionMode:'request'};
  const [results]=await node.execute.call({
    getInputData:()=>[{},{}],getCredentials:()=>credentials,getNode:()=>({typeVersion:1.1}),continueOnFail:()=>false,
    getNodeParameter:(k:string,i:number,d:unknown)=>k==='responseOptions'?{includeSecrets:i===1}:params[k]??d,
    helpers:{httpRequest:async()=>({statusCode:200,headers:{},body})},
  } as any);
  assert.equal(results[0].json.passphrase,'[REDACTED]');
  assert.equal((results[0].json.nested as any).secret,'[REDACTED]');
  assert.equal(results[1].json.passphrase,'demo-secret');
  assert.equal(body.passphrase,'demo-secret');
  assert.ok(!JSON.stringify(results).includes(credentials.token));
});

test('retry only transient safe reads, respecting the shared deadline, attempt budget and cancellation',async()=>{
  for(const [code,method,confirmed,expected] of [
    ['ETIMEDOUT','GET',false,3],['ECONNRESET','GET',false,3],['EAI_AGAIN','GET',false,3],
    ['ECONNRESET','GET',true,1],['ECONNRESET','DELETE',true,1],['ECONNRESET','POST',true,1],
    ['ERR_CANCELED','GET',false,1],['CERT_HAS_EXPIRED','GET',false,1],['ENOTFOUND','GET',false,1]
  ] as const){
    let attempts=0;const delays:number[]=[];
    await assert.rejects(executeApi(async()=>{attempts++;throw {cause:{code},message:'PRIVATE'}},credentials,
      {...plan,method},{response:'object',confirm:confirmed},{confirmed,sleep:async d=>{delays.push(d);}}),e=>!String(e).includes('PRIVATE'));
    assert.equal(attempts,expected,code);
    assert.deepEqual(delays,expected===1?[]:[500,1000]);
  }
  for(const cancel of [true,false]){
    let count=0;const controller=new AbortController();
    await assert.rejects(executeApi(async()=>{count++;throw {code:'ETIMEDOUT'}},credentials,plan,{response:'object'},
      {deadline:Date.now()+(cancel?5000:250),signal:controller.signal,sleep:async()=>controller.abort()}));
    assert.equal(count,1);
  }
});

test('only explicit higher integer maxima change paging, and all budgets remain active',async()=>{
  const cert=catalog.operations.find(o=>o.id==='listOrgIssuedClientCertificates')!;
  assert.deepEqual(catalog.operations.filter(o=>o.api.maxPageSize).map(o=>o.id),[cert.id]);
  const spec=JSON.parse(readFileSync('oas/mist.openapi.json','utf8'));
  const route=spec.paths[cert.path].get;
  const inputs=structuredClone(cert.parameters);
  const limit=inputs.find(p=>p.name==='limit')!;
  for(const [maximum,size] of [[350,350],[2000,1000],[undefined,undefined]]){
    limit.schema.maximum=maximum;
    const c=apiContract(spec,'get',{...route,operationId:'renamed'},inputs);
    assert.equal(c.maxPageSize,size);
  }
  const seen:any[]=[];
  const data=await executeApi(async ({qs}:any)=>{
    seen.push(qs);
    if(seen.length===2)throw {code:'ECONNRESET'};
    return {statusCode:200,headers:{},body:{total:2,page:qs.page,results:[{n:qs.page}]}};
  },credentials,{...plan,query:{name:'same'}},cert.api,{returnAll:true,sleep:async()=>{}});
  assert.deepEqual(seen,[1,2,2].map(page=>({limit:1000,page,name:'same'})));
  assert.equal(data.records.length,2);
  assert.equal(data.complete,true);
});

test('site suggestions cache only projections for the same credential, parent and cloud after consent',async t=>{
  t.mock.timers.enable({apis:['Date'],now:100});
  let id=randomUUID(),reads=0,allow=true,org=randomUUID();
  const auth={...credentials};
  const search=(filter:string)=>node.methods.listSearch.searchSites.call({
    getNodeParameter:(k:string,f:unknown)=>k==='lookupOrgId'?org:k==='allowLiveLookups'?allow:f,
    getNode:()=>({credentials:{mistTokenApi:{id}}}),getCredentials:async()=>auth,
    helpers:{httpRequest:async()=>{reads++;return {statusCode:200,headers:{'x-page-page':'1','x-page-total':'1','x-page-limit':'100'},
      body:[{name:'Example',id:'site',org_id:org,password:'PRIVATE'}]};}},
  } as any,filter);
  const result=await search('exa');result.results[0].name='changed';
  assert.equal((await search('site')).results[0].name,'Example');
  assert.deepEqual((await search('other')).results,[]);
  assert.equal(reads,1);
  allow=false;await assert.rejects(search(''),/Enable Load/);allow=true;
  org=randomUUID();await search('');
  auth.token=randomUUID();await search('');
  auth.cloud='api.mist.com';await search('');
  id=randomUUID();await search('');
  t.mock.timers.tick(10001);await search('');
  assert.equal(reads,6);
});
