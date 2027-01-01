import { validPayloadFormat } from './payload-formats';
import generated from '../nodes/Mist/generated/responses.json';
import registration from '../generated/webhook-registration.json';
import type { ApiResult } from './api';

type Row = Record<string,unknown>;
type Rule = {type:string;closed?:boolean;hidden?:string[];nullable?:boolean;fields?:[string,number,number][];item?:number};
type Sparse = {equals:Record<string,string|number>;emptyArrays:string[];absent:string[];fields:string[]};
type Scope = {field:string;owner:string;flag:string;segment:number;path:string};
type Metadata = string | {kind:string;nullable?:boolean;min?:number;max?:number;fields?:Record<string,string>;required?:string[]};
type Comparison = {collection:boolean;counters?:string[];identity?:string;sparse?:Sparse;metadata?:Record<string,Metadata>;scope?:Scope;configuration?:boolean};
const uuid=(value:unknown):value is string=>typeof value==='string'&&validPayloadFormat(value,'uuid');
function scopedOwner(scope?:Scope,url?:string){
  if(!scope||!url||!URL.canParse(url))return;
  const parts=new URL(url).pathname.split('/');
  const expected=scope.path.split('/');
  if(parts.length!==expected.length||!expected.every((p,i)=>p===parts[i]||(/^\{\w+\}$/.test(p)&&uuid(parts[i]))))return;
  return parts[scope.segment];
}
function matchesMetadata(kind:string,value:unknown){
  switch(kind){
    case 'string':return typeof value==='string';
    case 'uuid':return uuid(value);
    case 'boolean':return typeof value==='boolean';
    case 'integer':return Number.isSafeInteger(value);
    case 'number':return Number.isFinite(value);
    default:return false;
  }
}
const comparisons:Record<string,Comparison>=generated.statistics;
const declared=new WeakMap<Rule,Set<string>>();
function declaredFields(rule:Rule){
  let fields=declared.get(rule);
  if(!fields){
    fields=new Set([...(rule.hidden??[]),...(rule.fields??[]).map(([name])=>name)]);
    declared.set(rule,fields);
  }
  return fields;
}
function sparseMatch(value:Row,policy:Sparse){
  return Object.entries(policy.equals).every(([key,v])=>Object.hasOwn(value,key)&&value[key]===v)&&
    policy.emptyArrays.every(key=>Array.isArray(value[key])&&value[key].length===0)&&
    policy.absent.every(key=>!Object.hasOwn(value,key))&&
    policy.fields.every(key=>!Object.hasOwn(value,key));
}
const {nodes,operations}=generated as unknown as {nodes:Rule[];operations:Record<string,Record<string,number>>};
const object=(v:unknown):v is Row=>v!==null&&typeof v==='object'&&!Array.isArray(v);

export function eligible(rows:Row[],key:string,scope:string) {
  const matches=rows.filter(row=>row.key===key);
  return matches.length===1 && (matches[0].internal===undefined || matches[0].internal===false) &&
    (scope==='site' || matches[0].for_org===true);
}

// Public capability names only. A matching name is never enough to register a webhook.
export function reconcileTopics(rows:Row[],complete:boolean){
  const known=new Map(generated.topics.map(t=>[t.key,t]));
  const keys=new Map<string,Row[]>();
  let invalid=0,internal=0;
  for(const row of rows){
    if(!object(row)||typeof row.key!=='string'||!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(row.key)){invalid++;continue;}
    const entries=keys.get(row.key)??[];
    entries.push(row);
    keys.set(row.key,entries);
    if(row.internal===true)internal++;
  }
  const topics=[];
  for(const key of [...new Set([...known.keys(),...keys.keys()])].sort()){
    const schema=known.get(key);
    const matches=keys.get(key)??[];
    const row=matches[0];
    const valid=matches.length===1&&['internal','for_org','has_delivery_results'].every(k=>row[k]===undefined||typeof row[k]==='boolean');
    if(!schema&&(!valid||row.internal===true)){if(!valid)invalid++;continue;}
    const state=!matches.length?(complete?'schemaOnly':'unobserved'):!valid?'ambiguous':
      row.internal===true?'internal':schema?'matched':'cloudOnly';
    const candidate=complete&&state==='matched'&&!schema?.diagnostic;
    topics.push({key,state,diagnostic:!!schema?.diagnostic,
      managedSite:candidate&&registration.site.topics.includes(key)&&eligible(matches,key,'site'),
      managedOrg:candidate&&registration.org.topics.includes(key)&&eligible(matches,key,'org'),
      history:valid&&row.internal!==true&&row.has_delivery_results===true&&
        (registration.site.diagnostics.topics.includes(key)||registration.org.diagnostics.topics.includes(key))});
  }
  return {complete,internal,invalid,topics};
}

