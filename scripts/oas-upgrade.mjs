// Maintainer tooling only. The runtime and ordinary generation remain offline.
import { prepareSource, sanitizeExamples } from './oas-sanitize.mjs';
import { streamChanges } from './websocket-streams.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, isDeepStrictEqual as same } from 'node:util';
import { tmpdir } from 'node:os';

const repo = 'mistsys/mist_openapi';
const file = 'mist.openapi.json';
const source = 'https://github.com/' + repo;
const hash = data => createHash('sha256').update(data).digest('hex');
const json = path => JSON.parse(readFileSync(path));
const write = (path, data) => writeFileSync(path,JSON.stringify(data,null,2)+'\n');
const id = /^[a-f0-9]{40}$/;
const versionPattern = /^\d{4}\.\d+\.\d+$/;

async function download(url) {
  const res = await fetch(url,{ redirect:'error', signal:AbortSignal.timeout(30000), headers:{ 'User-Agent':'mist-oas-maintenance' } });
  if (!res.ok) throw Error('Upstream returned HTTP ' + res.status + ' for ' + url);
  return Buffer.from(await res.arrayBuffer());
}

export function verifyPin(raw, pin) {
  if (pin.source !== source || pin.file !== file || !id.test(pin.commit) || hash(raw) !== pin.sha256)
    throw Error('Invalid Mist source or checksum');
  if (!/^[a-f0-9]{64}$/.test(pin.upstreamSha256) || !sanitizeExamples(raw).equals(raw))
    throw Error('Review Mist upstream provenance or unredacted credential examples');
  const spec = JSON.parse(raw);
  if (!versionPattern.test(pin.version) || spec.info?.version !== pin.version || !spec.openapi?.startsWith('3.') ||
      !Object.keys(spec.paths ?? {}).length || !spec.components?.schemas || !spec.servers?.length)
    throw Error('Unexpected OpenAPI document or version');
  return spec;
}

async function candidate(version, commit, sha256) {
  if (version && !versionPattern.test(version)) throw Error('Expected a Mist version such as 2611.1.5');
  if (!commit) {
    const history = JSON.parse(await download('https://api.github.com/repos/'+repo+'/commits?path='+file+'&per_page=100'));
    const record = version && history.find(c=>c.commit.message.split(/[^0-9.]+/).includes(version));
    commit = (record || history[0])?.sha;
  }
  if (!id.test(commit)) throw Error('Supply a full upstream --commit');
  const upstream = await download('https://raw.githubusercontent.com/'+repo+'/'+commit+'/'+file);
  const {raw,upstreamSha256,sha256:localHash}=prepareSource(upstream,sha256);
  const detected = JSON.parse(raw).info?.version;
  if (version && detected !== version) throw Error('Found '+detected+' instead of '+version+'. Specify the exact upstream --commit.');
  const pin = { source,commit,file,sha256:localHash,upstreamSha256,version:detected };
  return { pin, raw, spec:verifyPin(raw,pin) };
}

function actions(spec) {
  const table = {};
  for (const [path,route] of Object.entries(spec.paths)) for (const [method,op] of Object.entries(route)) {
    if (!/^(get|put|post|delete|patch|head|options|trace)$/.test(method)) continue;
    if (!['get','put','post','delete'].includes(method) || !op.operationId || Object.hasOwn(table,op.operationId))
      throw Error('Unsupported or duplicate operation at '+method+' '+path);
    table[op.operationId] = { method,path,op,parameters:route.parameters };
  }
  return table;
}
function diff(a={},b={}) {
  const added=Object.keys(b).filter(k=>!Object.hasOwn(a,k));
  const removed=Object.keys(a).filter(k=>!Object.hasOwn(b,k));
  const changed=Object.keys(a).filter(k=>Object.hasOwn(b,k)&&!same(a[k],b[k]));
  return { added,removed,changed };
}
// Extract wire compatibility even when a candidate fails policy compilation.
// No example bodies, defaults or arbitrary example fields enter the report.
function inboundEvidence(spec) {
  function resolve(value) {
    for(let i=0;i<16 && value?.$ref;i++){
      const name=/^#\/components\/schemas\/([\w.-]+)$/.exec(value.$ref)?.[1];
      if(!name) return;
      value=spec.components?.schemas?.[name];
    }
    return value;
  }
  const records={};
  for(const [source,path] of Object.entries(spec.webhooks??{})){
    const body=resolve(path.post?.requestBody?.content?.['application/json']?.schema);
    const literal=resolve(body?.properties?.topic)?.enum;
    if(!Array.isArray(literal) || literal.length!==1 || typeof literal[0]!=='string') continue;
    const fields={},nullable=[];
    function visit(raw,key,required,parents) {
      const field=resolve(raw);
      if(!field || parents.has(field) || parents.size>16)return;
      const seen=new Set(parents).add(field);
      const types=[field.type].flat();
      if(types.includes('null') || field.nullable===true) nullable.push(key);
      fields[key]={type:types.filter(t=>t!=='null'),required,format:field.format,enum:field.enum,
        min:field.minimum,max:field.maximum,minItems:field.minItems,additionalProperties:typeof field.additionalProperties==='boolean'?field.additionalProperties:undefined};
      if(field.items)visit(field.items,key+'[]',true,seen);
      for(const [child,value] of Object.entries(field.properties??{}))
        visit(value,key+'.'+child,field.required?.includes(child)??false,seen);
      if(typeof field.additionalProperties==='object')visit(field.additionalProperties,key+'.*',false,seen);
    }
    visit(body.properties.events,'events',body.required?.includes('events')??false,new Set());
    records[literal[0]]={source,fields,nullable:nullable.sort(),topicRequired:body.required?.includes('topic')??false};
  }
  return records;
}

