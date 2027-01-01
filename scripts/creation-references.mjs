import {reviewCreationFields} from './creation-field-review.mjs';
import {resolveSchema} from './oas-schema.mjs';

// Report evidence separately from authorization. Never mutate the pinned components.
export function creationReferences(source,rules){
  const paths={...source.paths},resolve=x=>resolveSchema(source,x);
  const json=x=>resolve(x).content?.['application/json'];
  const rows=[],applied=new Map(),used=new Set();
  let requests=0;
  for(const [path,route] of Object.entries(source.paths)){
    const op=route.post,media=json(op?.requestBody);
    if(!media?.schema)continue;
    requests++;
    const input=media.schema,root=resolve(input),schema=input.$ref?.split('/').pop();
    const response=json(op.responses?.[200])?.schema;
    const owner=path.match(/^(.+\/\{(\w+_id)\})\/\w+$/);
    for(const [field,raw] of Object.entries(root.properties??{})){
      const prop=resolve(raw);
      if(!prop.readOnly)continue;
      const uuid=prop.type==='string'&&prop.format==='uuid'&&!prop.writeOnly;
      const local=path.split('/').includes('{'+field+'}');
      const candidates=uuid&&owner&&!local&&field.endsWith('_id')?Object.keys(source.paths).filter(k=>
        k.startsWith(owner[1]+'/')&&k.endsWith('/{'+field+'}')&&k.split('/').length===path.split('/').length+1&&
        source.paths[k].get&&source.paths[k.slice(0,k.lastIndexOf('/'))]?.get):[];
      const row={operation:op.operationId,path,schema,field,candidates,
        status:local?'Path owner':candidates.length?'Review scoped reference':uuid&&field.endsWith('_id')?'Unresolved UUID':'Other read-only'};
      rows.push(row);
      const matches=rules.filter(r=>r.method==='POST'&&r.schema===schema&&r.field===field);
      if(!matches.length)continue;
      const [rule]=matches;
      const fail=()=>{throw Error('Review creation reference '+op.operationId+' '+field);};
      if(matches.length!==1||used.has(rule)||applied.has(op.operationId)||!schema||candidates.length!==1||
        response?.$ref!==input.$ref||root.required?.includes(field)||!uuid||resolve(resolve(response).properties?.[field]).format!=='uuid')fail();
      const list=source.paths[candidates[0].slice(0,candidates[0].lastIndexOf('/'))].get;
      const item=resolve(json(list.responses[200])?.schema).items;
      if(resolve(resolve(item).properties?.id).format!=='uuid')fail();
      const {polygon}=rule;
      if(polygon){
        const points=resolve(root.properties[polygon.field]),vertex=resolve(points.items);
        if(points.type!=='array'||points.readOnly||polygon.axes.length!==2||new Set(polygon.axes).size!==2||
          !polygon.axes.every(k=>vertex.required?.includes(k)&&resolve(vertex.properties[k]).type==='number'&&!resolve(vertex.properties[k]).readOnly))fail();
      }
      const properties={...root.properties,[field]:{...prop,readOnly:false}};
      const request=resolve(op.requestBody);
      paths[path]={...route,post:{...op,requestBody:{...request,content:{...request.content,
        'application/json':{...media,schema:{...input,properties}}}}}};
      used.add(rule);row.status='Reviewed POST exception';
      applied.set(op.operationId,{field,polygon,list:list.operationId});
    }
  }
  if(used.size!==rules.length)throw Error('Unused or stale creation reference override');
  reviewCreationFields(source,rows);
  const spec={...source,paths};
  const counts={};
  for(const r of rows)counts[r.status]=(counts[r.status]??0)+1;
  const reviewed=rows.filter(r=>r.discovery);
  const review={scopedMatches:reviewed.filter(r=>r.candidates.length).length,otherIds:reviewed.filter(r=>!r.candidates.length).length,
    operations:new Set(reviewed.map(r=>r.operation)).size,needsReview:counts['Needs review']??0};
  const report={version:source.info.version,requests,counts,review,rows};
  const md=['# Read-only creation fields','',
    requests+' JSON POST operations inspected. '+rows.length+' read-only root fields. Nested and variant-only fields are outside this review.','',
    review.scopedMatches+' scoped matches and '+review.otherIds+' other UUIDs across '+review.operations+' POST operations remain read-only. '+review.needsReview+' need further review.','',
    ...Object.entries(counts).map(([k,n])=>'- '+k+' — '+n),'',
    'Only reviewed exceptions change requests. A matching scoped list and detail route alone do not prove writability. See [all fields](../generated/creation-references.json).','',
    '## Scoped lookup matches','',
    'The writable exception is shown alongside the read-only matches. A nested selection belongs to its own row. Never copy it to the request root.','',
    ...table(rows.filter(r=>r.candidates.length)),'','## Other root UUIDs reviewed','',
    ...table(rows.filter(r=>r.discovery==='Unresolved UUID'))];
  function table(entries){
    return ['| Operation | Field | Classification | Evidence |','| --- | --- | --- | --- |',
      ...entries.map(r=>'| '+[r.operation,r.field,r.status,r.reason??r.candidates.join(', ')].map(v=>v.replaceAll('|','&#124;')).join(' | ')+' |')];
  }
  return {spec,applied,files:{'generated/creation-references.json':JSON.stringify(report,null,2)+'\n','docs/creation-references.md':md.join('\n')+'\n'}};
}