// Check the wire body before flattening, including response envelopes. Paths
// contain schema names only. Bound work across the whole request, not per page.
export function responseEvidence(id:string,result:ApiResult,requestUrl?:string){
  const owner=scopedOwner(comparisons[id]?.scope,requestUrl);
  const statuses=operations[id];
  const warnings=new Map<string,{path:string;code:string;expected:string;count:number}>();
  let budget=50000,truncated=false;
  function warn(path:string,code:string,expected:string){
    const key=code+' '+path+' '+expected;
    const existing=warnings.get(key);
    if(existing)existing.count++;
    else if(warnings.size<40)warnings.set(key,{path,code,expected,count:1});
    else truncated=true;
  }
  function inspectMetadata(path:string,contract:Metadata,v:unknown,allowNull:boolean){
    const rule:Exclude<Metadata,string>=typeof contract==='string'?{kind:contract}:contract;
    const nullable=rule.nullable||(allowNull&&v===null);
    const expected=(rule.kind==='stringArray'?'string[]':rule.min!==undefined?
      'integer '+rule.min+'..'+rule.max:rule.kind)+(nullable?' or null':'');
    let code='configurationMetadata';
    if(v!==null||!nullable){
      if(rule.kind==='stringArray'&&Array.isArray(v)){
        for(const entry of v){
          if(--budget<0){truncated=true;return;}
          if(typeof entry!=='string'){code='unexpectedType';break;}
        }
      }else if(rule.kind==='object'&&rule.fields&&object(v)){
        if(rule.required?.some(k=>!Object.hasOwn(v,k)))code='unexpectedShape';
        for(const k in v){
          if(--budget<0){truncated=true;return;}
          if(!Object.hasOwn(v,k))continue;
          if(!Object.hasOwn(rule.fields,k)){code='unexpectedShape';break;}
          if(!matchesMetadata(rule.fields[k],v[k])){code='unexpectedType';break;}
        }
      }else if(!matchesMetadata(rule.kind,v)){
        code=rule.kind==='uuid'&&typeof v==='string'?'unexpectedFormat':'unexpectedType';
      }else if(typeof v==='number'&&rule.min!==undefined&&rule.max!==undefined&&(v<rule.min||v>rule.max)){
        code='outOfRange';
      }
    }
    warn(path,code,expected);
  }
  function visit(index:number,value:unknown,path:string,depth:number,pair?:Comparison){
    if(--budget<0||depth>16){truncated=true;return;}
    const rule=nodes[index];
    if(!rule||(value===null&&rule.nullable))return;
    if(rule.type==='object'&&object(value)){
      const scope=pair?.scope;
      const allowNull=scope&&uuid(owner)&&Object.hasOwn(value,scope.owner)&&value[scope.owner]===owner&&
        Object.hasOwn(value,scope.flag)&&value[scope.flag]===true;
      const sparse=pair?.sparse&&result.complete&&result.pages.length===1&&sparseMatch(value,pair.sparse)
        ?pair.sparse.fields:undefined;
      for(const [name,child,flag] of rule.fields??[]){
        if(--budget<0){truncated=true;break;}
        const field=path+'.'+name;
        if(!Object.hasOwn(value,name)){
          if(flag)warn(field,flag===2||sparse?.includes(name)?'conditionallyAbsent':'missingRequired',nodes[child]?.type??'present');
        }else if(pair?.configuration&&scope?.field===name){
          const v=value[name];
          if(!(allowNull&&v===null)&&!uuid(v))warn(field,typeof v==='string'?'unexpectedFormat':'unexpectedType','uuid');
        }else if(child>=0)visit(child,value[name],field,depth+1);
      }
      if(rule.closed){
        const known=declaredFields(rule);
        for(const key in value){
          if(--budget<0){truncated=true;break;}
          if(!Object.hasOwn(value,key)||known.has(key))continue;
          if(pair?.counters?.includes(key)){
            warn(path+'.'+key,Number.isSafeInteger(value[key])?'observedCounter':'unexpectedType','integer');
            continue;
          }
          if(pair?.metadata&&Object.hasOwn(pair.metadata,key)){
            inspectMetadata(path+'.'+key,pair.metadata[key],value[key],key===scope?.field&&!!allowNull);
            continue;
          }
          // Never report an unrecognized wire key.
          const at=pair&&key===pair.identity?path+'.'+pair.identity:path;
          warn(at,'undocumentedProperty','declared property');
        }
      }
    }else if(rule.type==='array'&&Array.isArray(value)){
      if(rule.item!==undefined&&rule.item>=0)for(const item of value){
        visit(rule.item,item,path+'[]',depth+1,pair?.collection&&value.length===1?pair:pair&&{...pair,sparse:undefined});
        if(budget<0)break;
      }
    }else if(value===null||(rule.type==='integer'?!Number.isInteger(value):
      rule.type==='object'||typeof value!==rule.type))warn(path,'unexpectedType',rule.type);
  }
  for(const page of result.pages){
    const root=statuses?.[page.statusCode];
    if(root!==undefined)visit(root,page.body,'$',0,page.statusCode===200?comparisons[id]:undefined);
  }
  return {
    ...(warnings.size||truncated?{responseAdvisories:{warnings:[...warnings.values()],truncated}}:{}),
    ...(id===registration.capabilities?{topicCapabilities:reconcileTopics(result.records,result.complete)}:{}),
  };
}
