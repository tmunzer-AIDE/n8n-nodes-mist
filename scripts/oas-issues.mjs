// Evidence is read-only. Report rows never authorize a request or an override.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {resolveSchema} from './oas-schema.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const spec=read('oas/mist.openapi.json'),version=spec.info.version;
const pin=read('oas/source.json');
assert.equal(version,pin.version);
assert.equal(createHash('sha256').update(readFileSync('oas/'+pin.file)).digest('hex'),pin.sha256);
const rules=read('oas/api-overrides.json');
const catalog=read('nodes/Mist/generated/catalog.json');
const ops=new Map(catalog.operations.map(o=>[o.id,o]));
const headers=read('generated/header-pagination.json');
const unresolved=read('generated/endpoint-discrepancies.json');
assert.equal(version,headers.version);
const csv=readFileSync('docs/live-09-coverage.csv','utf8').trim().split(/\r?\n/).slice(1);
const evidence=new Map(csv.map(line=>{
  const cols=[...line.matchAll(/"((?:[^"]|"")*)"/g)].map(m=>m[1].replaceAll('""','"'));
  return [cols[0],{result:cols[4],notes:cols[5]}];
}));
assert.equal(evidence.size,ops.size);
const issues=[];
const webhooks=read('generated/webhook-coverage.json').topics.flatMap(t=>[
  ...t.enforcedByPolicy.map(field=>({topic:t.topic,field,kind:'Envelope requirement absent'})),
  ...t.exampleWarnings.map(field=>({topic:t.topic,field,kind:'Example conflicts with declared scope format'}))
]);
const samples=read('oas/websocket-overrides.json').missingNumericCommas;

function add(group,id,observation,proposal){
  const op=ops.get(id);
  assert.ok(op&&spec.paths[op.path][op.method.toLowerCase()].operationId===id,id);
  const proof=evidence.get(id);
  if(group==='Observed')assert.match(proof.result,/^Passed/);
  issues.push({group,id,method:op.method,path:op.path,observation,proposal,...proof});
}
for(const op of ops.values())if(op.requestPath&&op.requestPath!==op.path&&op.path.includes('/wan_client/events/count')){
  add('Observed',op.id,'Singular count path returned HTML 404. Plural count path worked. Empty results echoed distinct=type for distinct=mac.',
    'Confirm '+op.requestPath+' and document supported groupings.');
}
assert.ok(spec.components.schemas.zone.properties.map_id.readOnly&&rules.creationReferences.some(r=>r.schema==='zone'));
add('Observed','createSiteZone','zone.map_id is read-only. A polygon without a map returned 400. Explicit map creation worked and the mapping survived a rename.',
  'Document the POST input separately. Keep PUT map reassignment unverified.');
for(const [id,p] of Object.entries(rules.operations)){
  const body=p.emptyResponse;
  const detail=body?.kind==='zeroBytes'?'HTTP 200 had a zero-byte body. This cannot establish completeness.':
    body?.kind==='identityRows'?'Identity-only site rows omitted metrics and interval.':
    body?.kind==='emptyArray'?'No data returned an empty array in place of the documented object.':
    p.derivedArray?'The documented object was returned as an array.':
    p.numericDictionary?'The response was a model-keyed numeric dictionary.':
    p.metricWindow?'A time window was returned without the documented sample or result collection.':
    p.searchEnvelope?'Filtered reads returned a results envelope with a cursor instead of the documented bare array.':null;
  if(detail)add('Observed',id,detail,'Describe the alternate success schema and explicit no-data behavior.');
}
for(const op of headers.operations.filter(o=>o.termination==='emptyArrayPage')){
  add('Observed',op.id,'Empty first array lacked paging headers.'+(rules.operations[op.id].emptyArrayMinimum?' The schema requires at least one item.':''),
    'Specify the empty-page contract, totals and continuation headers.');
}
add('Observed','getSiteWxRulesUsage','Default rule omitted name, client_mac, usage, dst_allow_wxtags and dst_deny_wxtags. Configuration metadata included id, created_time, modified_time, org_id, site_id, for_site, enabled and nullable template_id.',
  'Specify default-rule variants and nullability. Missing counters do not imply zero.');
for(const id of ['getSiteStats','listOrgSiteStats'])add('Observed',id,'stats_site included undocumented num_router and num_router_connected integers.',
  'Add independent optional router counters.');
for(const id of ['createOrgAsset','createSiteAsset'])add('Observed',id,'The BLE asset family returned server-generated tag_id values outside the declared UUID format during isolated pilots.',
  'Clarify the tag identifier format. Keep the primary asset UUID separate.');
for(const r of unresolved){
  assert.equal(evidence.get(r.id).result,'HTTP '+r.status);
  add('Unresolved',r.id,r.status===404?'HTTP 404 on the documented endpoint.':'HTTP 400 with default and filtered parameters.',
    r.status===404?'Verify route availability, cloud, access and prerequisites.':'Document valid filter combinations and no-data errors.');
}
for(const [id,fields] of Object.entries(rules.parameterExclusions))
  for(const [key,p] of Object.entries(fields))add('Schema review',id,key+' declares '+p.format+'. '+p.reason,'Reconcile the query schema with the example.');
