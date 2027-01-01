// Validation only. This module has no network client or access to credentials.
// A driver supplies one isolated node execution per call and explicit authorization.
const {randomUUID,createHash}=require('node:crypto');
const {isDeepStrictEqual:same}=require('node:util');
const fs=require('node:fs');
const uuid=x=>typeof x==='string' && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(x);
function check(ok,code){if(!ok)throw Error(code);}
function journal(file){
  // Exclusive file creation prevents clobbering an unresolved run.
  const fd=fs.openSync(file,'wx',0o600);
  return {append(row){fs.writeSync(fd,JSON.stringify(row)+'\n');fs.fsyncSync(fd);},close(){fs.closeSync(fd);}};
}
function digest(x){return createHash('sha256').update(JSON.stringify(x)).digest('hex');}
function snapshot(rows){
  return digest(rows.map(x=>[x.id,x.name,x.modified_time,x.sitegroup_ids,
    ...Object.keys(x).filter(k=>k.endsWith('template_id')).sort().map(k=>[k,x[k]])])
    .sort(([a],[b])=>a.localeCompare(b)));
}
const locator=value=>({__rl:true,mode:'id',value});
function fields(op,body,variant){
  if(variant){
    const group=op.bodyEditor.fields.find(f=>f.name===variant&&f.encoding==='group');
    const entry={_optional:{}};
    for(const [key,value] of Object.entries(body)){
      const child=group?.children.find(f=>f.name===key);
      check(child,'unknown variant field');
      (child.required?entry:entry._optional)[key]=value;
    }
    return {bodyMode:'fields',[op.bodyEditor.collection]:{[variant]:{entry}}};
  }
  const values={},optional={};
  for(const [key,value] of Object.entries(body)){
    const field=op.bodyEditor.fields.find(f=>f.name===key);
    check(field,'unknown field');
    const encoded=field.encoding==='rows'?{entry:value.map(row=>{
      const entry={},extras={};
      for(const [key,v] of Object.entries(row)){
        const child=field.children.find(c=>c.name===key);
        check(child,'unknown row field');
        (child.required?entry:extras)[key]=v;
      }
      return Object.keys(extras).length?{...entry,_optional:extras}:entry;
    })}:field.encoding==='json'?JSON.stringify(value):value;
    if(field.required)values[field.parameter]=encoded;else optional[key]=encoded;
  }
  if(Object.keys(optional).length)values[op.bodyEditor.collection]=optional;
  return {bodyMode:'fields',...values};
}
function createRunner({plans,operations,invoke,org,origin,approved,ledger,guard,report=()=>{}}){
  check(uuid(org)&&/^https:\/\/api(?:\.[a-z0-9-]+)?\.mist\.com$/.test(origin),'target');
  check(typeof guard==='function'&&typeof ledger?.append==='function','missing safeguards');
  const catalog=new Map(operations.map(o=>[o.id,o]));
  const active=new Map();
  let halted=false;
  async function get(id,p={}){
    const op=catalog.get(id);
    check(op?.method==='GET'&&!op.api.confirm&&!op.api.previewOnly,'unsafe read');
    const [full,...rest]=await invoke(id,{...p,outputMode:'full',...(op.api.pagination&&{returnAll:true})},'request');
    check(!rest.length&&full?.complete===true && full.pages?.length && full.pages.every(x=>x.statusCode===200)
      && Array.isArray(full.data),'incomplete read '+id);
    return full.data;
  }
  async function list(plan,parent){
    const rows=await get(plan.actions.list,{...(plan.filters&&{apiFilters:plan.filters}),['path_'+plan.owner]:locator(parent)});
    check(rows.every(x=>matchesFilter(plan,x)&&uuid(x.id)&&x[plan.owner]===parent&&(!x.org_id||x.org_id===org)) &&
      new Set(rows.map(x=>x.id)).size===rows.length,'list identity');
    return rows;
  }
  async function prepare(plan,role,parent,id,body){
    const op=catalog.get(plan.actions[role]);
    const path=role==='create'?plan.path:plan.detail;
    const params={};
    if(path.includes('{'+plan.owner+'}'))params['path_'+plan.owner]=locator(parent);
    if(role!=='create')params['path_'+plan.key]=locator(id);
    const url=origin+path.replace('{'+plan.owner+'}',parent).replace('{'+plan.key+'}',id);
    const modes=body?[{bodyMode:'json',body:JSON.stringify(body)},fields(op,body,plan.variant)]:[{}];
    for(const mode of modes){
      for(const version of plan.writable?[1,1.1]:[1.1]){
        const [pv]=await invoke(op.id,{...params,...mode},'preview',version);
        check(pv.request.method===op.method&&pv.request.url===url&&same(pv.request.body,plan.guard==='credentialBatch'&&body?{...body,passphrase:'[REDACTED]'}:body)&&
          !Object.keys(pv.request.query??{}).length,'preview mismatch '+op.id);
      }
    }
    return {op,params:{...params,...modes[role==='update'?1:0],['confirm_'+op.id]:true}};
  }
  async function inspect(record){
    const plan=plans.find(p=>p.actions.create===record.create);
    check(plan&&record.org===org&&record.origin===origin&&uuid(record.parent)
      &&(plan.scope!=='orgs'||record.parent===org)
      &&(record.id===undefined||uuid(record.id)),'journal scope');
    const rows=await list(plan,record.parent);
    return {baselineRestored:snapshot(rows)===record.baseline,
      idPresent:!!record.id&&rows.some(x=>x.id===record.id),
      matchingNames:rows.filter(x=>[record.marker,record.marker+'-b'].includes(x.name)).length};
  }
  async function lifecycle(create,parent=org,children,observe){
    const plan=plans.find(p=>p.actions.create===create);
    check(!halted&&plan&&!plan.marker&&!['emptyBatch','credentialBatch'].includes(plan.guard)&&approved.includes(create),'not approved');
    check(plan.scope==='orgs'?parent===org:active.has(parent),'unowned parent');
    check(!children||['parent','emptyMap'].includes(plan.guard),'not a parent');
    const {actions}=plan;
    const marker='n8n-l14-'+randomUUID().replaceAll('-','').slice(0,16);
    const body=JSON.parse(JSON.stringify(plan.fields),(_,v)=>v==='$uuid'?randomUUID():
      v==='$hostname'?marker+'.invalid':v==='$marker'?marker:v);
    const changed={...body,name:marker+'-b'};
    const baseline=await list(plan,parent);
    const record={origin,org,create,parent,marker,baseline:snapshot(baseline)};
    let revision,stage='baseline';
    const note=(phase)=>{stage=phase;ledger.append({...record,revision,phase});report(create,phase);};
    const owner=row=>row?.[plan.owner]===parent&&(!row.org_id||row.org_id===org);
    const match=(row,expected)=>owner(row)&&row.id===record.id&&row.name===expected.name;
    const verifyPayload=(row,expected)=>check(Object.entries(expected).every(([k,v])=>same(row[k],v)||
      (v===false&&row[k]===undefined&&k==='aeroscout_forwarding')),'payload mismatch');
    async function verify(expected){
      const rows=await list(plan,parent);
      const others=rows.filter(x=>x.id!==record.id);
      check(snapshot(others)===record.baseline&&!others.some(x=>[marker,changed.name].includes(x.name)),'baseline drift');
      if(!expected)return;
      check(match(rows.find(x=>x.id===record.id),expected),'list target');
      const [row,...extra]=await get(actions.read,{['path_'+plan.key]:locator(record.id),
        ...(plan.detail.includes('{'+plan.owner+'}')&&{['path_'+plan.owner]:locator(parent)})});
      check(!extra.length&&match(row,expected),'detail identity');
      check(revision===undefined||row.modified_time===revision,'revision drift');
      verifyPayload(row,expected);
      if(plan.guard==='emptyMap')check(!row.mapstack_id&&!row.url&&!row.thumbnail_url&&
        ['geofences','wayfinding_path','sitesurvey_path','wall_path','wayfinding'].every(k=>
          row[k]==null||row[k]===false||(typeof row[k]==='object'&&!Object.keys(row[k]).length)),'map has attachments');
      revision=row.modified_time;
      return row;
    }
    async function dispatch(prepared,phase){
      if(plan.scope==='sites')await active.get(parent)();
      note(phase+'-pending');
      const rows=await invoke(prepared.op.id,prepared.params,'request');
      if(phase!=='delete'){
        check(rows.length===1&&uuid(rows[0]?.id)&&owner(rows[0]),'write identity');
        if(phase==='create'){
          check(!baseline.some(x=>x.id===rows[0].id)&&rows[0].name===marker,'not new');
          record.id=rows[0].id;
        }else check(match(rows[0],changed),'update identity');
        revision=rows[0].modified_time;
      }
      note(phase+'-ack');
    }
    try{
      if(plan.guard==='emptyMap')check(!baseline.length,'nonempty map list');
      check(!baseline.some(x=>[marker,changed.name].includes(x.name)),'marker collision');
      const creation=await prepare(plan,'create',parent,null,body);
      await guard({plan,org,parent,body,changed,get,phase:'create'});
      await verify();
      await dispatch(creation,'create');
      const update=await prepare(plan,'update',parent,record.id,changed);
      await guard({plan,org,parent,body,changed,get,id:record.id,phase:'update'});
      await verify(body);
      await dispatch(update,'update');
      await verify(changed);
      note('verified');
      if(observe)await observe(record.id);
      if(children){
        active.set(record.id,Object.assign(()=>verify(changed),{parent,kind:plan.guard}));
        try{await children(record.id);}finally{active.delete(record.id);}
      }
      check(!halted,'child unresolved');
      const removal=await prepare(plan,'remove',parent,record.id);
      await guard({plan,org,parent,body,changed,get,id:record.id,phase:'delete'});
      await verify(changed);
      await dispatch(removal,'delete');
      const state=await inspect(record);
      check(state.baselineRestored&&!state.idPresent&&!state.matchingNames,'cleanup incomplete');
      note('restored');
    }catch(error){
      halted=true;
      const failedAt=stage;
      let state;
      try{state=await inspect(record);}catch{state={unverified:true};}
      ledger.append({...record,revision,phase:'halted',failedAt,...state});
      report(create,'halted',failedAt,state);
      throw error;
    }
  }
  // Only for explicitly approved lab groups. Sizes are supplied by the test transport.
  async function batch(create,parent=org,credential=false){
    const plan=plans.find(p=>p.actions.create===create);
    check(!halted&&plan?.guard===(credential?'credentialBatch':'emptyBatch')&&approved.includes(create),'not approved');
    check(plan.scope==='orgs'?parent===org:active.has(parent),'unowned parent');
    let pending=false;
    const owned=[],marker='n8n-l25-'+randomUUID().replaceAll('-','').slice(0,14);
    const expiry=credential?Math.floor(Date.now()/1000)+plan.fields.expire_time:undefined;
    const note=(phase,t={})=>{
      ledger.append({org,origin,create,parent,marker,phase,expiry,...t});
      report(create,phase);
    };
    const vacant=v=>v==null||v===false||v===''||(typeof v==='object'&&
      (!Object.keys(v).length||(!Array.isArray(v)&&v.enabled===false)));
    const match=(row,t)=>row?.id===t.id&&uuid(row.id)&&row.name===t.name&&row[plan.owner]===parent&&
      (!credential||(row.ssid===marker&&row.expire_time===expiry))&&
      (!row.org_id||row.org_id===org)&&(plan.scope==='sites'||row.site_id==null||
        (row.site_id==='00000000-0000-0000-0000-000000000000'&&(
          (plan.zeroSiteWhenOrg&&row.for_site===false)||
          (credential&&plan.nilSiteEvidence==='scopedExpiry'&&row.for_site===false&&
           row.org_id===org&&Number.isFinite(row.modified_time)))))&&
      (row.for_site==null||row.for_site===(plan.scope==='sites'))&&
      plan.inactive.every(k=>vacant(row[k]))&&(t.revision===undefined||row.modified_time===t.revision);
    async function read(version=1.1,size,limit,order){
      const [r,...rest]=await invoke(plan.actions.list,{...(credential&&{apiFilters:{ssid:marker}}),['path_'+plan.owner]:locator(parent),
        outputMode:'full',returnAll:limit===undefined,resultLimit:limit??10},'request',version,size);
      const n=limit??owned.length;
      check(!rest.length&&r?.complete===(limit===undefined)&&r.data?.length===n&&
        r.pages?.length===(size?Math.ceil(n/size):1)&&r.pages.every((page,i)=>{
          const h=page.headers;
          return page.statusCode===200&&Number(h['x-page-page'])===i+1&&
            Number(h['x-page-limit'])===(size??100)&&Number(h['x-page-total'])===owned.length;
        }),'batch paging evidence');
      check(new Set(r.data.map(x=>x.id)).size===n&&r.data.every((x,i)=>
        owned.some(t=>match(x,t))&&(!order||x.id===order[i])),'batch membership');
      return r.data.map(x=>x.id);
    }
    async function detail(t){
      const rows=await get(plan.actions.read,{['path_'+plan.owner]:locator(parent),['path_'+plan.key]:locator(t.id)});
      check(rows.length===1&&match(rows[0],t),'batch detail');
      t.revision=rows[0].modified_time;
    }
    async function write(role,t,name){
      const body=name?{name,...(credential&&{ssid:marker,passphrase:randomUUID(),expire_time:expiry,
        notify_on_create_or_edit:false,notify_expiry:false})}:undefined;
      const prepared=await prepare(plan,role,parent,t.id,body);
      if(plan.scope==='sites')await active.get(parent)();
      await guard({plan,org,parent,get,phase:role,targets:owned.map(x=>({...x})),marker});
      await read();
      if(t.id)await detail(t);
      note(role+'-pending',{...t,nextName:name});
      pending=true;
      const rows=await invoke(prepared.op.id,prepared.params,'request');
      if(role==='remove')owned.pop();
      else{
        const expected={name,id:t.id??rows[0]?.id};
        if(role==='create'&&rows.length===1&&uuid(expected.id)&&rows[0].name===name)
          note('identity-received',{...expected,revision:rows[0].modified_time});
        check(rows.length===1&&match(rows[0],expected)&&
          (role!=='create'||!owned.some(x=>x.id===expected.id)),'batch acknowledgement');
        Object.assign(t,expected,{revision:rows[0].modified_time});
        if(role==='create')owned.push(t);
      }
      note(role+'-ack',t);
      pending=false;
      if(role!=='remove')await detail(t);
    }
    try{
      if(credential)note('scope');
      await read();
      note('baseline');
      for(let i=1;i<=3;i++)await write('create',{},marker+'-'+i);
      await write('update',owned[0],marker+'-1-b');
      for(const version of [1,1.1]){
        const order=await read(version);
        for(const size of [1,2])await read(version,size,undefined,order);
        await read(version,1,2,order);
        note('pagination-'+version);
      }
    }catch(error){
      halted=true;
      note('halted');
      throw error;
    }finally{
      try{
        const unresolved=pending;
        while(owned.length)await write('remove',owned.at(-1));
        await read();
        note(unresolved?'reconciled-empty':'restored');
      }catch(error){halted=true;note('reconcile');throw error;}
    }
  }
  async function continuation(create,site,map){
    const plan=plans.find(p=>p.actions.create===create);
    check(!halted&&plan?.marker&&approved.includes(create),'not approved');
    const rename=!!plan.writable;
    if(rename)check(approved.includes(plan.actions.update)&&plan.campaign>=27,'rename not approved');
    const local=plan.scope==='sites',parent=local?site:org;
    if(local||plan.derived||plan.requiresSite)check(active.has(site),'unowned site');
    if(plan.needsMap)check(active.get(map)?.kind==='emptyMap'&&active.get(map).parent===site,'unowned map');
    const {actions,marker:key}=plan,owned=[];
    const base=await list(plan,parent);
    check(base.length===plan.baseline,'unexpected baseline');
    const original=snapshot(base);
    const group='n8n-l'+(plan.campaign??26)+'-'+randomUUID().replaceAll('-','').slice(0,14);
    function note(phase,t={},extra={}){
      ledger.append({org,origin,create,parent,group,baseline:original,phase,id:t.id,marker:t.marker,revision:t.revision,...extra});
      report(create,phase);
    }
    const match=(row,t)=>row?.id===t.id&&matchesFilter(plan,row)&&uuid(row.id)&&row[key]===t.marker&&row[plan.owner]===parent&&
      (!row.org_id||row.org_id===org)&&(row.for_site==null||row.for_site===local)&&
      (t.revision===undefined||row.modified_time===t.revision);
    async function inventory(){
      const rows=await list(plan,parent);
      if(plan.requiresSite)check(same(rows.filter(x=>base.some(b=>b.id===x.id)),base),'template assignments');
      check(rows.length===base.length+owned.length&&
        snapshot(rows.filter(x=>!owned.some(t=>t.id===x.id)))===original&&
        owned.every(t=>rows.some(x=>match(x,t))),'collection drift');
      return rows;
    }
    async function detail(t,version=1.1){
      const params={['path_'+plan.owner]:locator(parent),['path_'+plan.key]:locator(t.id)};
      const rows=version===1?await invoke(actions.read,params,'request',version):await get(actions.read,params);
      const row=rows[0];
      check(rows.length===1&&match(row,t),'detail drift');
      check(Object.entries(t.body).every(([k,v])=>same(row[k],v)||
        (k==='aeroscout_forwarding'&&v===false&&row[k]===undefined)),'configuration drift');
      if(plan.campaign>=28){
        check(row.org_id===org&&Number.isFinite(row.modified_time)&&
          (local||!row.site_id||row.site_id==='00000000-0000-0000-0000-000000000000'),'pilot ownership');
        if(plan.needsMap)check(!row.map_id||row.map_id===map||row.map_id==='00000000-0000-0000-0000-000000000000','foreign map');
        if(plan.guard==='detachedTunnel')checkDetached(row);
        if(plan.observation){
          const tag=row[plan.observation.generatedId];
          check(!row.map_id&&(!t.config||same(row,t.config)),'asset binding');
          checkGeneratedId(plan.observation,tag,t.tag);
          t.config=row;
        }
        t.mapped=row.map_id===map;
      }
      if(plan.campaign===27)checkGuardedRow(plan,row,{...t.body,name:t.seed},site);
      if(rename){
        const {modified_time,name,...settings}=row;
        check(Number.isFinite(modified_time)&&(!t.settings||same(settings,t.settings)),'rename configuration drift');
        t.settings=settings;
      }
      if(plan.guard==='emptyMap')check(!row.mapstack_id&&!row.url&&!row.thumbnail_url&&
        ['geofences','wayfinding_path','sitesurvey_path','wall_path','wayfinding'].every(k=>
          !row[k]||(typeof row[k]==='object'&&!Object.keys(row[k]).length)),'map attachment');
      t.revision=row.modified_time;
    }
    async function mutate(role,t){
      const adding=role==='create',updating=role==='update';
      const changed=updating?renameBody(plan,t.body):undefined;
      const prepared=await prepare(plan,role,parent,t.id,adding?t.body:changed);
      if(local||plan.derived||plan.requiresSite)await active.get(site)();
      if(plan.needsMap){
        const floor=await active.get(map)();
        if(plan.mapInput)check(t.body.vertices.every(p=>p.x>=0&&p.x<floor.width&&p.y>=0&&p.y<floor.height),'polygon bounds');
      }
      if(plan.campaign>=28)checkPilotBody(plan,{...t.body,name:t.seed},t.seed,map);
      await guard({plan,org,parent,id:t.id,body:{...t.body,name:t.seed},changed:changed??t.body,get,phase:role,site,targets:owned});
      await inventory();
      if(!adding)await detail(t);
      note(role+'-pending',t,updating?{nextName:changed.name}:{});
      let rows;
      try{rows=await invoke(prepared.op.id,prepared.params,'request');}
      catch(e){
        if(!adding||!(plan.campaign>=28)||!e.rejectedPilot||owned.length)throw e;
        await inventory();
        note('rejected',t,{status:e.rejectedPilot});
        return false;
      }
      if(adding){
        const row=rows[0];t.id=row?.id;
        check(rows.length===1&&match(row,t)&&![...owned,...base].some(x=>x.id===t.id),'creation identity');
        if(plan.observation)t.tag=row[plan.observation.generatedId];
        t.revision=row.modified_time;owned.push(t);
      }else if(updating){
        t.marker=changed.name;
        t.body={...t.body,name:t.marker};
        t.revision=rows[0]?.modified_time;
        t.config=undefined;
        check(rows.length===1&&match(rows[0],t),'rename identity');
      }else owned.pop();
      note(role+'-ack',t);
      if(adding||updating)await detail(t);
      if(updating){
        await detail(t,1);
        await inventory();
        note('verified',t);
      }
    }
    async function probe(id,owner,derived=false){
      const scope={...(plan.filters&&{apiFilters:plan.filters}),['path_'+owner]:locator(derived?site:parent)};
      const baseline=derived?await get(id,scope):await inventory();
      if(derived){
        check(baseline.every(x=>owned.some(t=>t.id===x.id&&t.marker===x.name)&&
          (!x.org_id||x.org_id===org)&&(!x.site_id||x.site_id===site||x.site_id==='00000000-0000-0000-0000-000000000000')),'foreign derived row');
        if(baseline.length<3){note('derived-partial',{},{count:baseline.length});return;}
      }
      const ids=baseline.map(x=>x.id);
      check(new Set(ids).size===ids.length&&ids.length>=3,'duplicate rows');
      for(const version of [1,1.1]){
        for(const [size,limit] of [[1],[2],[1,2]]){
          const [r,...extra]=await invoke(id,{...scope,outputMode:'full',returnAll:!limit,resultLimit:limit??10},'request',version,size);
          check(!extra.length,'extra response');
          verifyPages(r,ids,size,limit);
          if(plan.campaign>=27)check(r.data.every(x=>matchesFilter(plan,x)&&x.org_id===org),'page filter');
        }
        note((derived?'derived-':'pagination-')+version,{},{count:ids.length});
      }
    }
    async function observe(t){
      const {stats}=plan;
      if(!stats)return;
      const params={path_site_id:locator(site)};
      const rows=await get(stats.list,params);
      if(!rows.length){note('stats-empty',t);return;}
      check(rows.length===1&&statMatches(rows[0],t,site,org),'statistics ownership');
      const path={...params,['path_'+plan.key]:locator(t.id)};
      for(const version of [1,1.1]){
        const data=await invoke(stats.read,path,'request',version);
        check(data.length===1&&statMatches(data[0],t,site,org),'statistics mismatch');
      }
      note('stats-verified',t);
    }
    note('baseline');
    let pending=false;
    try{
      for(let i=1;i<=(rename?1:3);i++){
        const marker=group+'-'+i;
        const body=plan.campaign>=28?pilotBody(plan,marker,map):JSON.parse(JSON.stringify(plan.fields),(_,v)=>v==='$uuid'?randomUUID():
          v==='$site'?site:v==='$hostname'?marker+'.invalid':v==='$marker'?marker:v);
        check(!base.some(x=>x[key]===marker),'collision');
        pending=true;
        const t={marker,body,seed:marker};
        const result=await mutate('create',t);pending=false;
        if(result===false)return;
        if(plan.needsMap&&!t.mapped){note('unmapped',t);return;}
        if(rename){
          check(!base.some(x=>x[key]===marker+'-b'),'rename collision');
          await mutate('update',t);
          await observe(t);
          return;
        }
      }
      await probe(actions.list,plan.owner);
      if(plan.derived)await probe(plan.derived,'site_id',true);
    }catch(error){note('halted');throw error;}
    finally{
      try{
        while(owned.length)await mutate('remove',owned.at(-1));
        await inventory();
        if(plan.campaign>=27)await guard({plan,org,parent,body:{},changed:{},get,phase:'restored',site,targets:owned});
        if(plan.derived)check(!(await get(plan.derived,{path_site_id:locator(site)})).length,'derived cleanup');
        note(pending?'reconciled-empty':'restored');
      }catch(error){halted=true;note('reconcile');throw error;}
    }
  }
  return {lifecycle,inspect,get,batch,continuation};
}
module.exports={createRunner,journal,snapshot,fields};

