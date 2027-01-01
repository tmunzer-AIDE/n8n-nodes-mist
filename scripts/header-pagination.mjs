import {resolveSchema,schemaType} from './oas-schema.mjs';

const expected=['x-page-page','x-page-limit','x-page-total'];
const readable=s=>!s.writeOnly&&!s.nullable&&!s.oneOf&&!s.anyOf&&!s.allOf&&!s.not&&!s.if&&!s.deprecated;

// Validate the full union. A mapping or example alone cannot prove row shape.
function objectVariants(spec,items){
  const branches=items.oneOf;
  const {propertyName:key,mapping}=items.discriminator??{};
  if(!Array.isArray(branches)||branches.length<2||!key||!mapping||Object.keys(mapping).length!==branches.length||
    (items.type&&items.type!=='object')||!readable({...items,oneOf:undefined}))return;
  const tags=new Set();
  for(const branch of branches){
    if(!branch.$ref||!branch.$ref.startsWith('#/components/schemas/'))return;
    const row=resolveSchema(spec,branch);
    const field=resolveSchema(spec,row.properties?.[key]);
    if(!readable(row)||row.type!=='object'||!row.required?.includes(key)||!readable(field)||
      field.type!=='string'||!Array.isArray(field.enum)||field.enum.length!==1)return;
    const tag=field.enum[0];
    if(typeof tag!=='string'||!Object.hasOwn(mapping,tag)||mapping[tag]!==branch.$ref||tags.has(tag))return;
    tags.add(tag);
  }
  return {property:key,values:[...tags].sort()};
}

export function headerEvidence(spec,operation,parameters){
  const success=resolveSchema(spec,operation.responses?.['200']);
  const media=success.content??{};
  const source=media['application/json']?.schema;
  const array=resolveSchema(spec,source);
  const items=resolveSchema(spec,array.items);
  const input=name=>{
    const params=parameters.filter(p=>p.in==='query'&&p.name===name);
    const p=params[0],s=resolveSchema(spec,p?.schema);
    return {optionalInteger:params.length===1&&!p.required&&readable(s)&&s.type==='integer',
      minimum:s.minimum,default:s.default};
  };
  const page=input('page'),limit=input('limit');
  const headers=Object.keys(success.headers??{}).map(h=>h.toLowerCase());
  const declared=expected.filter(k=>headers.includes(k));
  const variants=objectVariants(spec,items);
  const objectArray=array.type==='array'&&readable(array)&&!array.prefixItems&&
    (!!variants||(schemaType(items)==='object'&&readable(items)));
  const sameMedia=!!source&&Object.entries(media).every(([name,m])=>
    /^application\/(?:[\w.+-]+\+)?json$/i.test(name)&&JSON.stringify(m.schema)===JSON.stringify(source));
  const blockers=[];
  if(!page.optionalInteger||page.minimum!==1||page.default!==1)blockers.push('unverified page origin');
  if(!limit.optionalInteger)blockers.push('unverified limit');
  if(!objectArray)blockers.push('ambiguous or non-object rows');
  if(!sameMedia)blockers.push('ambiguous media');
  if((array.minItems??0)!==0||array.contains)blockers.push('empty array not established');
  if(headers.some(h=>h.startsWith('x-page-')||['link','x-total-count','x-next-page','content-range'].includes(h)))
    blockers.push('documented pagination evidence');
  return {page,limit,schema:source?.$ref?.split('/').pop(),itemType:variants?'object':schemaType(items),variants,objectArray,declared,
    blockers,compatible:!blockers.length};
}