for(const [id,policy] of Object.entries(rules.payloadExceptions))
  if(policy.requiredItemId)add('Schema review',id,'The shared '+policy.requiredItemId+' schema marks the item identity read-only.','Describe the update-specific identifier requirement.');
const references=new Set(),missing=new Set(),discriminators=[];
function visit(value){
  if(!value||typeof value!=='object')return;
  if(typeof value.$ref==='string'&&value.$ref.startsWith('#/')){
    references.add(value.$ref);
    try{resolveSchema(spec,{$ref:value.$ref});}catch{missing.add(value.$ref);}
  }
  for(const child of Object.values(value))visit(child);
}
visit(spec);
for(const [schema,s] of Object.entries(spec.components.schemas)){
  const d=s.discriminator;
  for(const [tag,ref] of Object.entries(d?.mapping??{})){
    const prop=resolveSchema(spec,{$ref:ref}).properties?.[d.propertyName];
    const def=resolveSchema(spec,prop);
    if(def.enum&&!def.enum.includes(tag))discriminators.push({schema,tag,ref,enum:def.enum});
  }
}
const report={version,commit:pin.commit,webhooks,websocketSampleSyntax:samples,operations:ops.size,uniqueLocalRefs:references.size,unresolvedRefs:[...missing],
  discriminatorEnumConflicts:discriminators,readOnlyDiscriminators:rules.readOnlyDiscriminators,
  pagingWithoutAllHeaders:headers.operations.filter(o=>o.declared.length<3).map(o=>o.id),issues};
const escape=value=>'"'+String(value).replaceAll('"','""')+'"';
const columns=['group','id','method','path','observation','proposal','result','notes'];
const exportCsv=[columns,...issues.map(row=>columns.map(c=>row[c]))].map(row=>row.map(escape).join(',')).join('\n')+'\n';
const lines=['# Mist OpenAPI issue report','',
  '[Pinned OAS '+version+']('+pin.source+'/blob/'+pin.commit+'/'+pin.file+')'+' · '+ops.size+' operations · Global 02 lab through LIVE-31','',
  'These findings combine the pinned specification, reviewed exceptions and historical lab evidence. The release tests used isolated fixtures. Empty results cannot establish populated behavior. No live request was made to generate this report.','',
  'The [REST findings CSV](oas-issues.csv) has one entry per affected operation. Shared schema issues can affect several operations. Each entry includes the recorded live result and evidence notes. The [JSON report](../generated/oas-issues.json) also lists the webhook and header cases.','',
  '## Highest priority','',
  'Correct the two WAN count paths, clarify map selection for zone creation and describe the observed alternate response shapes. The 404 and 400 cases below need vendor confirmation before changing any route.',''];
for(const section of ['Observed','Unresolved','Schema review']){
  const rows=issues.filter(x=>x.group===section);
  lines.push('## '+section+' ('+rows.length+')','',
    '| Operation and OAS route | Evidence | Suggested specification change or check |','| --- | --- | --- |',
    ...rows.map(x=>'| ['+x.id+'](live-operations.md#'+x.id.toLowerCase()+')<br>`'+x.method+' '+x.path+'` | '+x.observation+' | '+x.proposal+' |'),'');
}
lines.push('## Inbound webhook definitions','',
  'The receiver checks the envelope before processing an event. Review these missing requirements and the example mismatch against actual signed deliveries. The fixture tests do not establish vendor behavior.','',
  '| Topic | Property | Review |','| --- | --- | --- |',...webhooks.map(w=>'| '+w.topic+' | '+w.field+' | '+w.kind+' |'),'',
  'See [webhook coverage](webhook-coverage.md). The separate [WebSocket sample set](websocket-coverage.md) contains missing numeric separators for '+samples.join(', ')+'. This is a sample syntax issue outside the REST specification.','',
  '## Cross-cutting checks','',
  '- '+references.size+' distinct local references inspected. '+missing.size+' failed resolution.',
  '- '+discriminators.length+' conflicts between explicit discriminator mapping keys and direct property enums. This check covers directly declared component properties only.',
  '- Read-only discriminator exceptions for '+Object.keys(rules.readOnlyDiscriminators).join(' and ')+' need separate writable request schemas. See [payload validation](payload-validation-coverage.md).',
  '- '+report.pagingWithoutAllHeaders.length+' of '+headers.operations.length+' numbered array reads lack declarations for all three pagination headers. This describes the documentation. See [observed continuation](mapped-coverage.md).',
  '- [Configuration and statistics differences](configuration-metadata.md) are candidates for review. A field in one schema alone does not establish a defect in the other.',
  '- [Read-only creation fields](creation-references.md) remain protected except for the verified zone creation case.',
  '', 'See [operation evidence](live-09-coverage.csv), [unresolved endpoint diagnostics](endpoint-discrepancies.md) and [machine-readable findings](../generated/oas-issues.json). Rebuild with `npm run oas:issues`.','');
for(const [file,data] of [['docs/oas-issues.md',lines.join('\n')],['docs/oas-issues.csv',exportCsv],['generated/oas-issues.json',JSON.stringify(report,null,2)+'\n']]){
  if(process.argv.includes('--check'))assert.ok(readFileSync(file,'utf8')===data,'Regenerate '+file);
  else writeFileSync(file,data);
}