// Dependency semantics cannot be inferred from identical string or UUID types.
// Only call with a verified complete site baseline and the lab's scoped reader.
function labGuard(org,sites,{assignmentRules}={}){
  check(sites.length>0&&sites.every(s=>uuid(s.id)&&s.org_id===org)&&
    new Set(sites.map(s=>s.id)).size===sites.length,'site baseline');
  const original=snapshot(sites),dependencies=new Map();
  async function guard({plan,parent,body,changed,get,id,phase,site:target,targets=[]}){
    check(!(await get('getOrgInventory')).length,'device inventory');
    const all=await get('listOrgSites');
    const site=plan.guard==='parent'?id:plan.requiresSite?target:plan.scope==='sites'?parent:undefined;
    check(snapshot(all.filter(s=>s.id!==site))===original,'site assignments');
    if(site){
      const current=all.filter(s=>s.id===site);
      check(current.length===1&&current[0].org_id===org&&!current[0].sitegroup_ids?.length&&
        !Object.entries(current[0]).some(([key,value])=>key.endsWith('template_id')&&value),'site bound');
    }
    const needles=[id===site?undefined:id,body.name,changed.name].filter(Boolean);
    async function scan(action,scope,empty=false,inherited=false){
      const rows=await get(action,scope?{path_site_id:locator(scope)}:{});
      check(rows.every(r=>uuid(r.id)&&r.org_id===org&&(!scope||!r.site_id||r.site_id===scope||(inherited&&r.site_id==='00000000-0000-0000-0000-000000000000'))),'dependency ownership '+action);
      check(!empty||!rows.length,'unexpected children '+action);
      // A full configuration digest cannot be compared to an identity snapshot.
      const key=(plan.campaign===27?'full:':'identity:')+action+':'+(scope??'org');
      const hash=plan.campaign===27?digest([...rows].sort((a,b)=>a.id.localeCompare(b.id))):snapshot(rows);
      if(dependencies.has(key))check(dependencies.get(key)===hash,'dependency drift '+action);
      dependencies.set(key,hash);
      const serialized=JSON.stringify(rows);
      check(!needles.some(n=>serialized.includes(n)),'new binding '+action);
      return rows;
    }
    if(plan.campaign>=27){
      const rules=await assignmentRules(org);
      check(Array.isArray(rules)&&!rules.length,'assignment rules');
      if(plan.campaign===27&&phase!=='restored')checkGuardedBody(plan,body,site);
    }
    switch(plan.guard){
      case 'detachedTunnel':{
        await scan('listOrgMxEdges',undefined,true);
        await scan('listOrgMxEdgeClusters',undefined,true);
        const wlan=async(scope,action)=>{
          const rows=await scan(action,scope,false,!!scope);
          check(rows.every(x=>!x.mxtunnel_id&&!x.mxtunnel_ids?.length&&!x.mxtunnel_name),'WLAN tunnel');
        };
        await wlan(undefined,'listOrgWlans');
        for(const s of sites)for(const action of ['listSiteWlans','listSiteWlansDerived'])await wlan(s.id,action);
        break;
      }
      case 'polygon':
        await scan('listSiteDevices',site,true);
        await scan('listSiteRssiZones',site,true);
        break;
      case 'syntheticBeacon':
      case 'syntheticAsset':{
        const beacon=plan.guard==='syntheticBeacon';
        const [license,...extra]=await get('getOrgLicensesSummary');
        check(license&&!extra.length&&['summary','entitled'].every(k=>license[k]&&Object.keys(license[k]).length===0),'license usage');
        const period={apiFilters:{duration:'1d'}};
        check(!(await get('searchOrgAssets',period)).length,'recent BLE observations');
        checkConfigurationStats(plan,targets,await get('listOrgAssetsStats',period));
        await scan('listOrgAssetFilters',undefined,true);
        if(site)await scan('listSiteAssetFilters',site,true);
        for(const s of sites){
          for(const action of ['listSiteAssets','listSiteBeacons','listSiteVBeacons'])await scan(action,s.id,true);
        }
        if(site){
          await scan('listSiteVBeacons',site,true);
          await scan(beacon?'listSiteAssets':'listSiteBeacons',site,true);
        }
        const assets=await get('listOrgAssets');
        check(assets.every(r=>!beacon&&r.org_id===org&&targets.some(t=>t.id===r.id&&t.body.mac===r.mac&&t.marker===r.name&&same(t.config,r))),'foreign asset');
        if(phase==='create')check(!targets.some(t=>beacon?t.body.ibeacon_uuid===body.ibeacon_uuid:t.body.mac===body.mac),'duplicate BLE identity');
        break;
      }
      case 'hostnameMatch':
        await scan('listOrgNacRules',undefined,true);
        break;
      case 'unusedZone':
        await scan('listOrgZonePolicies',undefined,true);
        await scan('listOrgGatewayTemplates');
        await scan('listOrgNetworks');
        for(const s of sites)await scan('listSiteNetworksDerived',s.id,false,true);
        break;
      case 'unusedAp':
        await scan('listOrgTemplates');
        await scan('listOrgWlans');
        break;
      case 'siteOnly':
        check(uuid(site)&&!sites.some(s=>s.id===site),'unowned target');
        await scan('listOrgWlans');
        await scan('listSiteWlans',site,true);
        for(const s of all)await scan('listSiteWlansDerived',s.id,false,true);
        break;
      case 'parent':
        if(site){
          for(const action of ['listSiteMaps','listSiteMapStacks','listSiteAssetFilters','listSiteWxTags','listSiteWlans'])
            await scan(action,site,true);
          const rules=await scan('listSiteWxRules',site);
          check(rules.length<=1&&!rules.some(r=>r.src_wxtags?.length||r.dst_wxtags?.length),'site rules');
        }
        break;
      case 'emptyMap':
        check(body.type==='image'&&[body.width,body.height,body.ppm].every(x=>Number.isFinite(x)&&x>0)
          &&Object.keys(body).every(k=>['type','name','width','height','ppm'].includes(k)),'map payload');
        for(const action of ['listSiteDevices','listSiteMapStacks','listSiteZones','listSiteRssiZones','listSiteAssets','listSiteBeacons','listSiteVBeacons'])
          await scan(action,parent,true);
        break;
      case 'disabledWlan':{
        check(body.enabled===false&&/^n8n-l26-[a-f0-9]{14}-[123]$/.test(body.ssid)&&Object.keys(body).length===2,'WLAN payload');
        const other=[...await get('listOrgWlans'),...await get('listSiteWlansDerived',{path_site_id:locator(parent)})];
        check(other.every(x=>x.org_id===org&&typeof x.ssid==='string'&&!x.ssid.includes('{{')&&
          ((uuid(id)&&x.id===id)||x.ssid.toLowerCase()!==body.ssid)),'SSID collision');
        break;
      }
      case 'emptyStack':await scan('listSiteMaps',parent,true);break;
      case 'disabled':check(body.disabled===true&&body.aeroscout_forwarding===false&&uuid(body.ibeacon_uuid),'filter');break;
      case 'unusedTag':
        check(body.type==='match'&&body.match==='hostname'&&same(body.values,[body.name+'.invalid']),'tag');
        for(const a of ['listOrgWxRules','listOrgWlans'])await scan(a);
        for(const s of site?[{id:site}]:all)for(const a of ['listSiteWxRules','listSiteWlans'])await scan(a,s.id);
        break;
      case 'unusedProfile':
        for(const a of ['listOrgServicePolicies','listOrgGatewayTemplates'])await scan(a);
        for(const s of all)await scan('listSiteServicePoliciesDerived',s.id);
        break;
      case 'unassigned':{
        await scan('listOrgSiteTemplates');
        const rules=await assignmentRules?.(org);
        check(Array.isArray(rules)&&rules.length===0&&!needles.some(n=>JSON.stringify(all).includes(n)),'assignment rules unverified');
        break;
      }
      default:throw Error('unknown guard');
    }
  }
  return guard;
}
module.exports.labGuard=labGuard;

