// Validation only. Inspect private journals locally; return aggregate counts.
const fs=require('node:fs');
const {join}=require('node:path');
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
function check(ok,reason){if(!ok)throw Error('Continuation audit: '+reason);}
function journals(dir,campaign=26){
  check([26,27,28,29].includes(campaign),"campaign");
  try{
    return fs.readdirSync(dir).filter(f=>f.startsWith('live'+campaign+'-')&&f.endsWith('.jsonl')).sort().map(f=>{
      const file=join(dir,f),stat=fs.lstatSync(file);
      check(stat.isFile()&&!(stat.mode&0o077)&&stat.size>0&&stat.size<1000000,'permissions');
      return fs.readFileSync(file,'utf8').trimEnd().split('\n').map(l=>JSON.parse(l));
    });
  }catch{throw Error('Unavailable or unsafe continuation journal');}
}
async function verify({files,plans,org,origin,snapshot,read}){
  check(origin==='https://api.gc1.mist.com'&&uuid(org)&&files.length,'lab');
  const ids=new Set(),groups=new Set(),records={},parentPlan=plans.find(p=>p.guard==='parent');
  const siteHashes=new Set(),baselines=new Map();
  let parents=0,maps=0;
  const pilot=plans.some(p=>p.campaign>=28);
  const mapPlan=plans.find(p=>p.guard==='emptyMap'&&!p.marker);
  function accept(id){
    check(uuid(id)&&!ids.has(id),'identity');
    ids.add(id);
  }
  for(const rows of files){
    check(rows.length&&rows.every(r=>r.origin===origin&&r.org===org&&uuid(r.parent)),'scope');
    const parent=rows.filter(r=>r.create===parentPlan.actions.create);
    let site;
    if(parent.length){
      const events=parent.filter(r=>r.phase!=='halted');
      check(events.map(r=>r.phase).join()==='create-pending,create-ack,update-pending,update-ack,verified,delete-pending,delete-ack,restored','parent lifecycle');
      site=events[1].id;
      accept(site);parents++;
      check(events.every((r,i)=>r.parent===org&&r.baseline===events[0].baseline&&r.marker===events[0].marker&&
        (!i||r.id===site)&&(i<3||r.revision===events[3].revision)),'site drift');
      siteHashes.add(events[0].baseline);
      check(rows.slice(0,5).every(r=>!r.group)&&!rows.slice(rows.indexOf(events[5])).some(r=>r.group),'child lifetime');
    }
    const mapRows=rows.filter(r=>r.create===mapPlan?.actions.create);
    if(mapRows.length){
      const m=mapRows.filter(r=>r.phase!=='halted');
      check(site&&m.map(r=>r.phase).join()==='create-pending,create-ack,update-pending,update-ack,verified,delete-pending,delete-ack,restored','map lifecycle');
      check(m.every((r,i)=>r.parent===site&&r.marker===m[0].marker&&r.baseline===snapshot([])&&
        (!i||r.id===m[1].id)&&(i<3||r.revision===m[3].revision)),'map drift');
      check(rows.indexOf(m[0])>rows.indexOf(parent.find(x=>x.phase==='verified'))&&
        rows.indexOf(m[7])<rows.indexOf(parent.find(x=>x.phase==='delete-pending')),'map lifetime');
      accept(m[1].id);maps++;
    }
    const children=rows.filter(r=>!parent.includes(r)&&!mapRows.includes(r));
    check(children.length,'missing group');
    for(const group of new Set(children.map(r=>r.group))){
      check(/^n8n-l2[6789]-[0-9a-f]{14}$/.test(group)&&!groups.has(group),'marker');
      groups.add(group);
      const events=children.filter(r=>r.group===group),first=events[0];
      const plan=plans.find(p=>p.actions.create===first.create&&p.marker);
      check(plan&&group.startsWith('n8n-l'+(plan.campaign??26)+'-')&&(!(plan.derived||plan.requiresSite)||site)&&events.every(e=>e.create===first.create&&e.baseline===first.baseline&&
        e.parent===(plan.scope==='sites'?site:org)),'owner');
      if(plan.needsMap)check(mapRows.length&&events.every(e=>rows.indexOf(e)>rows.indexOf(mapRows.find(x=>x.phase==='verified'))&&
        rows.indexOf(e)<rows.indexOf(mapRows.find(x=>x.phase==='delete-pending'))),'map scope');
      let i=0,rejected;
      const take=phase=>{check(events[i]?.phase===phase,'expected '+phase);return events[i++];};
      const targets=[];
      take('baseline');
      while(events[i]?.phase==='create-pending'){
        const request=take('create-pending');
        if(plan.campaign>=28&&events[i]?.phase==='rejected'){
          const r=take('rejected');
          check(!targets.length&&r.marker===request.marker&&r.marker===group+'-1'&&[400,403,422].includes(r.status),'rejection');
          rejected=r.status;break;
        }
        const ack=take('create-ack');
        check(ack.marker===request.marker&&ack.marker===group+'-'+(targets.length+1)&&targets.length<3,'intent');
        accept(ack.id);targets.push(ack);
      }
      const id=plan.actions.list;
      const rec=records[id]??={created:0,deleted:0,interrupted:0,paged:0};
      if(baselines.has(id))check(baselines.get(id)===first.baseline,'changed baseline');
      baselines.set(id,first.baseline);
      rec.created+=targets.length;
      if(rejected)rec.rejected=rejected;
      else if(plan.needsMap&&events[i]?.phase==='unmapped'){
        const r=take('unmapped');
        check(targets.length===1&&r.id===targets[0].id&&r.marker===targets[0].marker,'unmapped');
        rec.unmapped=1;
      }else if(events[i]?.phase==='halted'){take('halted');rec.interrupted++;}
      else{
        check(targets.length===3,'group size');
        for(const v of [1,1.1])check(take('pagination-'+v).count===3+plan.baseline,'page count');
        rec.paged++;
        if(plan.derived){
          if(events[i]?.phase==='derived-partial'){
            rec.derivedRows=take('derived-partial').count;
            check([0,1,2].includes(rec.derivedRows),'partial');
          }else{
            for(const v of [1,1.1])check(take('derived-'+v).count===3,'derived');
            rec.derivedRows=3;
          }
        }
      }
      if(plan.campaign>=28&&events[i]?.phase==='reconcile'){
        check(rec.interrupted&&targets.length===1&&events[i-1].phase==='halted','recovery');
        take('reconcile');
      }
      let resumed=false;
      for(const t of targets.reverse()){
        if(plan.campaign>=28&&events[i]?.phase==='reconcile'){
          check(!resumed&&rec.paged&&events[i-1].phase==='remove-ack','cleanup recovery');
          take('reconcile');resumed=true;
        }
        for(const phase of ['remove-pending','remove-ack']){
          const r=take(phase);
          check(r.id===t.id&&r.marker===t.marker&&r.revision===t.revision,'deletion');
        }
        rec.deleted++;
      }
      take('restored');
      check(i===events.length,'trailing records');
    }
  }
  check(siteHashes.size===1&&plans.filter(p=>p.marker).every(p=>{const r=records[p.actions.list];return r?.paged||(pilot&&(r?.rejected||r?.unmapped));}),'missing evidence');
  for(const version of [1,1.1]){
    const sites=await read(parentPlan.actions.list,version);
    check(sites.length===6&&sites.every(x=>x.org_id===org&&!ids.has(x.id))&&siteHashes.has(snapshot(sites)),'site snapshot');
    check(!(await read('getOrgInventory',version)).length,'devices');
    for(const p of plans.filter(p=>p.marker&&p.scope==='orgs')){
      const rows=await read(p.actions.list,version,p.filters);
      check(rows.length===p.baseline&&rows.every(x=>x.org_id===org&&!ids.has(x.id)&&Object.entries(p.filters??{}).every(([k,v])=>x[k]===v))&&
        snapshot(rows)===baselines.get(p.actions.list),'collection drift');
    }
  }
  return {journals:files.length,parents,...(pilot&&{maps}),records};
}
module.exports={verify,journals};
