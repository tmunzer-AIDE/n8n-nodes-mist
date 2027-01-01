// Offline only. Catalog discovery establishes compatibility, never authorization.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolveSchema } from './oas-schema.mjs';

export const read = path => JSON.parse(readFileSync(path,'utf8'));
export function compileCrud(spec, catalog, policies, batch=false) {
  const pilot=batch==='pilot',guarded=batch==='guarded',continuation=pilot||guarded||batch==='continuation';
  const selected=batch==='credentials'?'credentialBatch':batch?'emptyBatch':undefined;
  policies=Object.fromEntries(Object.entries(policies).filter(([,p])=>continuation?p.continuation&&(p.continuation.campaign??26)===(pilot?28:guarded?27:26):!p.continuation?.exclusive&&(selected?
    p.guard===selected:!['exactSearch','emptyBatch','credentialBatch'].includes(p.guard))));
  const resolve = s => resolveSchema(spec,s);
  const json = body => resolve(body).content?.['application/json']?.schema;
  const response = op => json(op.responses?.['200']);
  const operations = new Map(catalog.operations.map(o=>[o.id,o]));
  const plans = [];
  for (const [path,route] of Object.entries(spec.paths)) {
    const [,scope,owner] = path.match(/^\/api\/v1\/(orgs|sites)\/\{(org_id|site_id)\}\/\w+$/) ?? [];
    if (!route.post || !scope) continue;
    const input = json(route.post.requestBody);
    const schema = input?.$ref?.split('/').pop();
    const policy = policies[schema];
    if (!policy?.scopes.includes(scope)) continue;
    const fail = reason => { throw Error('Review CRUD contract '+path+' ('+reason+')'); };
    const children = Object.keys(spec.paths).filter(k=>k.startsWith(path+'/') && /^\{\w+\}$/.test(k.slice(path.length+1)));
    const detail = policy.detail ?? (children.length===1 && children[0]);
    const item = spec.paths[detail];
    const key = detail && detail.match(/\{(\w+_id)\}$/)?.[1];
    if (!key || !item || (policy.detail && (policy.guard!=='parent' || detail!==path.replace('/orgs/{org_id}','')+'/{site_id}'))) fail('detail');
    const actions = {};
    for(const [role,method,target] of [['list','get',path],['create','post',path],['read','get',detail],['update','put',detail],['remove','delete',detail]]){
      const o=operations.get(spec.paths[target][method]?.operationId);
      const params=o?.parameters.filter(p=>p.in==='path');
      if(!o || o.deprecated || o.path!==target || o.requestPath || o.method!==method.toUpperCase() ||
         o.api.previewOnly || o.api.confirm!==(method!=='get') || o.parameters.some(p=>p.in==='query'&&p.required) ||
         !params.length || params.some(p=>!p.required || ![owner,key].includes(p.name) || p.schema.format!=='uuid')) fail(role);
      actions[role]=o.id;
    }
    const marker=policy.continuation?.marker??'name';
    const row=response(route.post);
    const list=resolve(response(route.get));
    let source=resolve(input),result=resolve(row),variant,filters;
    if(guarded&&source.oneOf){
      const key=source.discriminator?.propertyName,value=policy.fields?.[key];
      const ref=source.discriminator?.mapping?.[value];
      const branch=source.oneOf.filter(x=>x.$ref===ref);
      const query=operations.get(actions.list).parameters.find(p=>p.in==='query'&&p.name===key);
      if(!ref||query?.schema.type!=='string'||branch.length!==1||input.$ref!==row.$ref||!query?.schema.enum?.includes(value)||query.required)fail('variant filter');
      source=result=resolve(branch[0]);
      const tag=resolve(source.properties[key]);
      if(tag.readOnly||tag.writeOnly||!source.required?.includes(key)||tag.type!=='string'||tag.enum?.length!==1||tag.enum[0]!==value)fail('discriminator');
      variant=ref.split('/').pop();
      filters={[key]:value};
    }
    const props=result.properties;
    const markerTypes=[resolve(props?.[marker]).type].flat();
    const stringMarker=markerTypes.includes('string')&&markerTypes.every(t=>t==='string'||((guarded||pilot)&&t==='null'));
    if(pilot){
      const guards={polygon:'sites',syntheticBeacon:'sites',syntheticAsset:'orgs,sites',detachedTunnel:'orgs'};
      if(!policy.continuation.exclusive||guards[policy.guard]!==policy.scopes.join()||marker!=='name'||input.$ref!==row.$ref||
        !props.modified_time||resolve(props.org_id).format!=='uuid'||resolve(props[marker]).writeOnly)fail('pilot');
      if(policy.guard==='polygon'){
        const vertex=resolve(resolve(props.vertices).items);
        if(!resolve(props.map_id).readOnly||resolve(props.map_id).format!=='uuid'||vertex.required?.slice().sort().join()!=='x,y'||
          !['x','y'].every(k=>resolve(vertex.properties[k]).type==='number'))fail('geometry');
      }
      if(policy.guard==='syntheticAsset'&&(!/Bluetooth MAC/i.test(resolve(props.mac).description)||
        policy.observation?.generatedId!=='tag_id'||resolve(props[policy.observation.generatedId]).format!=='uuid'||
        policy.observation.opaqueSegments?.join()!=='32,1,1'||policy.observation.metadata!=='manufacture'||policy.fields.tag_id))fail('asset identity');
      if(policy.guard==='syntheticBeacon'&&(resolve(props.map_id).format!=='uuid'||!props.ibeacon_uuid))fail('beacon identity');
      if(policy.guard==='detachedTunnel'&&(!['mxcluster_ids','vlan_ids','anchor_mxtunnel_ids'].every(k=>resolve(props[k]).type==='array')||
        resolve(resolve(props.ipsec).properties?.enabled).type!=='boolean'))fail('tunnel');
    }
    if(guarded){
      if(!policy.continuation.exclusive||scope!=='orgs'||!props.modified_time||!['unusedAp','unusedZone','hostnameMatch','siteOnly'].includes(policy.guard)||
        (policy.guard==='unusedAp')!==!!filters)fail('guarded plan');
      if(policy.guard==='hostnameMatch'&&resolve(resolve(source.properties.values).items).type!=='string')fail('match values');
      if(policy.guard==='siteOnly'){
        const ids=resolve(resolve(source.properties.applies).properties.site_ids);
        if(ids.type!=='array'||resolve(ids.items).format!=='uuid'||ids.readOnly||ids.writeOnly)fail('site scope');
      }
    }
    if(!row?.$ref || list.type!=='array' || list.items?.$ref!==row.$ref ||
       [item.get,item.put].some(o=>response(o)?.$ref!==row.$ref) ||
       json(item.put.requestBody)?.$ref!==input.$ref || !['id',owner].every(k=>{
         const field=resolve(props?.[k]);return field.format==='uuid' && field.type==='string' && !field.writeOnly;
       }) || !stringMarker || operations.get(actions.list).api.pagination!=='page') fail('identity');
    const fields = {[marker]:'$marker',...policy.fields};
    for (const id of [actions.create,actions.update]){
      const editor=operations.get(id).bodyEditor;
      if (!editor || editor.fields.some(f=>f.required && !Object.hasOwn(fields,f.name))) fail('required fields');
      for(const [name,value] of Object.entries(fields)){
        const prop=resolve(source.properties?.[name]);
        const children=variant?editor.fields.find(f=>f.name===variant&&f.encoding==='group')?.children:editor.fields;
        if(pilot&&Array.isArray(value)){
          const f=children.find(f=>f.name===name);
          if(f?.encoding!=='rows'||!value.length||value.some(r=>!f.children.every(c=>c.required&&Number.isFinite(r[c.name]))))fail('nested fixture');
        }
        if(prop.readOnly || prop.writeOnly || !children?.some(f=>f.name===name) ||
           (prop.enum && !prop.enum.includes(value)) || !([prop.type].flat().includes(Array.isArray(value)?'array':typeof value) || (Number.isSafeInteger(value)&&[prop.type].flat().includes('integer')))) fail(name);
      }
    }
    let derived;
    if(continuation){
      const exception=policy.continuation.derivedRow;
      if(!['name','ssid'].includes(marker)||fields[marker]!=='$marker'||
         (marker==='ssid'&&(fields.enabled!==false||policy.guard!=='disabledWlan'))||
         ![0,1].includes(policy.continuation.baseline??0)||
         !['page','limit'].every(k=>operations.get(actions.list).parameters.some(p=>p.in==='query'&&p.name===k&&p.schema.type==='integer'&&!p.required)))fail('continuation');
      if(policy.guard==='unusedProfile'){
        const target=path.replace('/orgs/{org_id}/','/sites/{site_id}/')+'/derived';
        const get=spec.paths[target]?.get,op=operations.get(get?.operationId);
        const item=get&&resolve(response(get)).items;
        if(!op||op.method!=='GET'||op.api.confirm||op.api.previewOnly||op.path!==target||op.requestPath||
          op.api.pagination!=='page'||op.parameters.filter(p=>p.required).map(p=>p.name).join()!=='site_id'||
          resolve(resolve(item).properties?.id).format!=='uuid'||item.$ref!==(exception?'#/components/schemas/'+exception:row.$ref)||
          (exception&&item.$ref===row.$ref))fail('derived');
        derived=op.id;
      }else if(exception)fail('unused exception');
    }else if(batch==='credentials'){
      const source=resolve(input),queries=operations.get(actions.list).parameters;
      const ssid=queries.find(q=>q.name==='ssid'&&q.in==='query');
      const upsert=operations.get(actions.create).parameters.find(q=>q.name==='upsert');
      if(policy.isolation!=='unusedSsid'||policy.zeroSiteWhenOrg!==undefined||
         (policy.nilSiteEvidence!==undefined&&(policy.nilSiteEvidence!=='scopedExpiry'||props.for_site||
           !['site_id','org_id'].every(k=>resolve(props[k]).format==='uuid')||!props.modified_time))||
         input.$ref!==row.$ref||policy.detail||
         source.required?.slice().sort().join()!=='name,passphrase,ssid'||!ssid||ssid.schema.type!=='string'||
         !/filter results by ssid/i.test(ssid.description)||!['page','limit'].every(k=>queries.some(q=>q.name===k&&q.schema.type==='integer'))||
         (upsert&&(upsert.required||upsert.schema.type!=='boolean'||upsert.schema.default===true))||
         Object.keys(fields).sort().join()!=='expire_time,name,notify_expiry,notify_on_create_or_edit,passphrase,ssid'||
         fields.notify_expiry!==false||fields.notify_on_create_or_edit!==false||fields.expire_time!==1800||
         fields.ssid!=='$marker'||fields.passphrase!=='$placeholder'||!policy.inactive?.length||
         policy.inactive.some(k=>!Object.hasOwn(props,k))||!resolve(props.expire_time).description?.includes('epoch time in seconds')||
         !['ssid','name','passphrase'].every(k=>resolve(props[k]).type==='string'))fail('credential batch');
    }else if(batch){
      const shape=resolve(input);
      if(input.$ref!==row.$ref || policy.detail || !['audit','edge','tunnel'].includes(policy.isolation) ||
         Object.keys(fields).join()!=='name'||fields.name!=='$marker'||shape.required?.some(k=>k!=='name')||
         !policy.inactive?.length||policy.inactive.some(k=>!Object.hasOwn(props,k))||
         (policy.zeroSiteWhenOrg!==undefined&&(policy.zeroSiteWhenOrg!==true||
           resolve(props.site_id).format!=='uuid'||resolve(props.for_site).type!=='boolean'||!resolve(props.for_site).readOnly))||
         (props.for_mgmt && resolve(props.for_mgmt).default!==false) ||
         (scope==='sites' && resolve(props.org_id).format!=='uuid') ||
         !['page','limit'].every(key=>operations.get(actions.list).parameters.some(p=>p.in==='query'&&p.name===key&&p.schema.type==='integer'&&!p.required)))
        fail('batch');
    }
    plans.push({schema,scope,owner,key,path,detail,actions,guard:policy.guard,fields,
      ...(batch==='credentials'&&policy.nilSiteEvidence&&scope==='orgs'&&{nilSiteEvidence:policy.nilSiteEvidence}),
      ...(batch&&policy.zeroSiteWhenOrg&&scope==='orgs'&&{zeroSiteWhenOrg:true}),
      ...(pilot&&{campaign:28,observation:policy.observation,needsMap:['polygon','syntheticBeacon'].includes(policy.guard)}),
      ...(guarded&&{campaign:27,variant,filters,requiresSite:policy.guard==='siteOnly'}),
      ...(continuation&&{marker,baseline:policy.continuation.baseline??0,derived}),
      ...(batch&&!continuation&&{isolation:policy.isolation,inactive:policy.inactive})});
  }
  for(const [schema,p] of Object.entries(policies))for(const scope of p.scopes)
    if(plans.filter(x=>x.scope===scope && x.schema===schema).length!==1)throw Error('Missing or ambiguous CRUD family '+schema+' '+scope);
  return plans;
}
export function crudPlans(){
  return compileCrud(read('oas/mist.openapi.json'),read('nodes/Mist/generated/catalog.json'),read('oas/crud-overrides.json'));
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(process.argv.includes('--rename')?{renames:renamePlans(),events:systemEventPlans()}:process.argv.includes('--mapped')?mappedPlans():process.argv.includes('--pilot')?pilotPlans():process.argv.includes('--guarded')?guardedPlans():process.argv.includes('--continuation')?continuationPlans():process.argv.includes('--credentials')?credentialPlans():process.argv.includes('--batch')?batchPlans():crudPlans(),null,2));

