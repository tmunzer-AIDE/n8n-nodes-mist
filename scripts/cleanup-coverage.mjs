import {batchPlans,credentialPlans,compileCrud} from './crud-plan.mjs';

// Output only. Historical lab evidence must never authorize a request.
function check(ok){if(!ok)throw Error('Inconsistent LIVE-25 coverage evidence');}
const exact=(obj,keys)=>Object.keys(obj).sort().join()===keys.slice().sort().join();
export function cleanupCoverage(spec,catalog,headers,lab,deferred,evidence,csv,rules){
  const plans=[...batchPlans(spec,catalog,rules),...credentialPlans(spec,catalog,rules)];
  const parent=compileCrud(spec,catalog,rules).find(p=>p.guard==='parent');
  const matrix=new Map();
  for(const line of csv.trim().split(/\r?\n/).slice(1)){
    const row=[...line.matchAll(/"((?:[^"]|"")*)"/g)].map(m=>m[1]);
    check(row.length===7&&!matrix.has(row[0]));
    matrix.set(row[0],{passed:row[4].startsWith('Passed'),phase:row[5].match(/^LIVE-\d+E?\b/)?.[0]});
  }
  const {totals,versions,sites,journals,reads}=evidence;
  check(exact(evidence,['totals','versions','sites','journals','reads'])&&journals===7&&sites===6&&
    JSON.stringify(versions)==='[1,1.1]'&&exact(totals,[...plans,parent].map(p=>p.actions.list)));
  const cleanup=[...plans,parent].map(plan=>{
    const id=plan.actions.list,t=totals[id],isParent=plan===parent;
    check(exact(t,['groups','created','updated','deleted','interrupted','paged'])&&
      Object.values(t).every(n=>Number.isSafeInteger(n)&&n>=0)&&t.created===t.deleted&&t.groups>0&&
      t.paged===(isParent?0:1)&&t.updated>=t.paged&&t.updated<=t.groups&&
      (isParent?t.groups===t.created&&t.updated===t.created:
        t.groups===t.paged+t.interrupted&&t.created===3*t.updated+t.groups-t.updated));
    const actions=Object.values(plan.actions);
    check(actions.every(action=>matrix.get(action)?.passed&&(isParent||
      matrix.get(action).phase===(plan.guard==='credentialBatch'?'LIVE-25E':'LIVE-25'))));
    return {id,...t,actions,verification:isParent?'Site snapshot':plan.scope==='sites'?'Empty before parent deletion':
      plan.guard==='credentialBatch'?'Filtered SSID reads':'Empty collection'};
  });
  const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
  const created=sum(cleanup,'created');
  const orgReads=plans.filter(p=>p.scope==='orgs').reduce((n,p)=>n+(p.guard==='credentialBatch'?totals[p.actions.list].groups:1),0);
  check(created===27&&sum(cleanup,'updated')===10&&sum(cleanup,'interrupted')===5&&
    totals[parent.actions.list].created===sum(plans.filter(p=>p.scope==='sites').map(p=>totals[p.actions.list]),'groups')&&
    reads===versions.length*(3+orgReads));
  const history=new Map(lab.operations.map(x=>[x.id,x]));
  const review=new Map(deferred.operations.map(x=>[x.id,x.review]));
  const operations=headers.operations.map(h=>{
    const prior=history.get(h.id),entry=matrix.get(h.id);
    check(entry);
    let status=review.get(h.id),source=null;
    if(prior?.sample){source='LIVE-22';status=prior.result;}
    else if(!prior&&entry.phase==='LIVE-21'){source=entry.phase;status='Headerless empty array';}
    else if(status==='emptyInventory'&&entry.phase==='LIVE-23'){source=entry.phase;status='Empty with headers';}
    else if(h.alternate&&entry.phase==='LIVE-24'){source=entry.phase;status='Multi-page cursor';}
    else if(plans.some(p=>p.actions.list===h.id)){source=entry.phase;status='Multi-page';}
    check(status&&(source?entry.passed:['manual','prerequisite','webhook'].includes(status)));
    return {id:h.id,source,status,livePassed:entry.passed,multiPage:status.startsWith('Multi-page')};
  });
  check(plans.every(p=>operations.some(o=>o.id===p.actions.list&&o.multiPage)));
  const counts={total:operations.length,dedicated:operations.filter(o=>o.source).length,
    multiPage:operations.filter(o=>o.multiPage).length,livePassed:operations.filter(o=>o.livePassed).length,
    ...Object.fromEntries(['manual','prerequisite','webhook'].map(s=>[s,operations.filter(o=>o.status===s).length]))};
  const report={version:headers.version,journals,versions,sites,reads,created,deleted:sum(cleanup,'deleted'),cleanup,counts,operations};
  const markdown=['# LIVE-25F cleanup and pagination coverage','',
    'OAS '+headers.version+' · '+journals+' journals · '+reads+' read-only checks · saved versions '+versions.join(' and '), '',
    'All '+created+' temporary objects have individual deletion evidence, including '+totals[parent.actions.list].created+' disposable sites. The '+sites+' original sites matched the saved snapshot. Device and Mist Edge inventories were empty.','',
    'Interrupted groups include recovered records and their parent when applicable. Site collection evidence predates parent deletion. Current reads cover organization collections only.','',
    '| Collection | Created | Updated | Deleted | Interrupted groups | Cleanup check |',
    '| --- | ---: | ---: | ---: | ---: | --- |',
    ...cleanup.map(r=>'| '+[r.id,r.created,r.updated,r.deleted,r.interrupted,r.verification].join(' | ')+' |'),
    '', '## Cumulative pagination coverage','',
    counts.dedicated+' of '+counts.total+' candidates received dedicated checks. '+counts.multiPage+' demonstrated continuation with populated pages. '+counts.livePassed+' have a successful live read, including historical reads outside the pagination campaigns.','',
    'Remaining cases include '+counts.manual+' manual, '+counts.prerequisite+' requiring prerequisites and '+counts.webhook+' deferred webhook lists. See [cleanup methodology](lab-methods.md) and [the operation matrix](live-09-coverage.csv).','',
    '| Operation | Campaign | Evidence or reason deferred | Successful live read |','| --- | --- | --- | --- |',
    ...operations.map(r=>'| '+[r.id,r.source??'—',r.status,r.livePassed?'Yes':'No'].join(' | ')+' |')].join('\n')+'\n';
  return {'docs/cleanup-coverage.md':markdown,'generated/cleanup-coverage.json':JSON.stringify(report,null,2)+'\n'};
}
