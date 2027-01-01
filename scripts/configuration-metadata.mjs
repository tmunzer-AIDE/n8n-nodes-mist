import {resolveSchema,schemaType} from './oas-schema.mjs';
import {sensitivity} from './live-coverage.mjs';

function scalar(s){
  if(!s||s.writeOnly||s.oneOf||s.anyOf||s.not||s.allOf||s.if||s.deprecated||
    s.nullable||Array.isArray(s.type))return;
  if(s.type==='string'&&s.format==='uuid')return 'uuid';
  if(s.type==='boolean'&&!s.format)return 'boolean';
  if(['number','integer'].includes(s.type)&&(!s.format||['int32','int64','float','double'].includes(s.format)))return s.type;
}

const safeKey=k=>/^[a-zA-Z][a-zA-Z0-9_]*$/.test(k)&&!Object.hasOwn(Object.prototype,k);
const plain=s=>!s.writeOnly&&!s.deprecated&&!s.oneOf&&!s.anyOf&&!s.not&&!s.allOf&&!s.if&&!s.patternProperties;
const text=s=>plain(s)&&s.type==='string'&&!s.format&&!s.nullable&&!s.enum&&!s.const;
function discover(spec,input,s,key,exclusions,review){
  if(!plain(s))return;
  const nullable=s.nullable===true||[s.type].flat().includes('null');
  const types=[s.type].flat().filter(t=>t!=='null');
  if(types.length!==1)return;
  const type=types[0];
  if(type==='string'&&s.format==='uuid')return nullable?{kind:'uuid',nullable}:'uuid';
  if(type==='integer'&&Number.isSafeInteger(s.minimum)&&Number.isSafeInteger(s.maximum)&&s.minimum<=s.maximum&&
    s.exclusiveMinimum===undefined&&s.exclusiveMaximum===undefined&&!s.enum&&!s.multipleOf)
    return {kind:'integer',nullable,min:s.minimum,max:s.maximum};
  if(nullable)return;
  if(text(s)&&review==='string')return 'string';
  if(type==='array'){
    const item=resolveSchema(spec,s.items);
    if(!text(item)||s.prefixItems||s.contains||sensitivity(item,key))return;
    // Server lists and other address-bearing collections need explicit review.
    const infrastructure=/(?:^|_)(?:servers?|hosts?|addresses?|ips?)(?:_|$)/i.test(key)||
      /\b(?:servers?|hosts?|addresses|ip address|hostnames?)\b/i.test(s.description??'');
    if(infrastructure?review==='stringArray':!review)return 'stringArray';
  }
  if(type==='object'&&s.readOnly===true&&s.additionalProperties===false&&s.properties){
    const keys=Object.keys(s.properties);
    const hidden=exclusions[input.$ref?.split('/').pop()]??[];
    if(!keys.length||keys.length>32||s.required?.some(k=>!keys.includes(k)))return;
    const fields={};
    for(const k of keys){
      const child=resolveSchema(spec,s.properties[k]);
      const kind=scalar(child)??(text(child)?'string':undefined);
      if(!kind||child.readOnly!==true||!safeKey(k)||hidden.includes(k)||sensitivity(child,k))return;
      fields[k]=kind;
    }
    return {kind:'object',fields,required:s.required??[]};
  }
}

