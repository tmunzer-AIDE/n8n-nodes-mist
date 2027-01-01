import test from 'node:test';
import assert from 'node:assert/strict';
import { executeApi, MistApiError } from '../lib/api.ts';
import { compileErrors } from '../scripts/error-contracts.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import contracts from '../nodes/Mist/generated/errors.json' with { type: 'json' };

const credentials = { cloud: 'api.eu.mist.com', token: 'SYNTHETIC_PRIVATE' };
const op = (id: string) => catalog.operations.find(o => o.id === id)!;
async function fail(id: string, statusCode: number, body: unknown, headers = {}) {
  const operation = op(id);
  let calls = 0;
  try {
    await executeApi(async () => {
      calls++;
      return { statusCode, body, headers };
    }, credentials, { method: operation.method, url: 'https://api.eu.mist.com/api/v1/test', query: {} },
    operation.api, { confirmed: true, sleep: async () => {} });
  } catch (error) {
    assert.ok(error instanceof MistApiError);
    assert.ok(error.diagnostics);
    assert.equal(error.diagnostics.attempts, calls);
    assert.equal(error.diagnostics.operationId, id);
    assert.doesNotMatch(JSON.stringify(error) + error.message, /PRIVATE|malicious/);
    return error.diagnostics;
  }
  assert.fail('Expected API failure');
}

test('every generated operation has status-specific error contracts and only reviewed exceptions', async () => {
  assert.equal(Object.keys(contracts.operations).length, catalog.operations.length);
  assert.equal(Object.values(contracts.operations).flatMap(o => Object.values(o.statuses)).length, 5461);
  for (const { id, api } of catalog.operations) {
    assert.equal(api.operationId, id);
    if (api.previewOnly) continue;
    const diagnostic = await fail(id, 400, { detail: 'malicious', reason: credentials.token });
    assert.equal(diagnostic.statusCode, 400);
    assert.equal(diagnostic.attempts, 1);
  }
  const spec = { components: { schemas: { example: { type: 'object', properties: {
    detail: { type: 'string' }, reason: { type: 'string', writeOnly: true },
  } } } }, paths: { '/test': { get: { responses: { 400: { content: { 'application/json': {
    schema: { $ref: '#/components/schemas/example' }, examples: { known: { value: { detail: 'Bad setting', reason: 'sensitive' } } },
  } } } } } } } };
  const subset = { operations: [{ id: 'renamed', path: '/test', method: 'GET', parameters: [] }] };
  const { profiles } = compileErrors(spec, subset).contracts;
  assert.deepEqual(profiles[0].keys, ['detail']);
  assert.deepEqual(profiles[0].phrases, { detail: ['Bad setting'] });
  assert.throws(() => compileErrors(spec, subset, { unused: 'inventoryCounts' }), /Unused/);
  assert.throws(() => compileErrors(spec, subset, { example: 'inventoryCounts' }), /Incompatible/);
});

test('project only recognized fields and known reasons from the active error schema', async () => {
  const webhook = await fail('createOrgWebhook', 400, { detail: 'invalid field: assetfilter_ids',
    reason: 'contains duplicate uuids', other: 'PRIVATE' }, { 'X-Request-ID': 'req-123' });
  assert.equal(webhook.field, 'assetfilter_ids');
  assert.equal(webhook.reason, 'contains duplicate uuids');
  assert.equal(webhook.requestId, 'req-123');
  assert.equal((await fail('createSiteWlan', 400, { detail: 'ssid: This field is required.' })).field, 'ssid');
  assert.equal((await fail('createSiteWlan', 400, { detail: 'invalid field: acct_servers.host' })).field, 'acct_servers.host');
  const unrelated = await fail('getOrg', 400, { detail: 'invalid field: ssid', reason: 'contains duplicate uuids' });
  assert.equal(unrelated.field, undefined);
  assert.equal(unrelated.reason, undefined);
  const parse = await fail('createSiteWlan', 400, { detail: 'JSON parse error - PRIVATE line 5 column 8' });
  assert.equal(parse.reason, 'Invalid JSON at line 5, column 8');
  assert.equal((await fail('createSiteDeviceSnapshot', 400, 'cannot snapshot an offline device')).reason, 'cannot snapshot an offline device');
  assert.equal((await fail('getOrg', 404, { id: 'PRIVATE', detail: 'invalid field: org_id' })).field, undefined);
  assert.equal((await fail('downloadSiteRfdiagRecording', 400, Buffer.from('{"detail":"invalid field: rfdiag_id"}'))).field, 'rfdiag_id');
  for (const id of [credentials.token, 'malicious\nheader', 'malicious://host', 'malicious'.repeat(50)]) {
    assert.equal((await fail('getOrg', 401, '<html>PRIVATE</html>', { 'X-Request-Id': id })).requestId, undefined);
  }
});