// Resolve assignment surfaces only for reviewed dependency semantics.
function batchGuard(org,sites){
  const siteGuard=labGuard(org,sites);
  return async ctx=>{
    const {plan,targets,marker,get,parent}=ctx;
    if(plan.guard==='parent')return siteGuard(ctx);
    check(['emptyBatch','credentialBatch'].includes(plan.guard)&&ctx.org===org,'batch guard');
    const current=await get('listOrgSites');
    check(snapshot(current.filter(x=>x.id!==parent))===snapshot(sites)&&
      current.every(x=>x.org_id===org)&&current.length===sites.length+Number(plan.scope==='sites'),'site drift');
    if(plan.scope==='sites'){
      const site=current.find(x=>x.id===parent);
      check(site&&!site.sitegroup_ids?.length&&!Object.entries(site).some(([k,v])=>k.endsWith('template_id')&&v),'bound parent');
    }
    const needles=[marker,...targets.map(t=>t.id)];
    const unused=rows=>check(!needles.some(n=>JSON.stringify(rows).includes(n)),'new binding');
    unused(current);
    const scan=async(id,site)=>{
      const rows=await get(id,site?{path_site_id:locator(site)}:{});
      check(rows.every(x=>x.org_id===org&&(!site||!x.site_id||x.site_id===site)),'dependency ownership');
      unused(rows);
    };
    if(plan.isolation==='unusedSsid'){
      check(plan.guard==='credentialBatch'&&/^n8n-l25-[a-f0-9]{14}$/.test(marker),'credential scope');
      async function unusedSsid(id,site){
        const rows=await get(id,site?{path_site_id:locator(site)}:{});
        check(rows.every(x=>x.org_id===org&&typeof x.ssid==='string'&&x.ssid.length&&
          !x.ssid.includes('{{')&&x.ssid.toLowerCase()!==marker),'SSID collision or unknown');
      }
      await unusedSsid('listOrgWlans');
      for(const site of current)for(const id of ['listSiteWlans','listSiteWlansDerived'])await unusedSsid(id,site.id);
    }else if(plan.isolation==='audit')await scan('listOrgSiteTemplates');
    else if(plan.isolation==='edge'){
      check(!(await get('listOrgMxEdges',{apiFilters:{for_site:'any'}})).length,'edge inventory');
      await scan('listOrgMxTunnels');
    }else if(plan.isolation==='tunnel'){
      for(const id of ['listOrgWlans','listOrgWxRules'])await scan(id);
      for(const site of plan.scope==='sites'?[parent]:sites.map(x=>x.id))
        for(const id of ['listSiteWlans','listSiteWxRules'])await scan(id,site);
    }else throw Error('unknown isolation');
    check(!(await get('getOrgInventory')).length,'device inventory');
  };
}
module.exports.batchGuard=batchGuard;