const membership=values=>Object.fromEntries(values.map(v=>[v,true]));
export function compareWireTopics(a,b) {
  const prior=inboundEvidence(a),next=inboundEvidence(b);
  const {added,removed,changed}=diff(prior,next);
  const renamed=removed.flatMap(from=>added.filter(to=>prior[from].source===next[to].source).map(to=>({from,to})));
  const changes=changed.map(topic=>({topic,fields:diff(prior[topic].fields,next[topic].fields),
    nullable:diff(membership(prior[topic].nullable),membership(next[topic].nullable)),
    topicRequired:[prior[topic].topicRequired,next[topic].topicRequired],sources:[prior[topic].source,next[topic].source]}));
  return {added,removed,renamed,changes};
}

export function compareWebhookPolicies(oldCoverage,newCoverage,oldPolicy,newPolicy){
  const blockers=[];
  const flags=coverage=>Object.fromEntries(coverage.topics.map(t=>[t.topic,t.diagnostic]));
  const kinds=diff(flags(oldCoverage),flags(newCoverage));
  for(const topic of [...kinds.removed,...kinds.changed])
    blockers.push('Saved webhook selection requires migration: '+topic);
  const scopes={};
  for(const scope of ['org','site']){
    const prior=oldPolicy[scope],next=newPolicy[scope];
    const registration=diff(membership(prior.topics),membership(next.topics));
    const delivery=diff(membership(prior.diagnostics.topics),membership(next.diagnostics.topics));
    const exclusive=diff(membership(prior.exclusive??[]),membership(next.exclusive??[]));
    const actions=policy=>Object.fromEntries(Object.entries({...policy,...policy.diagnostics})
      .filter(([,v])=>typeof v==='string'));
    const methods=diff(actions(prior),actions(next));
    scopes[scope]={registration,delivery,exclusive,methods,statuses:diff(membership(prior.diagnostics.statuses),membership(next.diagnostics.statuses))};
    for(const key of registration.removed)blockers.push('Saved '+scope+' managed topic removed: '+key);
    for(const key of delivery.removed)blockers.push('Saved '+scope+' diagnostic filter removed: '+key);
    if(exclusive.added.length)blockers.push('Review stricter '+scope+' topic conflicts: '+exclusive.added.join(', '));
  }
  return {scopes,kinds,capabilityAction:[oldPolicy.capabilities,newPolicy.capabilities],blockers};
}

