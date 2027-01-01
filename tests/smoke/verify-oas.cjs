// Run both in the installed n8n container and the local behaviour suite.
const assert = require('node:assert/strict');
const { sample } = require('./verify-conditions.cjs');
async function verifyOas(node, catalog, payloads, NodeHelpers) {
  const credential = { cloud:'api.eu.mist.com',token:'SYNTHETIC_TOKEN_NEVER_VALID' };
  const id = '50000000-0000-4000-8000-000000000221';
  const locator = value=>({ __rl:true,mode:'id',value });
  const calls = [];
  async function run(op, fields, version) {
    let params = { scope:op.scope,resource:op.resource,operation:op.id,...fields };
    const step = { typeVersion:version ?? 1.1, name:op.id, parameters:params };
    if (version) {
      const normalize = (p, defaults)=>NodeHelpers.getNodeParameters(node.description.properties,p,defaults,false,step,node.description);
      params = normalize(JSON.parse(JSON.stringify(normalize(params,false))),true);
      step.parameters = params;
    }
    const [[row]] = await node.execute.call({
      getNode:()=>step,getInputData:()=>[{ json:{} }],getCredentials:async()=>credential,
      getNodeParameter:(name,_,fallback)=>params[name] ?? fallback,continueOnFail:()=>false,
      helpers:{
        assertBinaryData:()=>({ fileName:'synthetic.csv',mimeType:'text/csv' }),
        getBinaryDataBuffer:async()=>Buffer.from('synthetic'),
        prepareBinaryData:async bytes=>({ data:bytes.toString() }),
        httpRequest:async req=>{
        calls.push(req);
        const body = op.api.series ? { start:1,end:2,interval:1,page:1,limit:1,rt:['1970-01-01T00:00:01Z'],
          ...(op.path.includes('/marvisclient/')?{avg_cpu:[1]}:{results:[1]}) }
          : op.api.pagination==='nested' ? { page:1,total:1,limit:1,start:1,end:2,interval:1,results:[{site_id:id,'ap-availability':1}] }
          : op.api.response==='binary'?Buffer.from('test'):op.api.response==='array'?[{ok:true}]
          : op.api.response==='results'?{results:[{ok:true}],total:1,page:1}:{ok:true};
        return { statusCode:200,headers:{},body };
      } }
    });
    return row.json;
  }
  for (const op of catalog.operations) {
    const params={ executionMode:'preview',previewOutput:'both' };
    for(const p of op.parameters.filter(p=>p.required)) {
      const schema=p.schema;
      params[p.in+'_'+p.name] = p.semantic?.rule==='scope'||schema.format==='uuid'? id :
        schema.pattern ? '020000000001' : schema.enum?.[0] ?? (schema.type==='integer' ? schema.minimum ?? 1 : 'x'.repeat(schema.minLength||1));
    }
    if (op.parameters.some(p=>p.semantic?.rule==='target')) params.queryParameters={ mac:'020000000001' };
    if (op.hasBody) params.body=sample(payloads[op.id][op.contentTypes[0]]);
    const result=await run(op,params);
    assert.equal(result.sentToMist,false,op.id);
    assert.ok(result.mockResponse.length,op.id);
    if (op.api.previewOnly) {
      await assert.rejects(run(op,{...params,executionMode:'request',['confirm_'+op.id]:true}),/Preview only/);
      if (op.hasBody) assert.equal(result.request.body,'[REDACTED]');
    } else {
      const first=calls.length;
      await run(op,{...params,executionMode:'request',resultLimit:1,['confirm_'+op.id]:true});
      assert.equal(calls.length,first+1,op.id);
      assert.equal(calls[first].method,op.method,op.id);
      assert.equal(calls[first].disableFollowRedirect,true);
      assert.equal(new URL(calls[first].url).hostname,credential.cloud);
    }
  }
  assert.equal(calls.length,catalog.operations.filter(o=>!o.api.previewOnly).length);
  console.log('Verified',calls.length,'synthetic action dispatches');
  calls.length=0;
  const action = name=>catalog.operations.find(op=>op.id===name);
  for (const v of [1,1.1]) {
    const flow=action('searchSiteDeviceFlows');
    await run(flow,{ operation:'searchSiteDeviceFlowRecords',executionMode:'request', path_site_id:locator(id),path_device_id:locator(id),
      [v===1?'queryParameters':'apiFilters']:{ src_ip:'192.0.2.1',sort:'-timestamp' } },v);
    assert.ok(calls.at(-1).url.endsWith('/devices/'+id+'/flows/search'));
    assert.equal(calls.at(-1).qs.src_ip,'192.0.2.1');
    assert.equal(calls.at(-1).qs.sort,'-timestamp');
    const linked=action('updateOrgOauthAppAccount');
    const inputs={ path_org_id:locator(id),path_account_id:'saved',path_app_name:'zoom',bodyMode:'fields' };
    const account=await run(linked,{ ...inputs,bodyField_updateOrgOauthAppAccount_account_id:'saved',
      bodyFields_updateOrgOauthAppAccount:{ discard_guest_info:false,max_daily_api_requests:0 } },v);
    assert.deepEqual(account.request.body,{ account_id:'saved',discard_guest_info:false,max_daily_api_requests:0 });
    const alt=await run(linked,{ ...inputs,path_app_name:'infoblox',bodyFields_updateOrgOauthAppAccount_alternate:{ cloud_name:'eu',api_key:'private' } },v);
    assert.deepEqual(alt.request.body,{ cloud_name:'eu',api_key:'[REDACTED]' });
    const tunnel=await run(action('updateSiteSettings'),{ path_site_id:locator(id),bodyMode:'fields',
      bodyFields_updateSiteSettings:{ mxtunnel:{ ap_subnets:['192.0.2.0/24'] } } },v);
    assert.deepEqual(tunnel.request.body.mxtunnel.ap_subnets,['192.0.2.0/24']);
    for (const op of catalog.operations.filter(o=>o.topicRules)) {
      const paths={ path_org_id:locator(id),path_site_id:locator(id),path_webhook_id:locator(id) };
      const rule={ topic:'alarms',action:'permit',matching:{ type:['down'] } };
      const base={ topics:['alarms','audits'],default_action:'block' };
      const expected={ topics:base.topics,rules:{ alarms:[{ action:'accept',matching:rule.matching },{ action:'drop' }],audits:[{ action:'drop' }] } };
      const raw=await run(op,{ ...paths,body:JSON.stringify({ ...base,rules:[rule] }) },v);
      assert.deepEqual(raw.request.body,expected);
      const saved={ entry:[{ topic:rule.topic,_optional:{ action:rule.action,matching:JSON.stringify(rule.matching) } }] };
      const form=await run(op,{ ...paths,bodyMode:'fields',[op.bodyEditor.collection]:{ ...base,rules:saved } },v);
      assert.deepEqual(form.request.body,expected);
      await assert.rejects(run(op,{ ...paths,body:JSON.stringify({ default_action:'block',rules:[rule] }) },v),/Include all webhook topics/);
    }
  }
  console.log('Verified',catalog.operations.length,'offline request and mock pairs, authentication boundaries and saved v1/1.1 workflows');
}
module.exports={ verifyOas };
if (require.main===module) {
  const root='/opt/mist-prototype/dist/nodes/Mist/';
  verifyOas(new (require(root+'Mist.node.js').Mist)(), require(root+'generated/catalog.json'),
    require(root+'generated/payloads.json'),require('n8n-workflow').NodeHelpers).catch(error=>{console.error(error);process.exitCode=1;});
}