// Live lab only. Key material exists in this closure and the outbound transport,
// never in workflow definitions, previews, execution results or journal entries.
function credentialTransport(){
  const {randomBytes}=require('node:crypto');
  const keys=new Map(),sent=new Set(),owned=new Set();
  async function send(http,request,plan,event,action){
    const {marker,expiry,parent,origin}=event;
    const role=Object.keys(plan.actions).find(k=>plan.actions[k]===action);
    const method={create:'POST',update:'PUT',remove:'DELETE',read:'GET',list:'GET'}[role];
    check(plan.guard==='credentialBatch'&&origin==='https://api.gc1.mist.com'&&
      event.create===plan.actions.create&&uuid(event.org)&&uuid(parent)&&
      (plan.scope==='orgs'?parent===event.org:parent!==event.org)&&/^n8n-l25-[a-f0-9]{14}$/.test(marker)&&
      method&&request.method===method,'credential transport scope');
    const base=origin+plan.path.replace('{'+plan.owner+'}',parent);
    const q=request.qs??{},body=request.body;
    if(role==='list'){
      check(request.url===base&&q.ssid===marker&&Object.keys(q).sort().join()==='limit,page,ssid'&&
        Number.isSafeInteger(q.page)&&q.page>0&&Number.isSafeInteger(q.limit)&&q.limit>0&&q.limit<=100,'filtered list only');
    }else{
      check(!Object.keys(q).length&&(role==='create'?request.url===base:
        uuid(event.id)&&owned.has(event.id)&&request.url===base+'/'+event.id),'single target only');
    }
    if(method!=='GET'){
      const key=role+':'+(role==='create'?event.nextName:event.id);
      check(event.phase===role+'-pending'&&!sent.has(key),'unconfirmed or repeated mutation');
      if(role!=='remove'){
        const now=Math.floor(Date.now()/1000),index=role==='update'?1:Number(event.nextName?.slice(-1));
        check(Number.isSafeInteger(expiry)&&expiry>now+60&&expiry<=now+1800&&[1,2,3].includes(index)&&
          event.nextName===marker+'-'+index+(role==='update'?'-b':'')&&uuid(body?.passphrase)&&
          same(body,{name:event.nextName,ssid:marker,passphrase:body.passphrase,expire_time:expiry,
            notify_on_create_or_edit:false,notify_expiry:false}),'unsafe key parameters');
        if(role==='create')keys.set(index,randomBytes(32).toString('hex').slice(0,48));
        check(keys.has(index),'missing ephemeral key');
        request={...request,body:{...body,passphrase:keys.get(index)}};
      }else check(body===undefined,'delete body');
      sent.add(key);
    }else check(body===undefined,'read body');
    let r;
    try{r=await http(request);}catch{throw Error('Credential transport interrupted');}
    const headers=Object.fromEntries(Object.entries(r.headers??{}).filter(([k,v])=>
      /^x-page-(limit|page|total)$/i.test(k)&&/^\d+$/.test(String(v))));
    const project=x=>{
      check(x?.ssid===marker&&[1,2,3,'1-b'].some(i=>x.name===marker+'-'+i)&&uuid(x.id),'foreign key row');
      const result={id:x.id,name:x.name,ssid:marker};
      if(role==='create'&&x.name===event.nextName&&x[plan.owner]===parent)owned.add(x.id);
      for(const k of ['org_id','site_id'])if(x[k]!=null){check(uuid(x[k]),'invalid owner');result[k]=x[k];}
      if(x.for_site!==undefined){
        check(x.for_site===(plan.scope==='sites'),'unexpected scope flag');
        result.for_site=x.for_site;
      }
      for(const k of ['modified_time','expire_time'])if(Number.isFinite(x[k]))result[k]=x[k];
      for(const k of plan.inactive)if(x[k]&&(!Array.isArray(x[k])||x[k].length))result[k]=true;
      return result;
    };
    const data=r.statusCode!==200||role==='remove'?{}:Array.isArray(r.body)?r.body.map(project):project(r.body);
    return {statusCode:r.statusCode,headers,body:data};
  }
  return {send,clear:()=>keys.clear()};
}
module.exports.credentialTransport=credentialTransport;

