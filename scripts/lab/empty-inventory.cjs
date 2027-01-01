// Lab only. No credentials, network client or authorization are supplied here.
const uuid=v=>typeof v==='string'&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(v);
function check(ok){
  if(!ok)throw Error('Lab inventory or ownership evidence failed');
}
function verifyPage(result,total,limit){
  const first=result?.pages?.[0],h=first?.headers;
  check(result?.complete===true&&Array.isArray(result.data)&&result.data.length===total&&
    result.pages?.length===1&&first?.statusCode===200&&h?.['x-page-page']==='1'&&
    h['x-page-total']===String(total)&&h['x-page-limit']===String(limit));
}
async function checkInventory(plan,org,site,read,returnAll=false){
  check(uuid(org)&&uuid(site)&&plan?.parent&&plan.child&&plan.sites&&
    new Set([plan.parent,plan.child,plan.sites]).size===3&&
    Object.keys(plan.filters??{}).length===1&&Object.values(plan.filters)[0]==='any');
  const sites=await read(plan.sites,{org,limit:100});
  const count=sites?.data?.length;
  check(count>0&&count<=100);
  verifyPage(sites,count,100);
  check(sites.data.every(row=>row.org_id===org&&uuid(row.id))&&
    new Set(sites.data.map(row=>row.id)).size===count&&sites.data.some(row=>row.id===site));
  const inventory=await read(plan.parent,{org,limit:1,filters:{...plan.filters}});
  verifyPage(inventory,0,1);
  const child=await read(plan.child,{site,limit:returnAll?100:1,returnAll});
  verifyPage(child,0,returnAll?100:1);
  return {complete:true,rows:0};
}
module.exports={checkInventory};
