import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileCountPaths } from '../scripts/count-search-paths.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};
import overrides from '../oas/api-overrides.json' with {type:'json'};
import report from '../generated/count-search-paths.json' with {type:'json'};
import { createPreview } from '../lib/preview.ts';

const spec = JSON.parse(readFileSync('oas/mist.openapi.json','utf8'));
const rules = overrides.countSearchPaths;
const pair = () => structuredClone(catalog.operations.filter(o=>o.id.endsWith('WanClientEvents'))).map((o,i)=>{
  const {requestPath, ...op}=o;
  return {...op,id:'renamed'+i};
});

test('count/search discovery reports spelling differences without granting a route',()=>{
  const ops=pair();
  const discovered=compileCountPaths(spec,ops);
  assert.equal(discovered.length,2);
  assert.ok(discovered.every(x=>x.status==='review' && !('requestPath' in x)));
  assert.ok(ops.every(o=>!('requestPath' in o)));
  const applied=compileCountPaths(spec,ops,rules);
  assert.ok(applied.every(x=>x.status==='corrected' && x.requestPath===x.path.replace('/wan_client/','/wan_clients/')));
  assert.equal(report.length,74);
  assert.equal(report.filter(o=>o.status==='exact').length,66);
  assert.equal(report.filter(o=>o.status==='unpaired').length,6);
  assert.equal(catalog.operations.filter(o=>o.requestPath).length,2);
});

test('stale, ambiguous, conflicting and incompatible count/search policies fail closed',()=>{
  const ops=pair();
  assert.throws(()=>compileCountPaths(spec,ops,[...rules,...rules]),/Duplicate/);
  assert.throws(()=>compileCountPaths(spec,ops.filter(o=>o.scope==='sites'),rules),/Unused/);
  const target='/api/v1/orgs/{org_id}/wan_clients/events/count';
  assert.throws(()=>compileCountPaths({...spec,paths:{...spec.paths,[target]:{get:{}}}},pair(),rules),/Incompatible/);
  for(const change of [
    (s:any)=>s.api.confirm=true,
    (s:any)=>s.parameters.find((p:any)=>p.name==='type').schema.type='integer',
    (s:any)=>s.path=target.replace('/count','/search').replace('wan_clients','wan_client'),
    (s:any)=>s.resource='another',
    (s:any)=>s.api.response='array',
  ]){
    const altered=pair();
    change(altered.find(o=>o.scope==='orgs' && o.path.endsWith('/search')));
    assert.throws(()=>compileCountPaths(spec,altered,rules),/Incompatible/);
  }
  assert.throws(()=>compileCountPaths(spec,[...ops,ops.find(o=>o.path.endsWith('/search'))!],rules),/Incompatible/);
});

test('both WAN event count previews keep the scoped template, filters and original operation ID',()=>{
  const owner='10000000-0000-4000-8000-000000000033';
  for(const scope of ['orgs','sites']){
    const operation=scope==='orgs'?'countOrgWanClientEvents':'countSiteWanClientEvents';
    const queryParameters={distinct:'mac',type:'sample',duration:'1h',limit:3};
    const preview=createPreview(catalog,{scope,resource:scope+':clients-wan',operation,queryParameters,
      path_site_id:{__rl:true,mode:'id',value:owner}},{orgId:owner,token:'synthetic',cloud:'api.eu.mist.com'});
    assert.equal(preview.operationId,operation);
    assert.equal(preview.request.url,'https://api.eu.mist.com/api/v1/'+scope+'/'+owner+'/wan_clients/events/count');
    assert.deepEqual({...preview.request.query},queryParameters);
    assert.equal(preview.sentToMist,false);
  }
});