export function compareSpecs(a,b) {
  const before=actions(a), after=actions(b);
  const operations=diff(before,after);
  const endpoints=keys=>keys.map(k=>[k,(after[k]??before[k]).method.toUpperCase(),(after[k]??before[k]).path]);
  const security = Object.keys(after).filter(k=>!same(before[k]?.op.security,after[k].op.security));
  const supportsToken = (spec, action) => (action.op.security ?? spec.security ?? []).some(option=>
    Object.keys(option).length===1 && Array.isArray(option.apiToken));
  const authReview = Object.keys(after).filter(k=>!supportsToken(b,after[k]) &&
    (!before[k] || supportsToken(a,before[k]) || !same(before[k].op.security,after[k].op.security)));
  return { operations, endpoints:endpoints([...operations.added,...operations.removed]), security,authReview,
    defaultSecurity:{ before:a.security, after:b.security },
    securitySchemes:diff(a.components.securitySchemes,b.components.securitySchemes),
    cloudsChanged:!same(a.servers,b.servers),schemas:diff(a.components.schemas,b.components.schemas),
    parameters:diff(a.components.parameters,b.components.parameters),responses:diff(a.components.responses,b.components.responses),
    webhooks:diff(a.webhooks,b.webhooks), wireTopics:compareWireTopics(a,b) };
}
function controls(op) {
  const fields={};
  function visit(row, prefix, schema = row.schema) {
    const key=prefix+row.name;
    fields[key]={ encoding:row.encoding,required:row.required,wire:row.reference?.wire,
      selector:row.reference?.inputName,csv:row.csv?.inputName,checks:row.checks };
    if (schema?.anyOf?.some(v=>v.type==='array') && row.encoding==='json') fields[key].acceptsSavedArray=true;
    if (schema?.type==='array' && row.encoding==='value') fields[key].array=true;
    for (const child of row.children ?? []) visit(child,key+'.',schema?.properties?.[child.name] ?? schema?.items?.properties?.[child.name]);
  }
  for(const p of op.parameters) visit(p,p.in+'.');
  for(const f of op.bodyEditor?.fields ?? []) visit(f,'body.');
  return fields;
}
export function compareCatalogs(a,b) {
  const changes=[], blockers=[];
  const old = new Map(a.operations.map(o=>[o.id,o]));
  for (const prior of a.operations) {
    const next = b.operations.find(o=>o.id===prior.id || o.legacyIds?.includes(prior.id));
    if (!next) { blockers.push('Missing migration for '+prior.id); continue; }
    const oldFields=controls(prior), newFields=controls(next);
    const fields=diff(oldFields,newFields);
    const unsafe = [...fields.removed,...fields.changed].filter(key=>!(next.topicRules && /^body\.rules(\.|$)/.test(key))
      && !(oldFields[key]?.array && newFields[key]?.acceptsSavedArray));
    if (unsafe.length) blockers.push('Unreviewed saved inputs for '+prior.id+' — '+unsafe.join(', '));
    if (prior.api.pagination !== next.api.pagination && !next.api.savedQuery)
      blockers.push('Review saved pagination for '+prior.id);
    const keys=['scope','resource','method','path','id'].filter(k=>prior[k]!==next[k]);
    if (keys.some(k=>k!=='id' && k!=='path') || keys.includes('path') && next.id===prior.id)
      blockers.push('Review changed target for '+prior.id);
    if (fields.removed.length || keys.length || fields.added.length || fields.changed.length || !same(prior.api,next.api))
      changes.push({ operation:prior.id,target:next.id,keys,fields,before:prior.api,after:next.api });
  }
  return { changes,blockers,previewOnly:b.operations.filter(o=>o.api.previewOnly).map(o=>o.id),
    newContracts:b.operations.filter(o=>!old.has(o.id)).map(o=>o.api) };
}

function walk(root, prefix) {
  return readdirSync(join(root,prefix),{ withFileTypes:true }).flatMap(entry=>{
    const path=join(prefix,entry.name);
    return entry.isDirectory()?walk(root,path):[path];
  });
}
function replace(path, data) {
  mkdirSync(dirname(path),{recursive:true});
  const pending=path+'.oas-'+process.pid;
  writeFileSync(pending,data,{flag:'wx'});
  try { renameSync(pending,path); } finally { rmSync(pending,{force:true}); }
}

// Publish only generated outputs and provenance. Never replace user-edited source trees.
export function publish(root,stage,paths,backup,verify) {
  const changed=paths.filter(path=>!existsSync(join(root,path)) || !readFileSync(join(root,path)).equals(readFileSync(join(stage,path))));
  const added=changed.filter(path=>!existsSync(join(root,path)));
  for(const path of changed) if(!added.includes(path)) cpSync(join(root,path),join(backup,path));
  write(join(backup,'manifest.json'),{changed,added});
  const written=[];
  try {
    for(const path of changed) {
      replace(join(root,path),readFileSync(join(stage,path)));
      written.push(path);
    }
    verify();
  } catch(error) {
    for (const path of written.reverse()) {
      if(added.includes(path)) rmSync(join(root,path));
      else replace(join(root,path),readFileSync(join(backup,path)));
    }
    throw error;
  }
}

