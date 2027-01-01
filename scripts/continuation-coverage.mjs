import {continuationPlans,guardedPlans,pilotPlans,mappedPlans} from './crud-plan.mjs';

// Historical observations are separate from discovery, authorization and runtime policy.
export function continuationCoverage(spec,catalog,rules,previous,evidence,campaign=26){
  const phase='LIVE-'+campaign;
  const guarded=campaign===27,mapped=campaign===29,pilot=campaign===28||mapped;
  const file=mapped?'mapped-coverage':pilot?'pilot-coverage':guarded?'guarded-coverage':'continuation-coverage';
  const check=ok=>{if(!ok)throw Error('Inconsistent '+phase+' evidence');};
  check(pilot||guarded||campaign===26);
  const plans=(mapped?mappedPlans:pilot?pilotPlans:guarded?guardedPlans:continuationPlans)(spec,catalog,rules);
  const {journals,parents,records}=evidence;
  check(Number.isSafeInteger(parents)&&parents>=1&&Number.isSafeInteger(journals)&&journals>=parents&&
    Object.keys(records).length===plans.length);
  if(pilot)check(Number.isSafeInteger(evidence.maps)&&evidence.maps>=plans.filter(p=>p.needsMap).length&&evidence.maps<=parents);
  const results=new Map();
  let created=0,deleted=0;
  for(const plan of plans){
    const id=plan.actions.list,r=records[id];
    check(r&&Object.keys(r).every(k=>['created','deleted','interrupted','paged',...(plan.derived?['derivedRows']:[]),...(pilot?['rejected','unmapped']:[])].includes(k))&&
      Object.values(r).every(n=>Number.isSafeInteger(n)&&n>=0)&&r.created===r.deleted&&Number.isInteger(r.created)&&Number.isInteger(r.interrupted));
    const rejected=pilot&&[400,403,422].includes(r.rejected),unmapped=pilot&&plan.guard==='polygon'&&r.unmapped===1;
    check((!('rejected' in r)||rejected)&&(!('unmapped' in r)||unmapped)&&!(unmapped&&rejected));
    check(r.paged===(rejected||unmapped?0:1)&&r.created>=3*r.paged+Number(unmapped)&&
      r.created<=3*(r.paged+r.interrupted)+Number(unmapped));
    created+=r.created;deleted+=r.deleted;
    results.set(id,{rows:r.paged?3+plan.baseline:Number(unmapped),derived:false,
      ...(rejected&&{status:'Pilot rejected (HTTP '+r.rejected+')'}),...(unmapped&&{status:'Map association unverified'})});
    if(plan.derived){
      check([0,1,2,3].includes(r.derivedRows));
      results.set(plan.derived,{rows:r.derivedRows,derived:true,profileSource:id});
    }
  }
  const operations=previous.operations.map(p=>{
    const current=results.get(p.id);
    if(!current)return p;
    check(p.source&&!p.multiPage&&p.livePassed);
    results.delete(p.id);
    return {...p,prior:p.status,source:phase,status:current.rows>=3?'Multi-page':'Partial visibility',
      multiPage:current.rows>=3,...current};
  });
  check(!results.size);
  const multiPage=operations.filter(o=>o.multiPage).length;
  const counts={...previous.counts,multiPage,remaining:previous.counts.dedicated-multiPage};
  const report={version:spec.info.version,counts,journals,parents,...(pilot&&{maps:evidence.maps}),created,deleted,records,operations};
  const markdown=['# '+phase+' continuation coverage','',
    'OAS '+report.version+' · '+multiPage+' of '+counts.total+' candidates demonstrated live continuation. Of '+counts.dedicated+' dedicated checks, '+counts.remaining+' still lack populated multi-page evidence.','',
    'The lab added '+created+' temporary configuration records'+(pilot?', '+evidence.maps+' blank map'+(evidence.maps===1?'':'s'):'')+' and '+parents+' disposable site'+(parents===1?'':'s')+'. All were individually removed. Both saved versions compared ordered IDs at sizes 1 and 2, then the first two IDs in Limit mode at size 1.','',
    '| Collection | Previous evidence | Rows | Source | Current evidence |',
    '| --- | --- | ---: | --- | --- |',
    ...operations.filter(o=>o.source===phase).map(o=>'| '+[o.id,o.prior,o.rows,o.profileSource??'Direct',o.status].join(' | ')+' |'),
    '', '## Dedicated checks still awaiting continuation','',
    ...operations.filter(o=>o.source&&!o.multiPage).map(o=>'- '+o.id+' — '+o.status),
    '', mapped?'See [methodology and cleanup](lab-methods.md), [previous coverage](pilot-coverage.md) and [all operations](../generated/mapped-coverage.json).':pilot?'See [methodology and cleanup](lab-methods.md), [previous coverage](guarded-coverage.md) and [all operations](../generated/pilot-coverage.json).':guarded?'See [methodology and cleanup](lab-methods.md), [previous coverage](continuation-coverage.md) and [all operations](../generated/guarded-coverage.json).':'See [methodology and cleanup](lab-methods.md), [previous coverage](cleanup-coverage.md) and [all operations](../generated/continuation-coverage.json).'];
  return {['docs/'+file+'.md']:markdown.join('\n')+'\n',['generated/'+file+'.json']:JSON.stringify(report,null,2)+'\n'};
}
