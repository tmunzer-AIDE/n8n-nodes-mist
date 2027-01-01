import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {creationReferences} from '../scripts/creation-references.mjs';
import {read} from '../scripts/crud-plan.mjs';
import {Mist} from '../nodes/Mist/Mist.node.ts';
import {createPreview} from '../lib/preview.ts';

const catalog=read('nodes/Mist/generated/catalog.json');
const credentials={cloud:'api.eu.mist.com',token:'synthetic'};
const rules=read('oas/api-overrides.json').creationReferences;
const report=read('generated/creation-references.json');
const reviewed=report.rows.filter(row=>row.discovery);
const op=id=>catalog.operations.find(o=>o.id===id);
const preview=(o,params)=>createPreview(catalog,{scope:o.scope,resource:o.resource,operation:o.id,...params},credentials);

test('all reviewed roots remain unavailable in both editors and reject explicit raw values',()=>{
  assert.equal(reviewed.filter(r=>r.discovery==='Unresolved UUID').length,45);
  assert.equal(reviewed.filter(r=>r.discovery==='Review scoped reference').length,3);
  assert.equal(report.counts['Reviewed POST exception'],1);
  assert.equal(report.counts['Needs review']??0,0);
  for(const {operation,field,reason} of reviewed){
    const o=op(operation);
    assert.ok(reason);
    assert.ok(!o.bodyEditor.fields.some(f=>f.name===field||f.reference?.inputName===field));
    assert.ok(!o.payload.fields.some(f=>f.path===field));
    const path=Object.fromEntries(o.parameters.filter(p=>p.in==='path').map(p=>['path_'+p.name,randomUUID()]));
    const body={[field]:randomUUID(),...Object.fromEntries(o.payload.required.map(k=>[k,'synthetic']))};
    assert.throws(()=>preview(o,{...path,body:JSON.stringify(body)}),new RegExp('Body\\.'+field+': read-only'));
  }
});

test('classification follows schema and scope evidence and falls back on conflicting requests',()=>{
  const spec=read('oas/mist.openapi.json');
  const role=spec.paths[op('createMspSsoRole').path].post;
  role.operationId='renamed';
  const review=()=>JSON.parse(creationReferences(spec,rules).files['generated/creation-references.json']).rows;
  const status=(rows,id,key)=>rows.find(r=>r.operation===id&&r.field===key).status;
  const rows=review();
  assert.equal(status(rows,'renamed','org_id'),'Nested scope selection');
  assert.equal(status(rows,'inviteMspAdmin','admin_id'),'Invitation identity');
  assert.equal(status(rows,'createMspSso','org_id'),'Shared schema across scopes');
  assert.equal(status(rows,'createInstallerMap','site_id'),'Named path scope');
  spec.components.schemas.privilege_msp.properties.org_id.readOnly=true;
  spec.paths[op('inviteMspAdmin').path].post.requestBody.content['application/json'].examples.Example.value.admin_id=randomUUID();
  delete spec.paths[op('createOrgSso').path].post;
  const changed=review();
  for(const [id,key] of [['renamed','org_id'],['inviteMspAdmin','admin_id'],['createMspSso','org_id']])
    assert.equal(status(changed,id,key),'Needs review');
  assert.equal(spec.components.schemas.org_id.readOnly,true);
});

test('both saved versions preserve MSP privilege targets without adding a root owner or administrator',()=>{
  const {NodeHelpers}=createRequire(import.meta.url)('n8n-workflow');
  const {description}=new Mist();
  const locator=value=>({__rl:true,mode:'id',value});
  for(const typeVersion of [1,1.1])for(const id of ['inviteMspAdmin','createMspSsoRole','createMspSso']){
    const o=op(id),org=randomUUID(),msp=randomUUID();
    const row={scope:'org',role:'admin',_optional:{org_id_selection:locator(org)}};
    const values={scope:o.scope,resource:o.resource,operation:id,executionMode:'preview',path_msp_id:locator(msp),bodyMode:'fields'};
    if(id==='inviteMspAdmin')values[o.bodyEditor.collection]={email:'sample@example.invalid',privileges:{entry:[row]}};
    else values['bodyField_'+id+'_name']='synthetic';
    if(id==='createMspSsoRole')values.bodyField_createMspSsoRole_privileges={entry:[row]};
    const normalize=(v,defaults)=>NodeHelpers.getNodeParameters(description.properties,v,defaults,false,{typeVersion},description);
    const pv=preview(o,normalize(normalize(values,false),true));
    assert.equal(pv.sentToMist,false);
    assert.ok(pv.request.url.includes('/msps/'+msp+'/'));
    const body=pv.request.body;
    assert.ok(!Object.hasOwn(body,'org_id')&&!Object.hasOwn(body,'admin_id'));
    if(id!=='createMspSso')assert.deepEqual(body.privileges,[{scope:'org',role:'admin',org_id:org}]);
  }
});