function evidence(root) {
  const read = name=>json(join(root,'generated',name+'.json'));
  return { stats:read('stats'),validation:read('parameter-validation-coverage').totals,query:read('parameter-review').totals,
    payload:read('payload-validation-coverage').totals,selectors:read('object-reference-coverage').length,
    pathGaps:read('path-selector-gaps').length,objectGaps:read('object-reference-gaps').length,
    requestAware:read('mock-coverage').filter(r=>r.inputs.length).length };
}
function reportFiles(root,r) {
  const name=join(root,'artifacts','oas-'+r.from.version+'-to-'+r.to.version);
  mkdirSync(dirname(name),{recursive:true});
  write(name+'.json',r);
  const md=['# Mist OAS upgrade review','',r.from.version+' → ['+r.to.version+']('+source+'/commit/'+r.to.commit+')','',
    'SHA-256 `'+r.to.sha256+'`','', '| Area | Added | Removed | Changed |','| --- | ---: | ---: | ---: |'];
  for(const key of ['operations','schemas','parameters','responses','webhooks','securitySchemes']) {
    const d=r[key]; md.push('| '+[key,d.added.length,d.removed.length,d.changed.length].join(' | ')+' |');
  }
  md.push('','## Added and removed endpoints','',...r.endpoints.map(([key,m,path])=>
    '- '+(r.operations.added.includes(key)?'Added':'Removed')+' `'+key+'` — '+m+' `'+path+'`'));
  const w=r.wireTopics;
  const summary=delta=>['added','removed','changed'].filter(k=>delta[k]?.length).map(k=>k+' '+delta[k].join(', ')).join(' · ') || 'unchanged';
  md.push('','## Webhook compatibility','','Wire topics '+summary(w),
    ...w.renamed.map(x=>'- Wire rename on the same definition: '+x.from+' → '+x.to),
    ...w.changes.map(x=>'- '+x.topic+' · fields '+summary(x.fields)+' · nullable '+summary(x.nullable)+
      (x.topicRequired[0]!==x.topicRequired[1]?' · required topic changed':'')));
  if(r.webhookPolicies){
    for(const [scope,sets] of Object.entries(r.webhookPolicies.scopes))
      for(const [name,delta] of Object.entries(sets))md.push('- '+scope+' '+name+' · '+summary(delta));
    md.push('- Diagnostic role · '+summary(r.webhookPolicies.kinds),'- Capability read · '+r.webhookPolicies.capabilityAction.join(' → '));
  } else md.push('Policy comparison unavailable. Review generation failures before promotion.');
  md.push('','## Workflow review','',...r.blockers.map(b=>'- '+b),
    ...r.changes?.filter(c=>c.keys.length||c.fields.removed.length||c.fields.changed.length||c.before.pagination!==c.after.pagination)
      .map(c=>'- `'+c.operation+'` → `'+c.target+'`'+(c.before.pagination!==c.after.pagination?' — pagination '+c.before.pagination+' → '+c.after.pagination:'')+
        [...c.fields.removed,...c.fields.changed].map(k=>' · '+k).join('')) ?? []);
  if (r.after) {
    md.push('','## Generated coverage','','| Measure | Before | After |','| --- | ---: | ---: |');
    for (const k of ['operations','resources','properties','timeRanges','bodyEditors','savedQueryCompatibility'])
      md.push('| '+k+' | '+r.before.stats[k]+' | '+r.after.stats[k]+' |');
    for (const k of ['selectors','pathGaps','objectGaps','requestAware'])
      md.push('| '+k+' | '+r.before[k]+' | '+r.after[k]+' |');
    md.push('','Preview only — '+r.previewOnly.join(', '),
      '','Changed operation-level security declarations or new explicit policies — '+r.security.length+'.',
      ...(!same(r.defaultSecurity.before,r.defaultSecurity.after) ? ['','The default security alternatives changed. Review the JSON before updating.'] : []));
  }
  md.push('','See the adjacent JSON for detailed changes and security review. A successful dry run does not verify live API behavior.','');
  writeFileSync(name+'.md',md.join('\n'));
  console.log('Review '+name+'.md and '+name+'.json');
}