export function headerCoverage(spec,catalog){
  const operations=catalog.operations.filter(o=>o.api.pagination==='page').map(o=>({
    id:o.id,path:o.path,...headerEvidence(spec,spec.paths[o.path].get,o.parameters),
    ...(o.api.searchEnvelope&&{alternate:'cursor results'}),termination:o.api.termination??'headers'
  }));
  const report={version:spec.info.version,operations};
  const exceptions=operations.filter(o=>o.termination!=='headers'||o.alternate).length;
  const markdown=['# Header pagination evidence','',
    'OAS '+report.version+' · '+operations.length+' numbered array GETs · '+operations.filter(o=>o.declared.length===3).length+
    ' declaring all three headers · '+exceptions+' reviewed exception'+(exceptions===1?'':'s')+'.',
    '', 'The runtime checks X-Page-Page, X-Page-Limit and X-Page-Total. The table describes HTTP 200 schemas and optional integer queries. Header declarations do not establish live behavior.',
    '', 'Only emptyArrayPage accepts a headerless empty first array as complete. Eligibility alone never activates a policy. Nonempty headerless arrays remain incomplete in Limit and fail Return All.','',
    '| GET | Page default / minimum | Limit default | Array schema | Item type | Declared paging headers | Schema review | Policy |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...operations.map(o=>'| '+[o.id,o.page.optionalInteger?[o.page.default??'—',o.page.minimum??'—'].join(' / '):'unverified',
      o.limit.optionalInteger?o.limit.default??'—':'unverified',o.schema??'inline',o.variants?'object ('+o.variants.values.join(', ')+')':o.itemType??'unresolved',o.declared.join(', ')||'none',o.blockers.join(', ')||'compatible',o.alternate?'headers or '+o.alternate:o.termination].join(' | ')+' |')
  ].join('\n')+'\n';
  return {report,markdown};
}

// This historical comparison is output-only. It never grants access or changes a contract.
export function headerLabReport(report,review,evidence){
  const index=new Map(report.operations.map(r=>[r.id,r]));
  const seen=new Set(),counts=new Map();
  const operations=review.trim().split(/\r?\n/).slice(1).map(line=>{
    // The three leading columns are unquoted identifiers and controlled categories.
    const [id,prior,category]=line.split(',');
    const reason=line.match(/^[^,]+,[^,]+,[^,]+,(?:"((?:[^"]|"")*)"|([^,]*)),/);
    const entry=index.get(id),sample=evidence[id];
    const fail=()=>{throw Error('Inconsistent header lab evidence for '+id);};
    if(!entry||seen.has(id))fail();
    seen.add(id);
    const deferred=['Other scope','Prerequisite','Manual review','Defer webhook'].includes(category);
    if(deferred===!!sample||(!deferred&&prior!=='Passed'))fail();
    let result=category;
    if(sample){
      const {rows,body,page,size,total,forced}=sample;
      if(!Number.isSafeInteger(rows)||rows<0||!['array','zeroBytes'].includes(body))fail();
      if(page===null){
        if(size!==null||total!==null||rows||forced)fail();
        result=body==='zeroBytes'?'Zero bytes':'Headerless empty array';
      }else{
        if(page!==1||!Number.isSafeInteger(size)||size<1||rows>size||total!==rows||body!=='array')fail();
        result=rows?'Single row':'Empty with headers';
        if(forced){
          if(!forced.ordered||!Number.isSafeInteger(forced.size)||forced.size<1||forced.size>=rows||
            forced.limit!==rows-1||forced.allPages!==Math.ceil(rows/forced.size)||
            forced.limitPages!==Math.ceil(forced.limit/forced.size))fail();
          result='Multi-page';
        }else if(rows>1)fail();
      }
    }
    counts.set(result,(counts.get(result)??0)+1);
    return {id,category,result,sample,...(deferred&&{reason:(reason?.[1]??reason?.[2]??category).replaceAll('""','"')}),variants:entry.variants,blockers:entry.blockers,termination:entry.termination};
  });
  for(const id of Object.keys(evidence))if(!seen.has(id))throw Error('Unknown header lab evidence '+id);
  const markdown=['# LIVE-22 header pagination matrix','',
    'OAS '+report.version+' · '+operations.length+' reviewed GETs · '+Object.keys(evidence).length+' lab baselines.',
    '', 'Baseline counts describe the selected lab scope. Multi-page checks compared ordered identifiers, page sequence, constant total, page size and the truncated prefix. The policy column shows the current generated contract.','',
    ...Array.from(counts,([key,count])=>'- '+key+' — '+count),'',
    '| GET | Evidence | Rows | Forced size | All pages | Limit / pages | Policy |',
    '| --- | --- | ---: | ---: | ---: | --- | --- |',
    ...operations.map(({id,result,sample,termination})=>{
      const f=sample?.forced;
      return '| '+[id,result,sample?.rows??'—',f?.size??'—',f?.allPages??'—',f?f.limit+' / '+f.limitPages:'—',
        sample?.body==='zeroBytes'?'zeroBytes, incomplete':termination].join(' | ')+' |';
    })].join('\n')+'\n';
  return {markdown,report:{version:report.version,operations}};
}