function verifyPages(r,ids,size,limit){
  const n=limit??ids.length;
  check(r.complete===!limit&&r.pages.length===Math.ceil(n/size)&&
    r.pages.every(({statusCode,headers:h},i)=>statusCode===200&&h['x-page-limit']===String(size)&&
      h['x-page-page']===String(i+1)&&h['x-page-total']===String(ids.length))&&
    same(r.data.map(x=>x.id),ids.slice(0,n)),'pagination evidence');
}
module.exports.verifyPages=verifyPages;

// An organization profile may be observed while the driver owns one extra site.
// Preserve the original baseline for all other lifecycle operations.
function continuationGuard(org,sites,assignmentRules){
  const standard=labGuard(org,sites,{assignmentRules});
  let profiles;
  return async ctx=>{
    if(ctx.plan.guard==='parent'&&ctx.phase==='create'){
      const rules=await assignmentRules(org);
      check(Array.isArray(rules)&&!rules.length,'automatic site assignment');
    }
    if(!ctx.plan.derived)return standard(ctx);
    const all=await ctx.get('listOrgSites');
    check(uuid(ctx.site)&&all.length===sites.length+1&&all.some(x=>x.id===ctx.site&&x.org_id===org)&&
      snapshot(all.filter(x=>x.id!==ctx.site))===snapshot(sites),'profile site scope');
    profiles??=labGuard(org,all);
    return profiles(ctx);
  };
}
module.exports.continuationGuard=continuationGuard;