export async function main(argv) {
  const { values, positionals } = parseArgs({args:argv,allowPositionals:true,options:{
    version:{type:'string'},commit:{type:'string'},sha256:{type:'string'} }});
  const [mode]=positionals;
  if(positionals.length!==1 || !['check','diff','update'].includes(mode)) throw Error('Choose check, diff or update');
  if(mode==='update'&&!values.version) throw Error('Updating requires an explicit --version');
  const root=process.cwd();
  const from=json('oas/source.json'), current=readFileSync('oas/'+file);
  const before=verifyPin(current,from);
  const {pin,raw,spec}=await candidate(values.version,values.commit,values.sha256);
  console.log(from.version+' → '+pin.version+' at '+pin.commit+' upstream SHA-256 '+pin.upstreamSha256+' local SHA-256 '+pin.sha256);
  if(mode==='check') return;
  const report={from,to:pin,...compareSpecs(before,spec),blockers:[],before:evidence(root)};
  if(mode==='update' && existsSync('artifacts/oas-'+from.version+'-to-'+pin.version+'.json')) {
    const reviewed=json('artifacts/oas-'+from.version+'-to-'+pin.version+'.json');
    if(!same(reviewed.to,pin)) throw Error('Candidate changed since the last diff. Run oas:diff again.');
  }
  const stage=mkdtempSync(join(tmpdir(),'mist-stage-'));
  const run=(cmd,cwd)=>execFileSync(process.execPath,['scripts/generate.mjs',...cmd],{cwd,encoding:'utf8'});
  try {
    for(const path of ['scripts','lib','nodes','credentials','oas','tests','examples','package.json','tsconfig.json'])
      cpSync(path,join(stage,path),{recursive:true,filter:f=>f!=='nodes/Mist/generated'});
    symlinkSync(join(root,'node_modules'),join(stage,'node_modules'),'dir');
    writeFileSync(join(stage,'oas',file),raw);
    write(join(stage,'oas/source.json'),pin);
    try {
      console.log(run([],stage).trim());
      const catalog='nodes/Mist/generated/catalog.json';
      Object.assign(report,compareCatalogs(json(catalog),json(join(stage,catalog))),{after:evidence(stage)});
      const pair=name=>[root,stage].map(dir=>json(join(dir,'generated',name+'.json')));
      report.blockers.push(...streamChanges(...pair('websocket-coverage')));
      report.webhookPolicies=compareWebhookPolicies(...pair('webhook-coverage'),...pair('webhook-registration'));
      report.blockers.push(...report.webhookPolicies.blockers);
    } catch (e) {
      report.blockers.push('Generation failed. '+(String(e.stderr ?? e.message).match(/(?:Type)?Error: [^\n]+/)?.[0] ?? e.message));
    }
    for(const key of report.wireTopics.removed) {
      const reason='Saved webhook selection requires migration: '+key;
      if(!report.blockers.includes(reason))report.blockers.push(reason);
    }
    if(report.previewOnly) for(const key of report.authReview) if(!report.previewOnly.includes(key))
      report.blockers.push('Unsupported API token security for '+key);
    const scheme=spec.components.securitySchemes?.apiToken;
    if(scheme?.in!=='header'||scheme?.name!=='Authorization'||scheme?.type!=='apiKey')
      report.blockers.push('Review API token authentication scheme.');
    if(report.cloudsChanged) report.blockers.push('Cloud allowlist changed. Review before upgrading.');
    reportFiles(root,report);
    if(report.blockers.length) throw Error(report.blockers.join('\n'));
    if(mode==='diff') return;
    execFileSync('npm',['run','check'],{ cwd:stage,stdio:'inherit' });
    if(!current.equals(readFileSync('oas/'+file)) || !same(from,json('oas/source.json'))) throw Error('Pin changed during validation');
    const paths=['oas/'+file,'oas/source.json',...['generated','nodes/Mist/generated','docs','dist'].flatMap(dir=>walk(stage,dir))];
    mkdirSync('.local/oas-backups',{recursive:true});
    const backup=mkdtempSync(join(root,'.local/oas-backups',from.version+'-'));
    console.log('Rollback snapshot '+backup);
    publish(root,stage,paths,backup,()=>run(['--check'],root));
    console.log('Verified and published '+pin.version);
  } finally { rmSync(stage,{recursive:true,force:true}); }
}
if (resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error=>{console.error(error.message);process.exitCode=1;});
}