// An owner-scoped search replaces the usual collection GET. Never fall back to listing users.
export function filteredPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  const plans=[];
  const resolve=x=>resolveSchema(spec,x);
  const json=x=>resolve(x).content?.['application/json']?.schema;
  const check=ok=>{if(!ok)throw Error('Incompatible filtered lifecycle')};
  for(const [schema,policy] of Object.entries(rules).filter(([,p])=>p.guard==='exactSearch')){
    const ref='#/components/schemas/'+schema;
    const matches=Object.entries(spec.paths).filter(([path,r])=>/^\/api\/v1\/orgs\/\{org_id\}\/\w+$/.test(path)&&json(r.post?.requestBody)?.$ref===ref);
    check(matches.length===1&&policy.scopes.join()==='orgs'&&policy.prefix==='00005e0053');
    const [path]=matches[0];
    const details=Object.keys(spec.paths).filter(p=>p.startsWith(path+'/')&&/^\{\w+_id\}$/.test(p.slice(path.length+1)));
    check(details.length===1);
    const detail=details[0],key=detail.split('/').pop().slice(1,-1),actions={};
    for(const [role,method,target] of [['create','post',path],['search','get',path+'/search'],['read','get',detail],['update','put',detail],['remove','delete',detail]]){
      const action=spec.paths[target]?.[method],op=catalog.operations.find(o=>o.id===action?.operationId);
      check(op&&op.path===target&&!op.requestPath&&!op.deprecated&&op.method===method.toUpperCase()&&
        !op.api.previewOnly&&op.api.confirm===(method!=='get')&&action.responses[200]);
      const paths=op.parameters.filter(p=>p.in==='path');
      check(paths.length===(target===detail?2:1)&&paths.every(p=>p.required&&p.schema.format==='uuid'&&target.includes('{'+p.name+'}'))&&
        op.parameters.every(p=>p.in==='path'||!p.required));
      const output=json(action.responses[200]);
      if(role==='search'){
        const array=resolve(output),query=k=>op.parameters.find(p=>p.in==='query'&&p.name===k);
        check(array.type==='array'&&array.items?.$ref===ref&&op.api.pagination==='page'&&
          query('mac')?.schema.type==='string'&&/full/i.test(query('mac').description)&&
          query('labels')?.schema.type==='array'&&query('labels').schema.items.type==='string');
      }else if(role!=='remove')check(output?.$ref===ref);
      if(role==='create'||role==='update'){
        check(json(action.requestBody)?.$ref===ref&&op.bodyEditor&&
          ['mac','name','labels'].every(k=>op.bodyEditor.fields.some(f=>f.name===k)));
      }
      actions[role]=op.id;
    }
    const row=resolve({$ref:ref}),field=k=>resolve(row.properties?.[k]);
    check(row.required?.length===1&&row.required[0]==='mac'&&field('id').format==='uuid'&&field('id').readOnly&&!field('id').writeOnly&&
      ['name','mac','labels'].every(k=>!field(k).readOnly&&!field(k).writeOnly)&&
      ['name','mac'].every(k=>field(k).type==='string')&&field('labels').type==='array'&&resolve(field('labels').items).type==='string'&&
      /non-local-admin/i.test(field('mac').description)&&Object.keys(policy.fields).sort().join()==='labels,mac,name');
    plans.push({schema,path,detail,key,actions,prefix:policy.prefix});
  }
  check(plans.length===1);
  return plans;
}

