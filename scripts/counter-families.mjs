import {resolveSchema} from './oas-schema.mjs';
import {sensitivity} from './live-coverage.mjs';

const names=family=>['num_'+family,'num_'+family+'_connected'];
const plain=s=>!s.writeOnly&&!s.deprecated&&!s.nullable&&!s.oneOf&&!s.anyOf&&!s.allOf&&!s.if&&!s.not;
const familyName=/^[a-z][a-z0-9_]{0,47}$/;

// A device enum establishes vocabulary only. It never authorizes extra keys.
export function compileCounters(spec,rows,routes,bindings,policies,exclusions,read){
  const enums=Object.entries(spec.components?.schemas??{}).filter(([name,s])=>
    /(?:^|_)devices?(?:_\w+)*_type$/.test(name)&&plain(s)&&s.type==='string'&&Array.isArray(s.enum));
  const operations=[],used=new Set();
  for(const {id,path} of rows){
    const contract=read(routes.get(path));
    if(!contract?.name)continue;
    const {row,name,collection}=contract;
    if(row.additionalProperties!==false||row.patternProperties||!plain(row))continue;
    const properties=row.properties;
    const allowed=k=>!exclusions[name]?.includes(k)&&!sensitivity(resolveSchema(spec,properties[k]),k);
    const integer=k=>{
      const s=resolveSchema(spec,properties[k]);
      return plain(s)&&s.type==='integer'&&allowed(k);
    };
    const pairs=Object.keys(properties).flatMap(k=>{
      const family=/^num_(.+)_connected$/.exec(k)?.[1];
      return family&&familyName.test(family)&&names(family).every(integer)?[family]:[];
    });
    const policy=policies[name];
    if(!pairs.length&&!policy)continue;
    const evidence={id,schema:name,collection,pairs,reviewed:[]};
    operations.push(evidence);
    if(!policy)continue;
    const {family,reason}=policy;
    const keys=names(family);
    const sources=enums.filter(([,s])=>s.enum.includes(family)&&
      new Set(s.enum.filter(x=>x!==family)).size>=2&&s.enum.every(x=>x===family||
        (pairs.includes(x)&&names(x).every(k=>row.required.includes(k)))));
    const binding=bindings[id]??={collection};
    if(typeof family!=='string'||!familyName.test(family)||typeof reason!=='string'||!reason.trim()||!sources.length||
      binding.collection!==collection||binding.configuration||
      keys.some(k=>!allowed(k)||Object.hasOwn(properties,k)||row.required.includes(k)||
        Object.hasOwn(binding.metadata??{},k)||binding.identity===k))
      throw Error('Incompatible counter family '+name);
    binding.counters=keys;
    evidence.reviewed=keys;
    evidence.family=family;
    evidence.enumSources=sources.map(([key])=>key);
    evidence.reason=reason;
    used.add(name);
  }
  for(const key of Object.keys(policies))if(!used.has(key))throw Error('Unused counter family '+key);
  const report={version:spec.info?.version,scanned:rows.length,operations};
  const markdown=['# Statistics counter families','',
    'OAS '+report.version+' · '+rows.length+' statistics GETs scanned · '+operations.reduce((n,r)=>n+r.reviewed.length,0)+' reviewed field occurrences.',
    '', 'Each documented pair has integer properties num_FAMILY and num_FAMILY_connected. Reviewed counters are independent and optional. Enum membership alone never enables a check.','',
    '| GET | Row schema | Documented pairs | Reviewed fields | Device enums |',
    '| --- | --- | --- | --- | --- |',
    ...operations.map(r=>'| '+[r.id,r.schema,r.pairs.join(', ')||'—',r.reviewed.join(', ')||'—',r.enumSources?.join(', ')||'—'].join(' | ')+' |')].join('\n')+'\n';
  return {report,markdown};
}
