// Validation only. Run inside the lab process. Never return journal rows or scoped identifiers.
const fs=require('node:fs');
const {join}=require('node:path');
const {isDeepStrictEqual:same}=require('node:util');
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
function check(ok,reason){if(!ok)throw Error('Cleanup verification failed: '+reason);}
function journals(dir){
  try{
    const names=fs.readdirSync(dir).filter(f=>/^live25-.*\.jsonl$/.test(f)).sort();
    return names.map(name=>{
      const file=join(dir,name),stat=fs.lstatSync(file);
      check(stat.isFile()&&!(stat.mode&0o077)&&stat.size>0&&stat.size<1000000,'journal permissions');
      return fs.readFileSync(file,'utf8').trimEnd().split('\n').map(line=>JSON.parse(line));
    });
  }catch{throw Error('Unavailable, unsafe or malformed cleanup journal');}
}

function reconcile(files,plans,org,origin){
  check(uuid(org)&&origin==='https://api.gc1.mist.com'&&files.length,'lab scope');
  const index=new Map(plans.map(p=>[p.actions.create,p]));
  const totals={},identities=new Set(),markers=new Set(),ssids=[],baselines=new Set();
  for(const plan of plans)totals[plan.actions.list]={groups:0,created:0,updated:0,deleted:0,interrupted:0,paged:0};
  for(const rows of files){
    check(rows.length,'empty journal');
    const groups=new Map();
    for(const [pos,r] of rows.entries()){
      check(r.org===org&&r.origin===origin&&index.has(r.create)&&uuid(r.parent)&&
        !Object.keys(r).some(k=>/token|passphrase|secret|body|password/i.test(k)),'journal scope');
      if(!groups.has(r.marker))groups.set(r.marker,[]);
      groups.get(r.marker).push({...r,pos});
    }
    const parents=new Map(),children=new Set();
    for(const [marker,events] of groups){
      const first=events[0],plan=index.get(first.create),parent=plan.guard==='parent';
      const credential=plan.guard==='credentialBatch',t=totals[plan.actions.list];
      check(!markers.has(marker)&&(parent?/^n8n-l14-[a-f0-9]{16}$/:/^n8n-l25-[a-f0-9]{14}$/).test(marker),'marker');
      markers.add(marker);
      check(events.every(e=>e.create===first.create&&e.parent===first.parent&&e.expiry===first.expiry)&&
        (!credential||Number.isSafeInteger(first.expiry)),'group drift');
      if(plan.scope==='orgs')check(first.parent===org,'organization');
      else{
        const site=parents.get(first.parent);
        check(site&&!children.has(first.parent)&&site.start<first.pos&&site.end>events.at(-1).pos,'child lifetime');
        children.add(first.parent);
      }
      t.groups++;
      let i=0;
      const at=phase=>events[i]?.phase===phase;
      function take(phase){
        check(at(phase),'phase '+phase);
        return events[i++];
      }
      function claim(id){
        check(uuid(id)&&!identities.has(id),'duplicate or missing identity');
        identities.add(id);t.created++;
      }
      const interrupted=events.some(r=>r.phase==='halted');
      if(interrupted)t.interrupted++;
      if(parent){
        take('create-pending');
        const record=take('create-ack');
        claim(record.id);
        take('update-pending');take('update-ack');t.updated++;
        const verified=take('verified');
        if(interrupted)take('halted');
        const removal=take('delete-pending');
        take('delete-ack');take('restored');t.deleted++;
        check(/^[a-f0-9]{64}$/.test(first.baseline)&&events.every((e,n)=>e.baseline===first.baseline&&
          (!n||e.id===record.id))&&events.slice(3).every(e=>e.revision===verified.revision),'site evidence');
        baselines.add(first.baseline);
        parents.set(record.id,{start:verified.pos,end:removal.pos});
      }else{
        if(credential){
          take('scope');
          if(plan.scope==='orgs')ssids.push(marker);
        }
        take('baseline');
        const targets=[];
        let recovered=false;
        while(at('create-pending')){
          const intent=take('create-pending');
          check(targets.length<3&&intent.nextName===marker+'-'+(targets.length+1),'creation intent');
          const candidate=at('identity-received')?take('identity-received'):null;
          if(at('halted')){
            take('halted');take('reconcile');
            const receipt=at('recovered-identity')?take('recovered-identity'):events[i];
            check(at('remove-pending')&&(receipt.name??receipt.nextName)===intent.nextName,'recovery evidence');
            if(candidate)check(candidate.id===receipt.id&&candidate.revision===receipt.revision,'candidate drift');
            claim(receipt.id);
            targets.push({...receipt,name:intent.nextName});
            recovered=true;
            break;
          }
          const ack=take('create-ack');
          check(ack.name===intent.nextName&&(!candidate||(candidate.id===ack.id&&candidate.name===ack.name&&
            candidate.revision===ack.revision)),'creation evidence');
          claim(ack.id);targets.push(ack);
        }
        if(!recovered){
          check(targets.length===3,'group size');
          const before=take('update-pending'),after=take('update-ack'),initial=targets[0];
          check(before.id===initial.id&&before.name===initial.name&&before.revision===initial.revision&&
            after.id===initial.id&&after.name===before.nextName&&after.name===initial.name+'-b','rename');
          targets[0]=after;t.updated++;
          if(interrupted)take('halted');
          else{take('pagination-1');take('pagination-1.1');t.paged++;}
        }
        for(const target of targets.reverse()){
          for(const phase of ['remove-pending','remove-ack']){
            const e=take(phase);
            check(e.id===target.id&&(e.name??e.nextName)===target.name&&e.revision===target.revision,'deletion evidence');
          }
          t.deleted++;
        }
        take('restored');
      }
      check(i===events.length,'trailing events');
    }
    check(parents.size===children.size,'missing child');
  }
  check(baselines.size===1&&plans.every(p=>p.guard==='parent'?totals[p.actions.list].groups:
    totals[p.actions.list].paged>0),'incomplete campaign');
  return {totals,ssids,baseline:[...baselines][0]};
}

