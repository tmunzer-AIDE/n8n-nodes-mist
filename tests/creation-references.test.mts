import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {creationReferences} from '../scripts/creation-references.mjs';
import {read,mappedPlans} from '../scripts/crud-plan.mjs';
import {buildRequest,createPreview} from '../lib/preview.ts';
import {mockResult} from '../lib/mock.ts';
import {requestFailure} from '../lib/diagnostics.ts';
import lab from '../scripts/lab/crud-runner.cjs';

const catalog=read('nodes/Mist/generated/catalog.json');
const [plan]=mappedPlans();
const op=catalog.operations.find(o=>o.id===plan.actions.create);
const credentials={cloud:'api.eu.mist.com',token:'fake-token'};
const map=randomUUID(),site=randomUUID();
const params={scope:op.scope,resource:op.resource,operation:op.id,path_site_id:site};
const body=lab.pilotBody(plan,'n8n-l29-abcdef12345678-1',map);
const raw=(b:unknown)=>buildRequest(catalog,{...params,body:JSON.stringify(b)},credentials);

test('creation exception follows POST schema and never changes the source, PUT or the response',()=>{
  const spec=read('oas/mist.openapi.json'),rules=read('oas/api-overrides.json').creationReferences;
  const source=spec.components.schemas.zone.properties.map_id;
  spec.paths[op.path].post.operationId='renamed';
  const review=creationReferences(spec,rules);
  assert.equal(review.applied.get('renamed').list,'listSiteMaps');
  assert.equal(source.readOnly,true);
  assert.equal(review.spec.paths[op.path].post.requestBody.content['application/json'].schema.properties.map_id.readOnly,false);
  assert.equal(review.spec.paths[plan.detail].put,spec.paths[plan.detail].put);
  assert.equal(review.spec.paths[op.path].post.responses,spec.paths[op.path].post.responses);
  assert.throws(()=>creationReferences(spec,[...rules,...rules]),/Review/);
  source.readOnly=false;
  assert.throws(()=>creationReferences(spec,rules),/stale/);
});
test('scoped map input, mock projection and field diagnostics share the POST contract',()=>{
  const form=lab.fields(op,body);
  const fields=form[op.bodyEditor.collection];
  delete fields.map_id;
  fields.map_id_selection={__rl:true,mode:'id',value:map};
  const pv=createPreview(catalog,{...params,...form},credentials);
  assert.equal(pv.sentToMist,false);
  assert.deepEqual(pv.request.body,body);
  assert.deepEqual(raw(body).body,body);
  assert.equal(mockResult(op.id,op.api,raw(body)).records[0].map_id,map);
  assert.equal(requestFailure({operationId:op.id,method:'POST',guarded:true,attempts:1},'',{statusCode:400,headers:{},body:{detail:'Missing field: map_id'}}).diagnostics?.field,'map_id');
  assert.ok(op.selectionGuards.some(g=>g.method==='lookup_listSiteMaps_map_id'&&g.parents.includes('path_site_id')));
  const update=catalog.operations.find(o=>o.id===plan.actions.update);
  assert.throws(()=>buildRequest(catalog,{...params,operation:update.id,path_zone_id:randomUUID(),body:JSON.stringify(body)},credentials),/read-only/);
});
test('both editors reject degenerate mapped polygons and retain legacy omissions',()=>{
  const legacy={name:'legacy',vertices:[{x:0,y:0}]};
  assert.deepEqual(raw(legacy).body,legacy);
  assert.match(raw(legacy).warnings[0],/map_id/);
  assert.throws(()=>raw({...body,map_id:'bad'}),/UUID/);
  const p={x:1,y:1},q={x:2,y:2};
  for(const vertices of [[],[p,q,p],[p,q,{x:3,y:3}],[p,q,{x:-1,y:3}]]){
    const value={...body,vertices};
    assert.throws(()=>raw(value),/vertices/);
    assert.throws(()=>buildRequest(catalog,{...params,...lab.fields(op,value)},credentials),/vertices/);
  }
  assert.doesNotThrow(()=>raw({...body,vertices:[...body.vertices,body.vertices[0]]}));
});

import {continuationCoverage} from '../scripts/continuation-coverage.mjs';
test('mapped evidence preserves the rejected no-map history and requires cleanup',()=>{
  const args=['oas/mist.openapi.json','nodes/Mist/generated/catalog.json','oas/crud-overrides.json','generated/pilot-coverage.json'].map(read);
  const rec={created:3,deleted:3,paged:1,interrupted:0};
  const generate=()=>JSON.parse(continuationCoverage(...args,{parents:1,maps:1,journals:1,records:{listSiteZones:rec}},29)['generated/mapped-coverage.json']);
  const report=generate();
  assert.equal(report.counts.multiPage,37);
  assert.match(report.operations.find(o=>o.id==='listSiteZones').prior,/400/);
  rec.deleted--;
  assert.throws(generate,/evidence/);
});
