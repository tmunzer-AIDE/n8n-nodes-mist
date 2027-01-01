import {compileCounters} from './counter-families.mjs';
import {configurationMetadata,metadataReport,scopeRule} from './configuration-metadata.mjs';
import {resolveSchema,shape,schemaType} from './oas-schema.mjs';

const plain=s=>!s.writeOnly&&!s.anyOf&&!s.oneOf&&!s.not&&!s.if&&!s.allOf;
const type=s=>plain(s)&&[s.type??schemaType(s)].flat().filter(t=>t!=='null').length===1?schemaType(s):undefined;
const safe=o=>o?.method==='GET'&&!o.deprecated&&!o.requestPath&&!o.api.confirm&&!o.api.previewOnly;

function response(spec,op){
  const res=resolveSchema(spec,spec.paths[op.path].get.responses[200]);
  const schemas=Object.entries(res.content??{}).filter(([k])=>/^application\/(?:[\w.+-]+\+)?json$/i.test(k)).map(([,v])=>v.schema);
  if(!schemas.length||schemas.some(s=>JSON.stringify(s)!==JSON.stringify(schemas[0])))return;
  const root=resolveSchema(spec,schemas[0]);
  const collection=type(root)==='array';
  const ref=collection?root.items:schemas[0];
  const row=shape(spec,ref);
  if(!plain(root)||type(row)!=='object'||!row.properties)return;
  return {collection,row,name:ref?.$ref?.split('/').pop()};
}

function compatible(spec,a,b){
  const t=type(a);
  if(!t||t!==type(b)||t==='object')return false;
  if(t==='array')return compatible(spec,resolveSchema(spec,a.items),resolveSchema(spec,b.items));
  return !a.format||!b.format||a.format===b.format;
}