async function verify({files,plans,org,origin,snapshot,invoke,expected}){
  const {totals,ssids,baseline}=reconcile(files,plans,org,origin);
  const versions=[1,1.1],parent=plans.find(p=>p.guard==='parent');
  check(expected?.journals===files.length&&same(expected.totals,totals)&&same(expected.versions,versions)&&expected.sites===6,'campaign drift');
  let reads=0;
  for(const version of versions){
    async function read(id,limit,apiFilters={}){
      const [r,...extra]=await invoke(id,{outputMode:'full',returnAll:false,resultLimit:limit,apiFilters},version);
      const page=r?.pages?.[0],h=page?.headers;
      check(!extra.length&&r?.complete===true&&Array.isArray(r.data)&&r.pages?.length===1&&page.statusCode===200&&
        h?.['x-page-page']==='1'&&h['x-page-limit']===String(limit)&&h['x-page-total']===String(r.data.length),'read evidence');
      reads++;return r.data;
    }
    const sites=await read(parent.actions.list,10);
    check(sites.length===6&&sites.every(s=>uuid(s.id)&&s.org_id===org)&&snapshot(sites)===baseline,'site baseline');
    for(const id of ['getOrgInventory','listOrgMxEdges'])
      check(!(await read(id,1,id==='listOrgMxEdges'?{for_site:'any'}:{})).length,'inventory drift');
    for(const p of plans.filter(x=>x.scope==='orgs'&&x!==parent)){
      const filters=p.guard==='credentialBatch'?ssids.map(ssid=>({ssid})):[{}];
      check(filters.length,'missing filters');
      for(const filter of filters)check(!(await read(p.actions.list,1,filter)).length,'remaining rows');
    }
  }
  check(reads===expected.reads,'read count');
  return {journals:files.length,sites:6,versions,reads,totals};
}
module.exports={journals,verify};