// These are observations against a different schema. They never become
// required fields or authorize a lookup of the configuration object.
export function configurationMetadata(spec,stat,config,binding,policy,exclusions,reviewed,mismatch){
  const fields=[];
  const metadata={};
  const properties=config.row.properties;
  const resolve=k=>resolveSchema(spec,properties[k]);
  for(const [key,input] of Object.entries(properties)){
    if(Object.hasOwn(stat.row.properties,key))continue;
    const field=resolve(key),kind=scalar(field);
    const sensitive=sensitivity(field,key)||exclusions[config.name]?.includes(key)||
      (input.$ref&&sensitivity(resolveSchema(spec,{$ref:input.$ref}),key));
    let decision='manual';
    const review=reviewed?.fields?.[key];
    if(mismatch)decision='incompatible envelope';
    else if(stat.row.additionalProperties!==false||stat.row.patternProperties)decision='open statistics schema';
    else if(field.writeOnly||sensitive||!safeKey(key))decision='excluded';
    else if(binding.identity===key)decision='existing identity';
    else if(kind&&field.readOnly===true)decision='read-only';
    else if(kind==='boolean')decision='writable boolean';
    else if(kind==='uuid'&&policy?.field===key)decision='scoped UUID';
    if(['read-only','writable boolean','scoped UUID'].includes(decision))metadata[key]=kind;
    if(decision==='manual'){
      const rule=discover(spec,input,field,key,exclusions,review);
      if(rule){
        metadata[key]=rule;
        decision=review?'reviewed':typeof rule==='string'?rule:rule.kind;
      }
    }
    const reason=decision==='reviewed'?reviewed.reason:decision==='manual'?'No safe automatic metadata shape':
      decision==='incompatible envelope'?'Paged results and current object have different scopes':undefined;
    fields.push({key,type:schemaType(field)??'unknown',format:field.format,decision,reason,contract:metadata[key]});
  }
  if(reviewed){
    const rules=Object.entries(reviewed.fields??{});
    if(!reviewed.reason||reviewed.configuration!==config.name||!rules.length||
      rules.some(([key,rule])=>!['string','stringArray'].includes(rule)||metadata[key]!==rule||
        !fields.some(f=>f.key===key&&f.decision==='reviewed')))
      throw Error('Incompatible metadata policy '+stat.name);
  }
  if(Object.keys(metadata).length)binding.metadata=metadata;
  if(policy){
    const {configuration,field,owner,flag,reason}=policy;
    if(!reason||configuration!==config.name||metadata[field]!=='uuid'||metadata[owner]!=='uuid'||
      metadata[flag]!=='boolean'||resolve(owner).readOnly!==true||resolve(flag).readOnly!==true||
      resolve(field).readOnly||new Set([field,owner,flag]).size!==3)
      throw Error('Incompatible scoped UUID policy '+stat.name);
  }
  return fields;
}

export function scopeRule(op,policy){
  const {field,owner,flag}=policy;
  const parts=op.path.split('/');
  const segment=parts.indexOf('{'+owner+'}');
  const params=op.parameters.filter(p=>p.in==='path'&&p.name===owner&&p.required&&p.schema.format==='uuid');
  if(segment<1||parts.lastIndexOf('{'+owner+'}')!==segment||params.length!==1)
    throw Error('Unverified owner for scoped UUID policy '+op.id);
  return {field,owner,flag,segment,path:op.path};
}

export function metadataReport(report){
  const pairs=report.statistics.filter(r=>r.status==='compared');
  const fields=pairs.flatMap(r=>r.configurationOnly);
  const counts=new Map();
  for(const f of fields)counts.set(f.decision,(counts.get(f.decision)??0)+1);
  return ['# Configuration-only response properties','',
    'OAS '+report.version+' · '+pairs.length+' comparable pairs · '+fields.length+' property occurrences.',
    '', 'These properties belong to configuration schemas. The table does not imply that Mist returns them in statistics. Each operation is counted independently.','',
    ...Array.from(counts,([key,count])=>'- '+key+' — '+count),'',
    'Automatic checks include read-only scalars, writable booleans, UUIDs, bounded integers, closed read-only objects and string arrays. Reviewed and scoped UUID checks use exceptions. Incompatible envelopes stay manual.','',
    '| Statistics GET | Configuration GET | Automatic | Reviewed | Existing identity | Manual or incompatible | Excluded |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...pairs.map(r=>{
      const groups=[['read-only','writable boolean','uuid','integer','object','stringArray'],['scoped UUID','reviewed'],
        ['existing identity'],['manual','incompatible envelope'],['excluded','open statistics schema']];
      const cells=groups.map(g=>r.configurationOnly.filter(f=>g.includes(f.decision)).map(f=>f.key).join(', ')||'—');
      return '| '+[r.id,r.configuration,...cells].join(' | ')+' |';
    })].join('\n')+'\n';
}
