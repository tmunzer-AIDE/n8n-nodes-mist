import { synthesize } from './websocket-synthesis.mjs';
import { readFileSync } from 'node:fs';

export function compileStreams(spec, samples=read('samples'), rules=read('overrides')) {
  const paths=spec.paths;
  const resolve=obj=>obj?.$ref?obj.$ref.slice(2).split('/').reduce((v,k)=>v?.[k],spec):obj;
  function properties(schema,depth=0){
    const row=resolve(schema);
    if(!row || depth>10)return {};
    const branches=[...row.allOf??[],...row.oneOf??[],...row.anyOf??[]];
    return Object.assign({},row.properties,...branches.map(b=>properties(b,depth+1)));
  }
  const used=new Set(), excluded=[], streams=[];
  const owners={};
  for(const [key,path] of Object.entries({org_id:'/orgs/{org_id}',site_id:'/sites/{site_id}',map_id:'/sites/{site_id}/maps/{map_id}'})){
    const param=spec.components.parameters[key], get=paths['/api/v1'+path]?.get;
    if(!get?.operationId || param?.schema?.format!=='uuid'||!param.required||param.in!=='path') throw Error('Invalid stream parent '+key);
    owners[key]=get.operationId;
  }
  for(const s of samples){
    const {channel,id,fields,sampleEvent}=s;
    const eventType=Object.hasOwn(rules.events,sampleEvent)?sampleEvent:undefined;
    if(!/^[a-z0-9-]+$/.test(id)||!s.source.endsWith('/'+id)||
       samples.filter(x=>x.channel===channel||x.id===id).length!==1) throw Error('Invalid stream evidence '+id);
    const tail=channel.split('/').at(-1);
    if(Object.hasOwn(rules.exclude,tail)){
      used.add(tail);excluded.push({id,channel,reason:rules.exclude[tail]});continue;
    }
    if(!fields.length||!s.variants?.length)throw Error("Missing stream examples "+id);
    const match=channel.match(/^\/(sites\/\{site_id\}|orgs\/\{org_id\})(\/stats\/maps\/\{map_id\})?(?:\/[a-z_]+)+$/);
    if(!match || (match[2] && channel.startsWith('/orgs')))throw Error('Invalid channel '+id);
    const scope=match[2]?'map':channel.startsWith('/sites')?'site':'org';
    const get=paths['/api/v1'+channel]?.get;
    const schema=resolve(get?.responses?.[200])?.content?.['application/json']?.schema?.$ref?.split('/').pop();
    let policy='automatic';
    if(eventType && rules.events[eventType]?.includes(schema) && fields.includes('event_type') && fields.includes('detail')){
      used.add(eventType);policy='event';
    } else if(!get && rules.standalone[channel]?.every(k=>fields.includes(k))){
      used.add(channel);policy='standalone';
    } else if(eventType || !channel.includes('/stats/') || !schema?.startsWith('stats_') || !spec.components.schemas[schema]) {
      throw Error('Review WebSocket evidence '+id);
    }
    const evidence={};
    if(policy==='automatic'){
      const response=spec.components.schemas[schema];
      if(response.type!=='array' || !response.items)throw Error('Missing stream statistics collection '+id);
      const props=properties(response.items);
      for(const field of [...fields,...s.detailFields]){
        const property=resolve(props[field]);
        if(property && !property.writeOnly)evidence[fields.includes(field)?field:"detail."+field]=property.type??'variant';
      }
      if(!Object.keys(evidence).length)throw Error('No common statistics fields '+id);
    }
    const root=policy==='automatic'?spec.components.schemas[schema]?.items:undefined;
    function field(path){
      let row=root;
      const parts=path.replaceAll('[]','.[]').split('.');
      if(parts[0]==='detail'&&!properties(root).detail)parts.shift();
      for(const key of parts){
        const parent=resolve(row);
        if(!parent||parent.writeOnly)return;
        row=key==='[]'?parent.items:properties(parent)[key]??parent.additionalProperties;
      }
      return resolve(row);
    }
    const metadata={};
    const keys=new Set(s.variants.flatMap(v=>Object.keys(v.shape)));
    for(const key of keys){
      const prop=field(key);
      if(!prop||prop.writeOnly||!prop.type)continue;
      evidence[key]=prop.type;
      metadata[key]={type:prop.type,format:prop.format,description:prop.description?.slice(0,200)};
    }
    const row=resolve(root);
    const deviceTypes=[],deviceFields={};
    if(row?.discriminator?.propertyName==='type'&&row.oneOf){
      for(const [type,ref] of Object.entries(row.discriminator.mapping)){
        const fields=properties({$ref:ref});
        if(!row.oneOf.some(item=>item.$ref===ref)||!resolve(fields.type)?.enum?.includes(type))
          throw Error('Review statistics discriminator '+id);
        deviceTypes.push(type);
        deviceFields[type]=Object.keys(fields).filter(key=>s.fields.includes(key));
      }
    }
    const identity=['device_id','mac','id'].find(k=>fields.includes(k));
    const timePaths=['timestamp','detail.timestamp','last_seen','detail.last_seen'].filter(k=>keys.has(k));
    if(eventType&&s.variants.some(v=>v.event!==eventType))throw Error('Review mixed stream discriminators '+id);
    const examples=s.variants.map(v=>synthesize(v,field));
    if(examples.some(e=>!Object.keys(e).length))throw Error('No safe sample '+id);
    streams.push({...s,deviceTypes,deviceFields,scope,policy,operation:get?.operationId,schema,eventType,evidence,metadata,identity,timePaths,sample:examples[0],examples});
  }
  for(const key of [...Object.keys(rules.exclude),...Object.keys(rules.standalone),...Object.keys(rules.events)])
    if(!used.has(key))throw Error('Unused stream rule '+key);
  const report={version:spec.info.version,owners,streams,excluded};
  const markdown=['# Continuous WebSocket coverage','', 'OAS '+report.version+' and pinned vendor samples. '+streams.length+' enabled, '+excluded.length+' excluded. Schema matches are REST evidence only.','',
    '| Sample | Scope | Channel | Discovery | REST evidence | Examples | OAS field matches |','|---|---|---|---|---|---|---|',
    ...streams.map(s=>'| ['+s.name+']('+s.source+') | '+s.scope+' | `'+s.channel+'` | '+s.policy+' | '+(s.operation??'None')+' | '+s.variants.length+' | '+Object.keys(s.metadata).length+' |'),
    '',...excluded.map(s=>'- '+s.id+' — '+s.reason),''].join('\n');
  return {report,markdown};
}
function read(key){return JSON.parse(readFileSync('oas/websocket-'+key+'.json','utf8'))}

export function streamChanges(before,after){
  const blockers=[];
  for(const old of before.streams){
    const next=after.streams.find(x=>x.id===old.id);
    const missingVariant=old.variants?.some(v=>!next?.variants.some(n=>n.event===v.event &&
      Object.entries(v.shape).every(([k,types])=>JSON.stringify(n.shape[k])===JSON.stringify(types))));
    const removedType=old.policy==='automatic'&&old.deviceTypes?.some(t=>!next?.deviceTypes.includes(t));
    const formatChange=old.policy==='automatic'&&Object.entries(old.metadata??{}).some(([k,p])=>p.format!==next?.metadata[k]?.format);
    if(!next || removedType || formatChange || missingVariant || old.fields.some(k=>!next.fields.includes(k)) || old.policy==='automatic'&&Object.keys(old.evidence).some(k=>JSON.stringify(old.evidence[k])!==JSON.stringify(next.evidence[k])) || ['channel','scope','eventType','identity','policy','schema'].some(k=>old[k]!==next[k]))
      blockers.push('Saved stream requires review: '+old.id);
  }
  return blockers;
}