export function batchPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  return compileCrud(spec,catalog,rules,true);
}

export function credentialPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  return compileCrud(spec,catalog,rules,'credentials');
}

export function continuationPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  return compileCrud(spec,catalog,rules,'continuation');
}

export function guardedPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  return compileCrud(spec,catalog,rules,'guarded');
}

export function pilotPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  return compileCrud(spec,catalog,rules,'pilot');
}

// Keep the rejected no-map pilot reproducible. Only the reviewed creation
// contract may enable a distinct, explicitly mapped campaign.
export function mappedPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  const plans=[];
  for(const plan of pilotPlans(spec,catalog,rules).filter(p=>p.guard==='polygon')){
    const op=catalog.operations.find(o=>o.id===plan.actions.create);
    const ref=op.creationReference;
    const field=op.bodyEditor.fields.find(f=>f.name===ref?.field);
    const lookup=catalog.resourceLookups.find(l=>l.lookupId===field?.reference?.lookup);
    const map=compileCrud(spec,catalog,rules).find(p=>p.guard==='emptyMap');
    if(!ref?.polygon||!plan.fields[ref.polygon.field]||!lookup||lookup.operationId!==map?.actions.list||
      lookup.parameter!==map.key||plan.owner!==map.owner)throw Error('Missing reviewed map contract');
    plans.push({...plan,campaign:29,mapInput:ref.field,fields:{...plan.fields,[ref.field]:'$map'}});
  }
  if(plans.length!==1)throw Error('Review mapped plans');
  return plans;
}

