import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { composite } from '../lib/composites.ts';
import { compileComposites } from '../scripts/composite-actions.mjs';
import registration from '../generated/webhook-registration.json' with {type:'json'};
import groups from '../nodes/Mist/generated/composites.json' with {type:'json'};
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};
import fields from '../nodes/Mist/generated/properties.json' with {type:'json'};

const {NodeHelpers}=createRequire(import.meta.url)('n8n-workflow');
const mist=new Mist();
const credentials={token:'TESTTOKEN',cloud:'api.eu.mist.com'};
const locator=(value:string)=>({__rl:true,mode:'id',value});
const normalize=(p:any)=>NodeHelpers.getNodeParameters(mist.description.properties,p,true,false,{typeVersion:1.1},mist.description);
const run=(p:any)=>mist.execute.call({
  getCredentials:()=>credentials,getNode:()=>({typeVersion:1.1}),continueOnFail:()=>false,getInputData:()=>[{}],
  getNodeParameter:(name:string,_i:number,fallback:unknown)=>p[name]??fallback,
  helpers:{httpRequest:()=>assert.fail('offline')}
} as any);

test('composite generation rejects ambiguous, incompatible and missing sources',()=>{
  assert.deepEqual(compileComposites(catalog,fields,registration),groups);
  const extra=catalog.operations.find(o=>o.id===registration.org.read);
  assert.throws(()=>compileComposites({...catalog,operations:[...catalog.operations,extra]},fields,registration),/ambiguous/);
  const altered=structuredClone(registration);
  altered.site.diagnostics.ping=registration.org.diagnostics.ping;
  assert.throws(()=>compileComposites(catalog,fields,altered),/Incompatible/);
  altered.site.diagnostics.ping=registration.site.read;
  assert.throws(()=>compileComposites(catalog,fields,altered),/Unsafe/);
  assert.throws(()=>compileComposites(catalog,[],registration),/binding/);
});

test('eight actions normalize separately from REST, preview offline and reject mismatched scopes',async()=>{
  const actions=mist.description.properties.filter(p=>p.name==='operation').flatMap(p=>p.options as any[]);
  assert.equal(new Set(actions.map(a=>a.value)).size,catalog.operations.length+8);
  for(const g of groups)for(const a of g.actions){
    const params={scope:g.scope,resource:g.resource,operation:a.id,...Object.fromEntries(g.selectors.map(name=>[name,locator(randomUUID())])),
      expectedUrl:'https://example.org/webhook/'+randomUUID()+'/mist',previewOutput:'both',outputMode:'full',confirmPing:true};
    const saved=normalize(params);
    assert.equal(saved.executionMode,'preview');
    for(const key of ['previewOutput','outputMode','confirmPing','queryParameters','bodyMode','apiFilters'])assert.equal(saved[key],undefined,key);
    assert.equal(normalize({...params,executionMode:'request'}).confirmPing,a.kind==='ping'?true:undefined);
    assert.equal(saved.historySize,a.kind==='history'?50:undefined);
    const [[out]]=await run(saved);
    assert.equal(out.json.sent,false);
    assert.equal(out.json.operationId,a.source);
    assert.deepEqual(out.pairedItem,{item:0});
    assert.throws(()=>composite('account',g.resource,a.id),/Reselect/);
    assert.throws(()=>composite(g.scope,g.resource,a.source),/Reselect/);
  }
});

test('diagnostic lookup opt-in and saved parent markers guard both scoped webhook lists', async()=>{
  for(const g of groups){
    const id=randomUUID(),org=randomUUID(),site=randomUUID();
    const params:any={scope:g.scope,resource:g.resource,operation:g.actions[0].id,executionMode:'preview',
      [g.orgInput]:locator(org),path_site_id:locator(site)};
    const method=catalog.operations.find(o=>o.id===g.read)!.lookups!.webhook_id!;
    let reads=0;
    const search=()=> (mist.methods.listSearch as any)[method].call({
      getNodeParameter:(key:string,fallback:unknown)=>params[key]??fallback,getCredentials:()=>credentials,
      helpers:{httpRequest:async(o:any)=>{
        reads++;
        assert.ok(o.url.includes(g.owner==='site'?site:org));
        return {statusCode:200,headers:{'x-page-total':'1','x-page-limit':'100','x-page-page':'1'},body:[{id,name:'Example',org_id:org,...(g.owner==='site'&&{site_id:site})}]};
      }}
    });
    await assert.rejects(search(),/Load Resource Lists/);
    assert.equal(reads,0);
    params.allowLiveLookups=true;
    const {results:[choice]}=await search();
    assert.equal(choice.value,id);
    assert.match(choice.name,/Mist#/);
    params.path_webhook_id={__rl:true,mode:'list',value:id,cachedResultName:choice.name};
    assert.equal((await run(params))[0][0].json.sent,false);
    params[g.owner==='site'?'path_site_id':'path_org_id']=locator(randomUUID());
    await assert.rejects(run(params),/Parent changed/);
    assert.equal(reads,1);
  }
});