test('retain retry evidence, uncertain writes and partial outcomes without echoing claims', async () => {
  const partial = await fail('addOrgInventory', 400, { added: ['PRIVATE'], duplicated: [], error: ['PRIVATE'], reason: ['malicious'] });
  assert.deepEqual(partial.counts, { added: 1, duplicated: 0, rejected: 1 });
  assert.equal(partial.outcome, 'partial');
  assert.equal((await fail('getOrg', 503, {})).attempts, 3);
  assert.equal((await fail('getOrg', 429, {}, { 'Retry-After': '300' })).retryAfterSeconds, 300);
  for (const id of ['createSiteWlan','verifySelfEmail']) {
    const failure = await fail(id, 503, 'PRIVATE');
    assert.equal(failure.outcome, 'unknown');
    assert.equal(failure.attempts, 1);
  }
  assert.equal((await fail('createSiteWlan', 200, [])).outcome, 'unknown');
});

test('HTML 404 discovery requires a safe GET with only documented JSON object errors',()=>{
  const item={id:'renamed',method:'GET',path:'/api/v1/test',requestPath:'/api/v1/corrected',
    parameters:[],api:{confirm:false}};
  const content:any={'application/json':{schema:{type:'object'}}};
  const spec={paths:{[item.path]:{get:{responses:{404:{content}}}}}};
  const compile=(exclude={},op=item)=>compileErrors(spec,{operations:[op]}, {},exclude).contracts.operations.renamed;
  assert.equal(compile().html404Path,item.requestPath);
  assert.equal(compile({renamed:'Reviewed exception'}).html404Path,undefined);
  assert.throws(()=>compile({renamed:' '}),/reason/);
  assert.throws(()=>compile({unused:'Stale'}),/Unused/);
  assert.equal(compile({},{...item,api:{confirm:true}}).html404Path,undefined);
  content['text/html']={schema:{type:'string'}};
  assert.equal(compile().html404Path,undefined);
  assert.throws(()=>compile({renamed:'Stale'}),/Unused/);
});

test('unexpected HTML 404s retain safe context without disclosing markup or changing JSON errors', async()=>{
  const html='\n<!doctype html><html>malicious PRIVATE '+credentials.token+'</html>';
  for(const id of ['countOrgVtepStats','countSiteVtepStats','searchOrgVtepStats','searchSiteVtepStats','listSiteApps','searchSiteFlows']){
    const info=await fail(id,404,html,{'Content-Type':'Text/HTML; charset=utf-8','X-Request-ID':'req-404'});
    assert.equal(info.category,'notFound');
    assert.equal(info.code,'html404');
    assert.equal(info.pathTemplate,op(id).path);
    assert.equal(info.outcome,'rejected');
    assert.equal(info.attempts,1);
    assert.equal(info.requestId,'req-404');
    assert.match(info.action,/proxy routing/);
    assert.equal(info.page,op(id).api.pagination?1:undefined);
  }
  assert.equal((await fail('getOrg',404,Buffer.from(html))).code,'html404');
  assert.equal((await fail('countOrgWanClientEvents',404,html)).pathTemplate,
    '/api/v1/orgs/{org_id}/wan_clients/events/count');
  for(const body of [{id:'PRIVATE'},'', 'Not found','<htmlish>','PRIVATE <html>']){
    const info=await fail('getOrg',404,body,{'content-type':'text/html'});
    assert.equal(info.code,undefined);
    assert.equal(info.category,'notFound');
  }
  assert.equal((await fail('getOrg',404,html,{'Content-Type':'application/json'})).code,undefined);
  assert.equal((await fail('getOrg',403,html)).category,'permission');
  for(const id of ['createSiteWlan','verifySelfEmail'])assert.equal((await fail(id,404,html)).code,undefined);
});

