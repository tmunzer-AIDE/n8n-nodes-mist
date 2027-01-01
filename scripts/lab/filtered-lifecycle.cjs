// Validation harness only. No credential, persistence or transport defaults.
const {randomUUID,randomInt}=require('node:crypto');
const {isDeepStrictEqual:same}=require('node:util');
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(x);
function check(ok,reason){if(!ok)throw Error(reason);}
const locator=value=>({__rl:true,mode:'id',value});
function candidates(prefix){
  check(prefix==='00005e0053','address range');
  const label='n8n'+randomUUID().replaceAll('-','').slice(0,16);
  const pool=Array.from({length:254},(_,i)=>prefix+(i+1).toString(16).padStart(2,'0'));
  return [1,2,3].map(i=>({mac:pool.splice(randomInt(pool.length),1)[0],name:label+'-'+i,labels:[label]}));
}

async function lifecycle({plan,org,origin,approved,operations,invoke,guard,ledger,fields,report=()=>{}}){
  check(approved===plan.actions.create&&uuid(org)&&/^https:\/\/api(?:\.[a-z0-9-]+)?\.mist\.com$/.test(origin)&&
    typeof guard==='function'&&typeof ledger?.append==='function','authorization');
  const targets=candidates(plan.prefix),label=targets[0].labels[0],owned=[];
  let uncertain=false;
  const base={path_org_id:locator(org)};
  const note=(phase,t)=>{ledger.append({org,origin,phase,label,...t});report(phase);};
  const action=role=>operations.find(o=>o.id===plan.actions[role]);
  const detail=t=>({...base,['path_'+plan.key]:locator(t.id)});
  const matches=(row,t)=>row?.id===t.id&&uuid(row.id)&&row.mac===t.mac&&row.name===t.name&&
    same(row.labels,[label])&&(!row.org_id||row.org_id===org)&&!row.vlan&&!row.radius_group&&!row.site_ids?.length;
  async function search(filter,version=1.1,size,limit){
    check(filter.mac?targets.some(t=>t.mac===filter.mac)&&Object.keys(filter).length===1:same(filter,{labels:[label]}),'unscoped');
    const [r]=await invoke(plan.actions.search,{...base,apiFilters:filter,outputMode:'full',returnAll:limit===undefined,resultLimit:limit??10},'request',version,size);
    check(r?.complete===(limit===undefined)&&Array.isArray(r.data)&&r.pages?.length&&r.pages.every(p=>p.statusCode===200),'search evidence');
    return r;
  }
  async function exact(t,expected){
    const {data}=await search({mac:t.mac});
    check(expected?data.length===1&&matches(data[0],t):data.length===0,'exact match');
  }
  async function verify(t){
    check(owned.includes(t),'not owned');
    const rows=await invoke(plan.actions.read,detail(t),'request',1.1);
    check(rows.length===1&&matches(rows[0],t)&&
      (t.revision===undefined||rows[0].modified_time===t.revision),'detail mismatch');
    t.revision=rows[0].modified_time;
    await exact(t,true);
  }
  async function write(role,t,body,index){
    const op=action(role),create=role==='create';
    check(op?.api.confirm&&op.method===({create:'POST',update:'PUT',remove:'DELETE'})[role],'confirmation');
    const params=create?base:detail(t);
    const modes=body?[{bodyMode:'json',body:JSON.stringify(body)},fields(op,body)]:[{}];
    const url=origin+(create?plan.path:plan.detail).replace('{org_id}',org).replace('{'+plan.key+'}',t.id);
    for(const mode of modes){
      const [preview]=await invoke(op.id,{...params,...mode},'preview',1.1);
      check(preview.sentToMist===false&&preview.request.method===op.method&&preview.request.url===url&&
        same(preview.request.body,body)&&!Object.keys(preview.request.query).length,'preview mismatch');
    }
    await guard();
    if(create)await exact(t,false);else await verify(t);
    note(role+'-pending',t);
    uncertain=true;
    const [row]=await invoke(op.id,{...params,...modes[index],['confirm_'+op.id]:true},'request',1.1);
    if(create){
      check(uuid(row?.id)&&!owned.some(r=>r.id===row.id),'creation identity');
      t.id=row.id;
    }
    if(body){
      check(matches(row,{...t,...body}),'acknowledgement mismatch');
      t.name=body.name;t.revision=row.modified_time;
    }
    note(role+'-ack',t);
    uncertain=false;
    if(create)owned.push(t);
  }
  await guard();
  note('baseline');
  for(const t of targets)await exact(t,false);
  const group={labels:[label]};
  check(!(await search(group)).data.length,'label collision');
  try{
    for(const t of targets){
      await write('create',t,{mac:t.mac,name:t.name,labels:t.labels},0);
      await verify(t);
    }
    const t=targets[0];
    await write('update',t,{mac:t.mac,name:t.name+'-b',labels:t.labels},1);
    await verify(t);
    for(const version of [1,1.1]){
      const baseline=await search(group,version);
      check(baseline.data.length===3&&owned.every(x=>baseline.data.some(row=>matches(row,x))),'group membership');
      for(const size of [1,2]){
        const r=await search(group,version,size);
        check(r.pages.length===Math.floor(3/size)+1&&r.data.length===3&&r.data.every((x,i)=>matches(x,baseline.data[i])),'continuation');
      }
      const partial=await search(group,version,1,2);
      check(partial.pages.length===2&&partial.data.length===2&&partial.data.every((x,i)=>matches(x,baseline.data[i])),'prefix');
      note('pagination-'+version);
    }
  }finally{
    const unresolved=uncertain;
    for(const t of [...owned].reverse()){
      await write('remove',t,undefined,0);
      await exact(t,false);
      note('absent',t);
    }
    check(!(await search(group)).data.length,'remaining label');
    for(const t of targets)await exact(t,false);
    note(unresolved?'reconciled-empty':'restored');
  }
}
module.exports={candidates,lifecycle};