function matchesFilter(plan,row){
  return Object.entries(plan.filters??{}).every(([key,v])=>row[key]===v);
}
function checkGuardedBody(plan,body,site){
  const {name}=body;
  check(/^n8n-l27-[a-f0-9]{14}-[123]$/.test(name),'invalid marker');
  const expected={
    hostnameMatch:{name,type:'match',match:'hostname',values:[name+'.invalid']},
    unusedZone:{name},unusedAp:{name,type:'ap'},siteOnly:{name,applies:{site_ids:[site]}},
  };
  check(same(expected[plan.guard],body)&&(plan.guard!=='siteOnly'||uuid(site)),'unsafe configuration');
}
function checkGuardedRow(plan,row,body,site){
  checkGuardedBody(plan,body,site);
  check(Number.isFinite(row.modified_time)&&(!row.site_id||row.site_id==='00000000-0000-0000-0000-000000000000'),'revision or site');
  const inactive={
    hostnameMatch:['allow_usermac_override','match_all','egress_vlan_names','gbp_tag','nacportal_id','radius_attrs','radius_group','radius_vendor_attrs','session_timeout','username_attr','vlan'],
    siteOnly:['deviceprofile_ids','exceptions','filter_by_deviceprofile'],
    unusedAp:['device_ids','macs','site_ids','sitegroup_ids','applies'],
    unusedZone:[],
  };
  for(const key of inactive[plan.guard]){
    const v=row[key];
    check(!v||(typeof v==='object'&&!Object.keys(v).length),'unexpected binding');
  }
}
module.exports.checkGuardedRow=checkGuardedRow;