// LIVE-31 reuses only explicitly isolated fixtures. A creation exception does
// not grant permission to send that field on the corresponding PUT.
export function renamePlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json'),rules=read('oas/crud-overrides.json')){
  const mapped=mappedPlans(spec,catalog,rules);
  const plans=[...guardedPlans(spec,catalog,rules),...pilotPlans(spec,catalog,rules)];
  const resolve=s=>resolveSchema(spec,s);
  const operations=new Map(catalog.operations.map(o=>[o.id,o]));
  return plans.map(source=>{
    const plan=mapped.find(p=>p.path===source.path)??source;
    const put=operations.get(plan.actions.update);
    const schema=resolve(plan.variant?{$ref:'#/components/schemas/'+plan.variant}:
      resolve(spec.paths[plan.detail].put.requestBody).content['application/json'].schema);
    const writable=Object.keys(plan.fields).filter(k=>k!==plan.mapInput);
    const editor=plan.variant?put.bodyEditor.fields.find(f=>f.name===plan.variant)?.children:put.bodyEditor.fields;
    if(plan.marker!=='name'||plan.fields.name!=='$marker'||put.creationReference||
       schema.required?.some(k=>!writable.includes(k))||editor.some(f=>f.required&&!writable.includes(f.name))||
       writable.some(k=>!editor.some(f=>f.name===k)||resolve(schema.properties[k]).readOnly||resolve(schema.properties[k]).writeOnly))
      throw Error('Review rename contract '+put.id);
    const result={...plan,writable};
    if(plan.scope!=='sites')return result;
    const path=plan.path.replace('/{site_id}/','/{site_id}/stats/');
    const detail=path+plan.detail.slice(plan.path.length);
    const endpoints=[path,detail].map((route,i)=>{
      const get=spec.paths[route]?.get;
      if(!get)return;
      const op=operations.get(get.operationId);
      const response=resolve(resolve(get.responses['200']).content['application/json'].schema);
      const row=i?response:resolve(response.items);
      if(op?.method!=='GET'||op.api.previewOnly||op.api.confirm||op.requestPath||op.path!==route||
        op.parameters.filter(p=>p.required).map(p=>p.name).sort().join()!==[plan.owner,...(i?[plan.key]:[])].sort().join()||
        op.parameters.some(p=>p.in==='path'&&p.schema.format!=='uuid')||
        resolve(row.properties?.id).format!=='uuid'||resolve(row.properties?.id).writeOnly||
        resolve(row.properties?.name).writeOnly||!row.properties?.name)return;
      return op.id;
    });
    if(endpoints.every(Boolean)&&(plan.observation||plan.mapInput))
      result.stats={list:endpoints[0],read:endpoints[1]};
    return result;
  });
}

// Restrict the experiment to the system feed. Other event routes require
// independently verified event types and may expose individual activity.
export function systemEventPlans(spec=read('oas/mist.openapi.json'),catalog=read('nodes/Mist/generated/catalog.json')){
  return catalog.operations.flatMap(op=>{
    const owner=op.path.match(/^\/api\/v1\/(?:orgs\/\{(org_id)\}|sites\/\{(site_id)\})\/events\/system\/search$/);
    if(!owner)return [];
    const key=owner[1]??owner[2];
    if(spec.paths[op.path]?.get?.operationId!==op.id||op.method!=='GET'||op.requestPath||op.deprecated||
      op.api.confirm||op.api.previewOnly||!op.api.timeRange||op.api.pagination!=='next'||op.api.response!=='results'||
      op.parameters.filter(p=>p.required).map(p=>p.name).join()!==key||
      !op.parameters.some(p=>p.name===key&&p.in==='path'&&p.schema.format==='uuid')||
      !['start','end','limit'].every(k=>op.parameters.some(p=>p.name===k&&p.in==='query'&&p.schema.type===(k==='limit'?'integer':'string'))))
      throw Error('Review system search '+op.id);
    return [{id:op.id,key}];
  });
}
