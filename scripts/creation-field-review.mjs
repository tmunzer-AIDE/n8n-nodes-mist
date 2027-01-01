import {resolveSchema} from './oas-schema.mjs';

// This pass reads only the original document. It cannot grant request permissions.
export function reviewCreationFields(spec,rows){
  const resolve=x=>resolveSchema(spec,x);
  const json=body=>resolve(body).content?.['application/json'];
  const success=op=>json(op?.responses?.[200])?.schema;
  const uuid=x=>x.type==='string'&&x.format==='uuid';
  const params=(route,op)=>[...(route.parameters??[]),...(op?.parameters??[])].map(resolve);
  const required=(route,op,key)=>params(route,op).find(p=>p.name===key&&p.in==='path'&&p.required);
  const scopes=new Map();
  for(const [path,route] of Object.entries(spec.paths)){
    const match=path.match(/^\/api\/v1\/(\w+)s\/\{(\w+_id)\}$/);
    if(!match||!route.get)continue;
    const [,noun,key]=match,ref=success(route.get);
    if(key!==noun+'_id'||ref?.$ref!=='#/components/schemas/'+noun||
      !uuid(resolve(required(route,route.get,key)?.schema))||!uuid(resolve(resolve(ref).properties?.id)))continue;
    scopes.set(key,{path,properties:resolve(ref).properties});
  }
  function classify(row){
    const {path,field,schema}=row,route=spec.paths[path],op=route.post,media=json(op.requestBody);
    const input=media.schema,root=resolve(input),raw=root.properties[field];
    const review=reason=>({status:'Needs review',reason});
    const examples=[media.example,...Object.values(media.examples??{}).map(e=>resolve(e).value),...(root.examples??[])];
    if(root.required?.includes(field)||examples.some(v=>v&&Object.hasOwn(v,field))||
      new RegExp('(?:^|[^a-zA-Z0-9_])'+field.replace(/[^a-zA-Z0-9_]/g,'_')+'(?:$|[^a-zA-Z0-9_])').test(op.description??'')){
      return review('The request also mentions this read-only field. Check the request contract.');
    }
    if(!schema||raw.$ref!=='#/components/schemas/'+field)return review('No exact identifier component.');
    const owner=path.slice(0,path.lastIndexOf('/'));
    const detail=Object.entries(spec.paths).filter(([k,r])=>k.startsWith(owner+'/')&&k.endsWith('/{'+field+'}')&&
      k.split('/').length===path.split('/').length+1&&r.put&&json(r.put.requestBody)?.schema?.$ref===input.$ref&&
      uuid(resolve(required(r,r.put,field)?.schema)));
    if(detail.length===1&&resolve(root.properties.email).format==='email'&&/invit/i.test(op.description)&&
      /email/i.test(op.description)&&/unique identifier/i.test(resolve(raw).description)){
      return {status:'Invitation identity',reason:'The invitation uses email. The existing identity is addressed by PUT '+detail[0][0]+'.'};
    }
    if(success(op)?.$ref!==input.$ref)return review('No matching success schema.');
    const nested=[];
    for(const [key,value] of Object.entries(root.properties)){
      const array=resolve(value),item=resolve(array.items),child=resolve(item.properties?.[field]);
      if(array.type!=='array'||array.readOnly||item.type!=='object'||item.readOnly||!uuid(child)||child.readOnly)continue;
      const condition=child.description?.match(/\x60(\w+)\x60\s*==\s*\x60(\w+)\x60/);
      if(!condition)continue;
      const [,driver,choice]=condition,selector=resolve(item.properties[driver]);
      if(item.required?.includes(driver)&&!selector.readOnly&&selector.enum?.includes(choice)&&field===choice+'_id')
        nested.push({field:key+'[].'+field,driver,choice});
    }
    if(nested.length===1){
      const n=nested[0];
      return {status:'Nested scope selection',reason:'Use '+n.field+' when '+n.driver+'='+n.choice+'.',nested:n};
    }
    if(nested.length>1)return review('Multiple possible nested scope selectors.');
    const target=scopes.get(field);
    if(!target)return review('No verified scope detail schema.');
    const current=[...scopes.entries()].find(([k,s])=>path.startsWith(s.path+'/')&&uuid(resolve(required(route,op,k)?.schema)));
    const name=field.replace(/_id$/,'_name');
    if(path.includes('{'+name+'}')&&resolve(required(route,op,name)?.schema).type==='string'){
      return {status:'Named path scope',reason:'The path supplies '+name+' for this resource.'};
    }
    if(current){
      const [,scope]=current;
      const other=target.path+path.slice(scope.path.length),peer=spec.paths[other];
      if(peer?.post&&json(peer.post.requestBody)?.schema?.$ref===input.$ref&&success(peer.post)?.$ref===input.$ref&&
        uuid(resolve(required(peer,peer.post,field)?.schema))){
        return {status:'Shared schema across scopes',reason:'The same schema accepts this scope in the path on POST '+other+'.',peer:other};
      }
      if(scope.properties[field]?.$ref===raw.$ref){
        return {status:'Parent scope metadata',reason:'GET '+scope.path+' identifies its parent via '+field+'.'};
      }
    }
    if(row.candidates.length)return review('A scoped lookup exists without evidence for a writable field or alternate scope.');
    const flag='for_'+field.slice(0,-3);
    if(resolve(root.properties[flag]).readOnly&&resolve(root.properties[flag]).type==='boolean')
      return {status:'Scope flag metadata',reason:'The shared response includes a read-only '+flag+' flag and '+field+'.'};
    const description=resolve(raw).description??'';
    if(/\b(owning|owns|associated|derived|when applicable|managing|site-scoped)\b/i.test(description))
      return {status:'Ownership metadata',reason:description};
    return review('No conclusive scope or identity evidence.');
  }
  for(const row of rows){
    if(!['Review scoped reference','Unresolved UUID'].includes(row.status))continue;
    row.discovery=row.status;
    Object.assign(row,classify(row));
  }
}