function pilotBody(plan,marker,map,identity=randomUUID()){
  const body=JSON.parse(JSON.stringify(plan.fields),(_,v)=>v==='$marker'?marker:v==='$map'?map:
    v==='$uuid'?identity:v==='$mac'?'02'+digest(marker).slice(0,10):v);
  const offset=(Number(marker.at(-1))-1)*100;
  if(plan.guard==='polygon')for(const point of body.vertices)point.x+=offset;
  if(plan.guard==='syntheticBeacon')body.x+=offset;
  return body;
}
function checkPilotBody(plan,body,name,map){
  check(/^n8n-l2[89]-[a-f0-9]{14}-[123]$/.test(name)&&name.startsWith('n8n-l'+plan.campaign+'-'),'pilot marker');
  const x=20+(Number(name.at(-1))-1)*100;
  const expected={
    detachedTunnel:{name},
    syntheticAsset:{name,mac:'02'+digest(name).slice(0,10)},
    polygon:{name,...(plan.mapInput&&{[plan.mapInput]:map}),vertices:[{x,y:20},{x:x+40,y:20},{x:x+40,y:60},{x,y:60}]},
    syntheticBeacon:{name,type:'ibeacon',ibeacon_uuid:body.ibeacon_uuid,ibeacon_major:1,ibeacon_minor:1,map_id:map,x,y:20},
  };
  check(same(expected[plan.guard],body)&&(!plan.needsMap||uuid(map))&&
    (plan.guard!=='syntheticBeacon'||uuid(body.ibeacon_uuid)),'unsafe pilot');
}
function checkDetached(row){
  check(['anchor_mxtunnel_ids','cluster_ids','mxcluster_ids','vlan_ids'].every(k=>row[k]==null||
    (Array.isArray(row[k])&&!row[k].length))&&!row.ipsec?.enabled&&!row.auto_preemption?.enabled&&
    !row.for_site&&!row.for_mgmt,'attached tunnel');
}
module.exports.pilotBody=pilotBody;
module.exports.checkPilotBody=checkPilotBody;
module.exports.checkDetached=checkDetached;

