import test from 'node:test';
import assert from 'node:assert/strict';
import spec from '../oas/mist.openapi.json' with { type:'json' };
import policies from '../oas/resource-lookups.json' with { type:'json' };
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import { addPathChains } from '../scripts/path-chains.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';

const credentials = { cloud:'api.eu.mist.com',token:'SYNTHETIC',orgId:'default' };
const id = (n:number) => 'abcd0000-0000-4000-8000-00000000000' + n;
const reply = (body:unknown) => ({ statusCode:200,body,headers:{} });
const definition = (key:string) => catalog.resourceLookups.find(d => d.chain && d.parameter === key) as ResourceLookup;
const inventory = definition('device_mac'), sdk = definition('sdkclient_id');
const inputs = { org_id:'chosen',site_id:id(1),map_id:id(2) };
const site = { id:id(1),org_id:'chosen' }, map = { id:id(2),site_id:id(1),org_id:'chosen' };

test('chain discovery verifies every edge independently of action names and rejects unsafe or unused sources', () => {
  function compile(unsafe = '', rules:object[] = policies.pathPolicies) {
    const operations = catalog.operations.map(o => {
      if (o.id === unsafe) return { ...o,api:{ ...o.api,confirm:true } };
      if (o.lookups?.device_mac === inventory.lookupId || o.lookups?.sdkclient_id === sdk.lookupId)
        return { ...o,id:'new'+o.id,lookups:{} };
      return o;
    });
    const definitions = new Map(catalog.resourceLookups.filter(d => !d.chain).map(d => [d.lookupId,d]));
    const out = new Map();
    addPathChains(spec,{ operations },definitions,(o:any,k:string,d:any) => out.set(o.id,d),rules);
    return out;
  }
  const out = compile();
  assert.equal(out.size,2);
  assert.deepEqual(out.get('newgetMspInventoryByMac').chain,inventory.chain);
  assert.deepEqual(out.get('newupdateSdkClient').chain,sdk.chain);
  assert.equal(compile('',[]).size,1);
  for (const key of ['listMspOrgs','getMspOrg','getOrgInventory']) assert.equal(compile(key).size,1);
  for (const key of ['listOrgSites','getSiteInfo','listSiteMaps','getSiteMap','getSiteSdkStatsByMap'])
    assert.throws(() => compile(key),/Unverified parent chain/);
});

test('MSP membership is verified before inventory, with no credential organization fallback or tenant scan', async () => {
  const msp = { msp_id:'msp',org_id:id(1) };
  const never = async () => assert.fail('Unexpected GET');
  await assert.rejects(searchResource(never,credentials,inventory,{ msp_id:'msp' }),/Select/);
  await assert.rejects(searchResource(never,credentials,inventory,msp,'','unregistered'),/ownership/);
  for (const org of [{ id:id(1) },{ id:id(1),msp_id:'other' },{ id:id(2),msp_id:'msp' }]) {
    const calls:string[] = [];
    await assert.rejects(searchResource(async o => { calls.push(o.url); return reply(org); },credentials,inventory,msp),/ownership/);
    assert.deepEqual(calls,['https://api.eu.mist.com/api/v1/msps/msp/orgs/'+id(1)]);
  }
  let reads = 0;
  const list = await searchResource(async o => {
    if (++reads === 1) return reply({ id:id(1),msp_id:'msp' });
    assert.ok(o.url.endsWith('/orgs/'+id(1)+'/inventory'));
    const row = { org_id:id(1),mac:'AABBCCDDEEFF',magic:'PRIVATE',serial:'PRIVATE',name:'West' };
    return { ...reply([row]),headers:{ 'x-page-page':String(reads-1),'x-page-limit':'1','x-page-total':'2' } };
  },credentials,inventory,msp,'west');
  assert.equal(reads,3);
  assert.deepEqual(list.results,[{ name:'West',value:'aabbccddeeff',description:'aabbccddeeff' }]);
});

test('SDK chain rejects wrong owners and maps before statistics, then projects only map-bound client IDs', async () => {
  for (const responses of [[{ ...site,org_id:'other' }],[site,{ ...map,site_id:id(9) }],
    [site,{ ...map,org_id:'other' }],[site,{ ...map,id:id(9) }],[site,map,[{ map_id:id(9),id:id(3) }]]]) {
    let count = 0;
    await assert.rejects(searchResource(async () => reply(responses[count++]),credentials,sdk,inputs),/ownership/);
    assert.equal(count,responses.length);
  }
  const responses = [site,map,[{ map_id:id(2),uuid:id(9) },{ id:id(6),map_id:null },
    { id:id(4),map_id:id(2),uuid:id(9),name:'Tablet',secret:'PRIVATE' }]];
  const list = await searchResource(async () => reply(responses.shift()),credentials,sdk,inputs);
  assert.deepEqual(list.results,[{ name:'Tablet',value:id(4),description:id(4) }]);
});

test('intermediate list methods are action-bound and reject stale ancestors before any read', async () => {
  const methods = new Mist().methods.listSearch as any;
  const op = catalog.operations.find(o => o.id === 'updateSdkClient')!;
  const params:any = { operation:op.id,resource:op.resource,scope:op.scope,path_org_id:'chosen',allowLiveLookups:true };
  let reads = 0;
  const load = (key:string) => methods[key].call({ getNodeParameter:(k:string,f:unknown) => params[k] ?? f,
    getCredentials:async () => credentials,helpers:{ httpRequest:async () => { reads++; return reply([site]); } } });
  await assert.rejects(load(inventory.chain!.steps[0].method),/belong/);
  const [first,second] = sdk.chain!.steps;
  const { results:[choice] } = await load(first.method);
  params[first.input] = { mode:'list',value:choice.value,cachedResultName:choice.name };
  params.path_org_id = 'changed';
  await assert.rejects(load(second.method),/Parent changed/);
  assert.equal(reads,1);
});
