import {compareStatistics} from './statistics-comparison.mjs';
import {resolveSchema,shape,schemaType} from './oas-schema.mjs';

// Intern references before descending so recursive definitions stay finite.
export function compileResponses(spec,catalog,policies={},topics=[],exclusions={},metadataPolicies={},counterFamilies={}){
  const statistics=compareStatistics(spec,catalog,policies,exclusions,metadataPolicies,counterFamilies);
  const nodes=[],refs=new Map(),operations={},used=new Set(),rows=[];
  const readable=s=>!s.writeOnly;
  function compile(input){
    const ref=input?.$ref;
    const reusable=ref&&Object.keys(input).every(k=>['$ref','description','summary'].includes(k));
    if(reusable&&refs.has(ref))return refs.get(ref);
    const schema=shape(spec,input);
    const name=ref?.split('/').pop();
    const policy=name&&policies[name];
    const types=[schema.type??schemaType(schema)].flat().filter(t=>t!=='null');
    const type=types[0];
    if(!readable(schema)||schema.oneOf||schema.anyOf||schema.not||types.length!==1||
      !['integer','number','string','boolean','object','array'].includes(type))return -1;
    const node={type};
    if(schema.nullable===true||[schema.type].flat().includes('null'))node.nullable=true;
    const index=nodes.push(node)-1;
    if(reusable)refs.set(ref,index);
    if(type==='array')node.item=compile(schema.items);
    if(type==='object'){
      node.fields=[];
      if(schema.additionalProperties===false&&!schema.allOf&&!schema.patternProperties&&!schema.if){
        node.closed=true;
        const hidden=Object.entries(schema.properties??{}).filter(([,v])=>!readable(resolveSchema(spec,v))).map(([k])=>k);
        if(hidden.length)node.hidden=hidden;
      }
      for(const [key,child] of Object.entries(schema.properties??{})){
        if(!readable(resolveSchema(spec,child)))continue;
        const id=compile(child);
        const required=schema.required.includes(key);
        const conditional=policy&&Object.hasOwn(policy.conditional,key);
        if(conditional&&(!required||nodes[id]?.type!==policy.conditional[key]))throw Error('Incompatible response exception '+name+'.'+key);
        node.fields.push([key,id,conditional?2:required?1:0]);
      }
    }
    if(policy){
      const keys=Object.keys(policy.conditional);
      if(!policy.reason||!keys.length||node.fields?.filter(f=>f[2]===2).length!==keys.length)
        throw Error('Invalid response exception '+name);
      used.add(name);
    }
    return index;
  }
  for(const op of catalog.operations){
    const statuses={},coverage=[];
    const binding=statistics.bindings[op.id];
    const action=spec.paths[op.path][op.method.toLowerCase()];
    for(const [status,raw] of Object.entries(action.responses??{})){
      if(!/^2\d\d$/.test(status))continue;
      const media=Object.entries(resolveSchema(spec,raw).content??{});
      const json=media.filter(([k])=>/^application\/(?:[\w.+-]+\+)?json$/i.test(k)).map(([,v])=>v.schema);
      const reason=op.api.previewOnly?'preview only':op.api.response==='binary'?'binary':
        !json.length?(media.length?'non-JSON':'status only'):
        json.some(s=>JSON.stringify(s)!==JSON.stringify(json[0]))?'ambiguous media':null;
      const root=reason?-1:compile(json[0]);
      const seen=new Set();
      let required=0,conditional=0,skipped=0;
      function visit(id){
        if(id===-1){skipped++;return;}
        if(seen.has(id))return;
        seen.add(id);
        const n=nodes[id];
        if(n.type==='array')visit(n.item);
        for(const [,child,flag] of n.fields??[]){
          if(flag)required++;
          if(flag===2)conditional++;
          visit(child);
        }
      }
      if(root>=0){statuses[status]=root;visit(root);}
      if(status==='200'&&binding){
        const row=nodes[binding.collection?nodes[root]?.item:root];
        if(binding.configuration&&!row?.fields?.some(([key])=>key===binding.scope.field))throw Error('Incompatible configuration response '+op.id);
        if((!binding.configuration&&!row?.closed)||binding.sparse?.fields.some(k=>!row.fields.some(([key,,flag])=>key===k&&flag===1)))
          throw Error('Incompatible statistics binding '+op.id);
        conditional+=binding.sparse?.fields.length??0;
      }
      coverage.push({status,kind:reason??nodes[root]?.type??'ambiguous or opaque',required,conditional,skipped});
    }
    if(Object.keys(statuses).length)operations[op.id]=statuses;
    rows.push({id:op.id,method:op.method,path:op.requestPath??op.path,coverage});
  }
  for(const name of Object.keys(policies))if(!used.has(name))throw Error('Unused response exception '+name);
  const report={version:spec.info.version,checked:Object.keys(operations).length,operations:rows};
  const markdown=['# Success response advisories','',
    'OAS '+report.version+' · '+rows.length+' operations reviewed · '+report.checked+' with at least one typed JSON response.',
    '', 'Counts cover distinct schema fields reachable per status. Alternative schemas and opaque branches are skipped. Free-form keys, formats, enums and semantic constraints are outside this check. Conditional fields retain their documented required status.','',
    '| Operation | Status and root | Required | Conditional | Skipped branches |','| --- | --- | ---: | ---: | ---: |',
    ...rows.flatMap(r=>r.coverage.length?r.coverage.map(c=>'| '+r.id+' | '+c.status+' '+c.kind+' | '+c.required+' | '+c.conditional+' | '+c.skipped+' |'):['| '+r.id+' | No explicit success | — | — | — |'])].join('\n')+'\n';
  return {statistics,contracts:{operations,nodes,statistics:statistics.bindings,topics:topics.map(t=>({key:t.topic,diagnostic:t.diagnostic}))},report,markdown};
}