// A statistics list may include owned configuration before a single observation.
// Only the reviewed manufacturer label may differ from the verified detail.
function checkConfigurationStats(plan,targets,rows){
  const seen=new Set();
  for(const row of rows){
    const t=targets.find(x=>x.id===row.id);
    check(plan.observation&&t?.config&&!seen.has(row.id),'unowned BLE statistic');
    const config={...row};
    delete config[plan.observation.metadata];
    check(same(config,t.config),'BLE observation or drift');
    seen.add(row.id);
  }
}
module.exports.checkConfigurationStats=checkConfigurationStats;

// Read-only evidence. Never use a server-generated tag as the asset path ID.
function checkGeneratedId(policy,value,ack){
  check((value==null||uuid(value)||(typeof value==='string'&&value.length===36&&
    /^[0-9a-f-]+$/.test(value)&&same(value.split('-').map(x=>x.length),policy.opaqueSegments)))&&(ack==null||ack===value),'generated identity changed');
}
module.exports.checkGeneratedId=checkGeneratedId;

function renameBody(plan,body){
  const keys=Object.keys(plan.fields).filter(k=>k!==plan.mapInput);
  check(plan.marker==='name'&&same(keys,plan.writable)&&same(Object.keys(body).sort(),Object.keys(plan.fields).sort())&&
    /^n8n-l2[789]-[a-f0-9]{14}-1$/.test(body.name),'invalid rename');
  return {...Object.fromEntries(keys.map(k=>[k,body[k]])),name:body.name+'-b'};
}
function statMatches(row,t,site,org){
  return row?.id===t.id&&row.name===t.marker&&(!row.site_id||row.site_id===site)&&(!row.org_id||row.org_id===org)&&
    (t.body.mac?row.mac===t.body.mac:uuid(t.body.map_id)&&row.map_id===t.body.map_id);
}
module.exports.renameBody=renameBody;
module.exports.statMatches=statMatches;

async function probeSystemEvents(plans,org,site,invoke,now=Math.floor(Date.now()/1000)){
  check(uuid(org)&&uuid(site)&&org!==site&&Number.isSafeInteger(now)&&now>60,'event scope');
  const apiFilters={start:String(now-60),end:String(now)};
  const evidence=[];
  for(const {id,key} of plans){
    check(['site_id','org_id'].includes(key),'event owner');
    for(const version of [1,1.1]){
      const [r,...rest]=await invoke(id,{['path_'+key]:locator(key==='site_id'?site:org),
        apiFilters,outputMode:'full',returnAll:false,resultLimit:1},'request',version);
      check(!rest.length&&r.pages?.length===1&&r.pages[0].statusCode===200&&
        Array.isArray(r.data)&&r.data.length<=1,'unbounded event response');
      evidence.push({id,version,count:r.data.length,complete:r.complete===true});
    }
  }
  return evidence;
}
module.exports.probeSystemEvents=probeSystemEvents;
