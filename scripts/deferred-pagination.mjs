import {resolveSchema} from './oas-schema.mjs';

function verify(condition,id){
  if(!condition)throw Error('Incompatible deferred pagination evidence for '+id);
}

function collection(spec,op,owner){
  const paths=op.parameters.filter(p=>p.in==='path');
  verify(paths.length===1&&paths[0].name===owner&&paths[0].required&&paths[0].schema.format==='uuid'&&
    op.parameters.every(p=>p.in==='path'||(p.in==='query'&&!p.required)),op.id);
  const action=spec.paths[op.path].get;
  const response=resolveSchema(spec,action.responses[200]);
  const array=resolveSchema(spec,response.content['application/json'].schema);
  const row=resolveSchema(spec,array.items);
  const ids=owner==='site_id'||!op.path.endsWith('/sites')?['id','org_id','site_id']:['id','org_id'];
  verify(action.operationId===op.id&&array.type==='array'&&!array.writeOnly&&!array.minItems&&
    array.items.$ref&&row.type==='object'&&!row.writeOnly&&ids.every(k=>{
      const s=resolveSchema(spec,row.properties?.[k]);
      return s.readOnly===true&&s.format==='uuid'&&s.type==='string'&&!s.writeOnly;
    }),op.id);
  return {action,ref:array.items.$ref};
}

function inventory(spec,child,reads){
  const {action,ref}=collection(spec,child,'site_id');
  const match=child.path.match(/^\/api\/v1\/sites\/\{site_id\}\/([a-z0-9_]+)$/);
  verify(match,child.id);
  const orgRoute=resource=>reads.filter(o=>o.path==='/api/v1/orgs/{org_id}/'+resource);
  const parents=orgRoute(match[1]),owners=orgRoute('sites');
  verify(parents.length===1&&owners.length===1,child.id);
  const [parent]=parents,[sites]=owners;
  const source=collection(spec,parent,'org_id');
  collection(spec,sites,'org_id');
  const refs=[...action.description?.matchAll(/\]\(\/#operations\/([\w]+)\)/g)??[]];
  const filters=parent.parameters.filter(p=>p.in==='query'&&!['page','limit'].includes(p.name));
  const filter=filters[0];
  verify(refs.length===1&&refs[0][1]===parent.id&&ref===source.ref&&filters.length===1&&
    filter.schema.type==='string'&&filter.schema.default==='any'&&
    ['any','false','true'].every(v=>filter.schema.enum?.includes(v))&&
    /org\/site/i.test(filter.description)&&/\ball\b/i.test(source.action.description)&&
    source.action.description.includes('`'+filter.name+'`'),child.id);
  return {sites:sites.id,parent:parent.id,child:child.id,filters:{[filter.name]:filter.schema.default},row:ref.split('/').pop()};
}

export function deferredPagination(spec,catalog,baseline,headers,live,exceptions={}){
  const eligible=new Set(headers.operations.filter(r=>r.compatible&&r.termination==='headers').map(r=>r.id));
  const safe=catalog.operations.filter(o=>o.method==='GET'&&!o.api.confirm&&!o.requestPath&&!o.deprecated&&
    !o.api.previewOnly&&o.api.pagination==='page'&&o.api.response==='array');
  const reads=safe.filter(o=>eligible.has(o.id)&&!o.api.emptyResponse&&!o.api.allowValues);
  const flags=new Map(live.operations.map(o=>[o.id,o.flagged]));
  const operations=baseline.operations.filter(r=>!r.sample).map(({id,category,reason})=>{
    const op=safe.find(o=>o.id===id);
    const exception=exceptions[id];
    verify(op&&flags.has(id)&&spec.paths[op.path].get.operationId===id,id);
    let review=({'Other scope':'prerequisite','Prerequisite':'prerequisite','Manual review':'manual','Defer webhook':'webhook'})[category];
    verify(review,id);
    if(exception){
      verify(review==='manual'&&['emptyInventory','prerequisite'].includes(exception.review)&&exception.reason?.trim(),id);
      review=exception.review;
    }
    const result={id,path:op.path,review,flags:flags.get(id),reason:exception?.reason??reason??category,
      required:op.parameters.filter(p=>p.required).map(p=>p.name),shape:headers.operations.find(r=>r.id===id)?.itemType};
    if(review==='emptyInventory'){
      verify(reads.includes(op),id);
      result.inventory=inventory(spec,op,reads);
    }
    return result;
  });
  for(const key of Object.keys(exceptions))verify(operations.some(o=>o.id===key),key);
  const report={version:spec.info.version,operations};
  const markdown=['# Deferred header pagination review','',
    'OAS '+report.version+' · '+operations.length+' previously deferred GETs. Response flags count potential sensitivity matches across the documented schemas. A classification does not authorize requests.','',
    'This table preserves the LIVE-23 assessment. See [lab methods](lab-methods.md) for subsequent checks with disposable resources.','',
    '| GET | Review | Required inputs | Array items | Response flags | Condition |',
    '| --- | --- | --- | --- | ---: | --- |',
    ...operations.map(o=>'| '+[o.id,o.review,o.required.join(', '),o.shape,o.flags,
      o.inventory?o.inventory.sites+' and '+o.inventory.parent+' with '+new URLSearchParams(o.inventory.filters):o.reason].join(' | ')+' |')].join('\n')+'\n';
  return {'generated/deferred-pagination.json':JSON.stringify(report,null,2)+'\n','docs/deferred-pagination.md':markdown};
}
