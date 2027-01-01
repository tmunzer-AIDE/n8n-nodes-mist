// Reviewed lab scope only. Inputs come from the installed OAS catalog and
// the verified lifecycle callback. This module has no transport or credentials.
const assert=require('node:assert/strict');
const routes={
  usage:['/self/usage'],
  topics:['/const/webhook_topics'],
  site:['/rrm/current','/location/ml/current','/stats/filtered_assets','/stats/analyze_spectrum','/synthetic_test/search','/stats/wxrules'].map(p=>'/sites/{site_id}'+p),
  tag:['/orgs/{org_id}/wxtags/{wxtag_id}/clients'],
};
function discover(operations,group){
  return routes[group].map(route=>{
    const matches=operations.filter(o=>o.path==='/api/v1'+route&&o.method==='GET');
    assert.equal(matches.length,1);
    const [o]=matches;
    assert.ok(o.api&&!o.deprecated&&!o.requestPath&&!o.api.confirm&&!o.api.previewOnly);
    assert.ok(['array','results','object'].includes(o.api.response));
    const paths=o.parameters.filter(p=>p.in==='path');
    assert.deepEqual(paths.map(p=>p.name).sort(),[...route.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort());
    assert.ok(paths.every(p=>p.required&&p.schema.format==='uuid'));
    assert.ok(o.parameters.every(p=>p.in==='path'||(p.in==='query'&&!p.required)));
    const q=new Map(o.parameters.filter(p=>p.in==='query').map(p=>[p.name,p.schema.type]));
    const bounded=q.has('limit');
    assert.ok(!o.api.pagination||bounded&&['page','next'].includes(o.api.pagination));
    if(bounded||q.has('start')||q.has('end')){
      assert.ok(q.get('limit')==='integer'&&q.get('start')==='string'&&q.get('end')==='string');
    }
    return {id:o.id,shape:o.api.response,ruleUsage:route==='/sites/{site_id}/stats/wxrules',paths:paths.map(p=>p.name),bounded,paged:!!o.api.pagination};
  });
}
function parameters(plan,ids,start,end){
  const params={outputMode:'full'};
  for(const name of plan.paths){
    assert.match(ids[name],/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i);
    params['path_'+name]={__rl:true,mode:'id',value:ids[name]};
  }
  if(plan.bounded){
    assert.ok(Number.isSafeInteger(start)&&Number.isSafeInteger(end)&&start>0&&end>start&&end-start<=300);
    const range={start:String(start),end:String(end)};
    if(plan.paged)Object.assign(params,{returnAll:false,resultLimit:1,apiFilters:range});
    else params.queryParameters={...range,limit:1};
  }
  return params;
}
function summarize(group,plan,full,topics=[],rules=[]){
  assert.ok(full.pages?.length===1&&full.pages[0].statusCode===200&&Array.isArray(full.data));
  const rows=full.data;
  const summary={count:rows.length,complete:full.complete===true};
  if(plan.shape==='object')assert.ok(rows.length===1&&rows[0]&&typeof rows[0]==='object'&&!Array.isArray(rows[0]));
  if(group==='usage')assert.ok(['request_limit','requests','seconds'].every(k=>Number.isSafeInteger(rows[0][k])&&rows[0][k]>=0));
  if(group==='topics'){
    const names=new Set(rows.map(r=>r.key));
    assert.ok(names.size===rows.length&&rows.every(r=>typeof r.key==='string'&&r.key));
    summary.matched=topics.filter(key=>names.has(key)).length;
  }
  if(group==='site'||group==='tag'){
    summary.empty=rows.length===0||(plan.shape==='object'&&Object.keys(rows[0]).length===0);
    summary.unexpected=plan.shape!=='object'&&rows.length>0;
    // A site can have a default rule before it has clients. A row is not a flow.
    if(plan.ruleUsage&&rows.length===1){
      const row=rows[0],rule=rules[0];
      summary.singleRule=rules.length===1&&Number.isInteger(row.order)&&row.order===rule.order&&
        ['allow','block'].includes(row.action)&&row.action===rule.action;
      summary.missingCounters=!Object.hasOwn(row,'client_mac')&&!Object.hasOwn(row,'usage');
      summary.noClients=Array.isArray(row.client_mac)&&row.client_mac.length===0;
      summary.noFlows=!!row.usage&&typeof row.usage==='object'&&!Array.isArray(row.usage)&&
        Object.values(row.usage).every(x=>x?.num_flows===0);
      summary.unexpected=!(summary.singleRule&&summary.noClients&&summary.noFlows);
    }
  }
  return summary;
}
module.exports={discover,parameters,summarize};

// Called only inside the verified site/observation callbacks. Stop further
// probes on an unexpected row, but leave guarded cleanup to the CRUD runner.
async function observe({operations,invoke,group,ids,report,topics}){
  const plans=discover(operations,group);
  const start=Math.floor(Date.now()/1000);
  if(group==='site'){
    for(const id of ['countSiteWiredClients','countSiteWirelessClients','countSiteWanClients','countSiteNacClients']){
      const op=operations.find(o=>o.id===id);
      assert.ok(op?.method==='GET'&&!op.api.confirm&&!op.api.previewOnly&&op.api.response==='results'&&
        op.path.startsWith('/api/v1/sites/{site_id}/')&&op.parameters.some(p=>p.in==='query'&&p.name==='limit'));
      const params=parameters({paths:['site_id']},ids);
      const [r]=await invoke(id,{...params,queryParameters:{limit:1,duration:'1m'}},'request');
      if(r.pages?.length!==1||r.pages[0].statusCode!==200||r.data?.length!==0){
        report(id,{blocked:true});
        return false;
      }
    }
  }
  for(const plan of plans){
    const end=Math.floor(Date.now()/1000);
    const params=parameters(plan,ids,Math.max(start,end-120),end);
    let summary;
    try{
      let rules=[];
      if(plan.ruleUsage){
        const list=operations.find(o=>o.path==='/api/v1/sites/{site_id}/wxrules'&&o.method==='GET');
        assert.ok(list&&!list.api.confirm&&!list.api.previewOnly&&list.api.response==='array');
        const [full]=await invoke(list.id,{...params,returnAll:true},'request');
        assert.ok(full.complete&&full.data.every(r=>r.site_id===ids.site_id));
        rules=full.data;
      }
      const [r]=await invoke(plan.id,params,'request');
      summary=summarize(group,plan,r,topics,rules);
    }catch{
      report(plan.id,{failed:true});
      return false;
    }
    report(plan.id,summary);
    if(summary.unexpected||!summary.complete)return false;
  }
  return true;
}
module.exports.observe=observe;