test('HTML on a later page stops without replay and retains the failed page number',async()=>{
  let calls=0;
  await assert.rejects(executeApi(async()=>++calls===1 ?
    {statusCode:200,headers:{},body:{results:[{id:1}],next:'?cursor=PRIVATE'}} :
    {statusCode:404,headers:{'content-type':'text/html'},body:'<html>PRIVATE</html>'},
    credentials,{method:'GET',url:'https://api.eu.mist.com/api/v1/test',query:{}},
    op('searchOrgVtepStats').api,{returnAll:true}), (e:MistApiError)=>{
      assert.equal(e.diagnostics?.page,2);
      assert.equal(e.diagnostics?.code,'html404');
      assert.doesNotMatch(e.message,/PRIVATE/);
      return true;
    });
  assert.equal(calls,2);
});

test('ambiguous 400 discovery follows the documented error shape and rejects stale exclusions',()=>{
  const item={id:'renamed',method:'GET',path:'/test',requestPath:'/corrected',parameters:[
    {in:'query',name:'distinct',schema:{enum:['type']}},
    {in:'path',name:'parent'},
  ]};
  const media:any={'application/json':{schema:{type:'object',properties:{detail:{type:'string'}}}}};
  const spec={paths:{'/test':{get:{responses:{400:{content:media}}}}}};
  const discover=(exclusions={})=>compileErrors(spec,{operations:[item]}, {},{},exclusions).contracts.operations.renamed.badRequest;
  assert.deepEqual(discover(),{method:'GET',path:'/corrected',query:['distinct'],grouping:true});
  assert.equal(discover({renamed:'Reviewed exception'}),undefined);
  assert.throws(()=>discover({renamed:' '}),/reason/);
  assert.throws(()=>discover({missing:'Unused'}),/Unused/);
  media['application/json'].schema.properties.detail.writeOnly=true;
  assert.equal(discover(),undefined);
  assert.throws(()=>discover({renamed:'Obsolete'}),/Unused/);
});

test('ambiguous 400s preserve validation, expose only safe context and never retry',async()=>{
  for(const body of [{details:'unknown'},{detail:'unknown'},{detail:'PRIVATE'}, {}, null, 'malicious']){
    const info=await fail('countSiteWanUsage',400,body,{'X-Request-ID':'safe-400'});
    assert.equal(info.category,'validation');
    assert.equal(info.code,'ambiguous400');
    assert.equal(info.pathTemplate,'/api/v1/sites/{site_id}/wan_usages/count');
    assert.equal(info.requestId,'safe-400');
    assert.equal(info.outcome,'rejected');
    assert.equal(info.attempts,1);
    assert.equal(info.field,undefined);
    assert.match(info.action,/distinct grouping/);
    assert.doesNotMatch(info.action,/unknown|gateway|invalid field/i);
  }
  const action=await fail('createSiteWlan',400,{detail:'PRIVATE'});
  assert.equal(action.code,'ambiguous400');
  assert.match(action.action,/payload fields/);
  assert.match(action.action,/Verify the target state/);
  for(const [id,body] of [
    ['countSiteWanUsage',{detail:'invalid field: distinct'}],
    ['createSiteWlan',{detail:'JSON parse error line 1 column 5'}],
    ['createOrgWebhook',{reason:'contains duplicate uuids'}],
    ['addOrgInventory',{added:['PRIVATE']}],
    ['addOrgInventory',{}],
  ] as const)assert.equal((await fail(id,400,body)).code,undefined);
  assert.equal((await fail('countSiteWanUsage',403,{details:'unknown'})).code,undefined);
});

test('ambiguous 400 query hints use bounded active schema names, never values or unknown keys',async()=>{
  const query={duration:'PRIVATE',distinct:'PRIVATE',limit:3,malicious:'PRIVATE'};
  await assert.rejects(executeApi(async()=>({statusCode:400,headers:{},body:{details:'unknown'}}),
    credentials,{method:'GET',url:'https://api.eu.mist.com/api/v1/sites/PRIVATE/wan_usages/count',query},
    op('countSiteWanUsage').api), (e:MistApiError)=>{
      assert.match(e.message,/distinct, duration, limit/);
      assert.doesNotMatch(e.message+JSON.stringify(e.diagnostics),/PRIVATE|malicious|peer_mac/);
      return true;
    });
  const result=await fail('searchOrgVtepStats',400,{detail:'unknown'});
  assert.equal(result.page,1);
  assert.equal(result.code,'ambiguous400');
});