// Only field/shape evidence is inferred. A weaker configuration requirement
// does not, by itself, relax the response contract.
export function compareStatistics(spec,catalog,policies={},exclusions={},metadataPolicies={},counterFamilies={}){
  const routes=new Map(),rows=[],bindings={},used=new Set(),scoped=new Set(),reviewed=new Set();
  for(const op of catalog.operations.filter(o=>o.method==='GET')){
    if(routes.has(op.path))throw Error('Ambiguous statistics route '+op.path);
    routes.set(op.path,op);
  }
  for(const [path,op] of routes){
    if(!/\/stats(?:\/|$)/.test(path))continue;
    const peer=routes.get(path.replace(/\/stats(?=\/|$)/,''));
    const record={id:op.id,path,configuration:peer?.id,fields:[]};
    rows.push(record);
    if(!peer){record.status='no corresponding GET';continue;}
    if(!safe(op)||!safe(peer)){record.status='guarded or redirected';continue;}
    const stat=response(spec,op),config=response(spec,peer);
    if(!stat||!config||stat.collection!==config.collection){record.status='ambiguous or incompatible shape';continue;}
    record.status='compared';
    record.statisticsSchema=stat.name;
    record.configurationSchema=config.name;
    const field=(s,k)=>resolveSchema(spec,s.row.properties[k]);
    const rule=policies[stat.name]?.sparseRow;
    const candidates=[];
    for(const key of stat.row.required){
      const a=field(stat,key),b=field(config,key);
      if(a.writeOnly)continue;
      let comparison=!Object.hasOwn(config.row.properties,key)?'statistics only':
        !compatible(spec,a,b)?'incompatible or opaque':config.row.required.includes(key)?'also required':'configuration optional';
      const item=resolveSchema(spec,a.items),other=resolveSchema(spec,b.items);
      const source=config.row.properties[key]?.$ref;
      const description=source?resolveSchema(spec,{$ref:source}).description:b.description;
      const uuidArray=comparison==='configuration optional'&&type(a)==='array'&&type(item)==='string'&&
        item.format==='uuid'&&(other.format==='uuid'||/\buuid(s)?\b/i.test(description??''));
      if(uuidArray)candidates.push(key);
      record.fields.push({key,comparison,uuidArray});
    }
    const binding={};
    const envelope=row=>['page','limit','total'].every(k=>type(field(row,k))==='integer')&&
      type(field(row,'results'))==='array';
    const mismatch=envelope(stat)!==envelope(config);
    if(mismatch)record.metadataExclusion='incompatible envelope';
    const id=field(config,'id');
    if(!mismatch&&stat.row.additionalProperties===false&&!stat.row.properties.id&&type(id)==='string'&&id.format==='uuid'&&id.readOnly===true){
      binding.identity='id';
      record.undocumentedIdentity='id';
    }
    const nullable=policies[stat.name]?.scopedNullableUuid;
    const reviewedPolicy=metadataPolicies[stat.name];
    record.configurationOnly=configurationMetadata(spec,stat,config,binding,nullable,exclusions,reviewedPolicy,mismatch);
    if(reviewedPolicy)reviewed.add(stat.name);
    if(nullable){
      if(scoped.has(stat.name))throw Error('Ambiguous scoped UUID policy '+stat.name);
      scoped.add(stat.name);
      binding.scope=scopeRule(op,nullable);
      // Configuration responses on the same scoped resource share the
      // exception only when they use exactly the same configuration schema.
      for(const source of routes.values()){
        if(!safe(source)||!(source.path===peer.path||source.path.startsWith(peer.path+'/')))continue;
        const contract=response(spec,source);
        if(contract?.name!==config.name)continue;
        if(bindings[source.id])throw Error('Ambiguous configuration policy '+source.id);
        bindings[source.id]={collection:contract.collection,configuration:true,scope:scopeRule(source,nullable)};
      }
    }
    if(rule){
      const fail=()=>{throw Error('Incompatible sparse statistics policy '+stat.name);};
      if(used.has(stat.name)||!stat.collection||!binding.identity||!rule.reason||!rule.optionalUuidArrays||
        !Object.keys(rule.equals).length||!rule.emptyArrays.length||!rule.absent.length)fail();
      const predicates=[...Object.keys(rule.equals),...rule.emptyArrays,...rule.absent];
      if(new Set(predicates).size!==predicates.length||!predicates.every(k=>stat.row.required.includes(k)))fail();
      for(const [key,value] of Object.entries(rule.equals)){
        const a=field(stat,key),b=field(config,key);
        if(!compatible(spec,a,b)||!(type(a)==='integer'?Number.isSafeInteger(value):type(a)===typeof value)||
          [a,b].some(s=>s.enum&&!s.enum.includes(value)||value<s.minimum||value>s.maximum))fail();
      }
      for(const key of rule.emptyArrays){
        const a=field(stat,key),b=field(config,key);
        if(type(a)!=='array'||!compatible(spec,a,b)||a.minItems>0||b.minItems>0)fail();
      }
      if(!rule.absent.every(k=>Object.hasOwn(policies[stat.name].conditional,k)))fail();
      const explicit=Object.keys(rule.statisticsOnly);
      if(!explicit.length||explicit.some(k=>!stat.row.required.includes(k)||Object.hasOwn(config.row.properties,k)||
        type(field(stat,k))!==rule.statisticsOnly[k]))fail();
      const optional=candidates.filter(k=>!predicates.includes(k));
      if(optional.length!==rule.optionalUuidArrays||explicit.some(k=>predicates.includes(k)))fail();
      const {equals,emptyArrays,absent}=rule;
      binding.sparse={equals,emptyArrays,absent,fields:[...optional,...explicit]};
      record.inferred=optional;
      record.explicit=explicit;
      used.add(stat.name);
    }
    if(Object.keys(binding).length)bindings[op.id]={...binding,collection:stat.collection};
  }
  for(const [name,policy] of Object.entries(policies))if(policy.sparseRow&&!used.has(name))throw Error('Unused sparse statistics policy '+name);
  for(const [name,policy] of Object.entries(policies))if(policy.scopedNullableUuid&&!scoped.has(name))throw Error('Unused scoped UUID policy '+name);
  for(const name of Object.keys(metadataPolicies))if(!reviewed.has(name))throw Error('Unused metadata policy '+name);
  const counters=compileCounters(spec,rows,routes,bindings,counterFamilies,exclusions,
    op=>safe(op)?response(spec,op):undefined);
  const report={version:spec.info?.version,operations:catalog.operations.length,statistics:rows};
  const markdown=['# Configuration and statistics comparison','',
    'OAS '+report.version+' · '+report.operations+' operations scanned · '+rows.length+' statistics GETs · '+rows.filter(r=>r.status==='compared').length+' comparable pairs.',
    '', 'Exact scoped 200 JSON GET pairs only. Optional configuration properties are review candidates. Only the two policy columns affect missing-field classification. UUID arrays used as predicates remain required.','',
    '| Statistics GET | Configuration GET | Result | Configuration optional | Inferred exceptions | Explicit exceptions |',
    '| --- | --- | --- | --- | --- | --- |',
    ...rows.map(r=>'| '+[r.id,r.configuration??'—',r.status,r.fields.filter(f=>f.comparison==='configuration optional').map(f=>f.key).join(', ')||'—',r.inferred?.join(', ')||'—',r.explicit?.join(', ')||'—'].join(' | ')+' |')].join('\n')+'\n';
  return {report,bindings,counters,markdown,metadataMarkdown:metadataReport(report)};
}
