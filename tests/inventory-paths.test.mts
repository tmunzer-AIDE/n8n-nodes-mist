import test from 'node:test';
import assert from 'node:assert/strict';
import spec from '../oas/mist.openapi.json' with { type:'json' };
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import policies from '../oas/resource-lookups.json' with { type:'json' };
import { addInventoryPaths } from '../scripts/inventory-paths.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';
import { scopedList } from '../lib/selection-guards.ts';
import { createPreview } from '../lib/preview.ts';

const credentials = { cloud:'api.eu.mist.com',token:'SYNTHETIC',orgId:'default' };
const actions = catalog.operations.filter(o => o.lookups?.fpc0_mac);
const action = (method:string) => actions.find(o => o.method === method)!;
const lookup = (method:string) => catalog.resourceLookups.find(d => d.lookupId === action(method).lookups!.fpc0_mac) as ResourceLookup;
const source = catalog.operations.find(o => o.id === 'getOrgInventory')!;
const standalone = { org_id:'50000000-0000-4000-8000-000000000207',site_id:'site',type:'switch',mac:'0011223344AA',name:'West',magic:'PRIVATE' };
const vc = { ...standalone,mac:'020003000001',vc_mac:'020003000001',chassis_mac:'0011223344BB',name:'East' };

test('inventory discovery uses method, path and verified OAS evidence and rejects stale mappings', () => {
  const compile = (read:any, rules:any = policies.inventoryPaths, input:any = spec) => {
    const operations = [...actions.map(o => ({ ...o,id:'new'+o.method,lookups:{} })),read];
    const defs = new Map();
    const out = new Map();
    addInventoryPaths(input,{operations},defs,(o:any,k:string,d:any) => { defs.set(d.lookupId,d); out.set(o.id,d); },rules);
    return out;
  };
  const out = compile({ ...source,id:'newSource' });
  assert.equal(out.size,3);
  assert.equal(out.get('newPOST').operationId,'newSource');
  assert.equal(out.get('newPOST').reviewed.field,'mac');
  assert.equal(out.get('newGET').reviewed.field,'chassis_mac');
  assert.deepEqual(out.get('newGET'),out.get('newPUT'));
  for (const change of [{ confirm:true },{ response:'results' },{ pagination:undefined }])
    assert.throws(() => compile({ ...source,api:{ ...source.api,...change } }),/Invalid inventory/);
  const rule = policies.inventoryPaths.fpc0_mac;
  for (const change of [{ type:'unknown' },{ roleField:'vc_mac' },{ membership:'missing' },
    { includeMembers:'missing' },{ includeMembers:'unassigned' },{ membership:'magic' },{ existing:{ methods:['GET','POST'] } },{ route:'unused' }])
    assert.throws(() => compile(source,{ fpc0_mac:{ ...rule,...change } }),/Invalid inventory/);
  const schemas = spec.components.schemas;
  const inventory = schemas.inventory;
  const properties = { ...inventory.properties,chassis_mac:{ ...inventory.properties.chassis_mac,writeOnly:true } };
  assert.throws(() => compile(source,policies.inventoryPaths,{ ...spec,components:{ ...spec.components,
    schemas:{ ...schemas,inventory:{ ...inventory,properties } } } }),/Invalid inventory/);
});

test('inventory scans a bounded sample with stable filters and excludes membership reported on later pages', async () => {
  const pages = [[standalone,{ ...standalone,mac:vc.chassis_mac }],[vc,{ ...vc,mac:'0011223344CC' }]];
  for (const method of ['GET','PUT','POST']) {
    let calls = 0;
    const result = await searchResource(async options => {
      assert.equal(options.method,'GET');
      assert.equal(options.url,'https://api.eu.mist.com/api/v1/orgs/50000000-0000-4000-8000-000000000207/inventory');
      assert.deepEqual(options.qs,{ type:'switch',vc:true,page:++calls,limit:100 });
      return { statusCode:200,body:pages[calls-1],headers:{ 'x-page-total':'4','x-page-page':String(calls),'x-page-limit':'2' } };
    },credentials,lookup(method),{ org_id:'50000000-0000-4000-8000-000000000207' });
    assert.equal(calls,2);
    assert.deepEqual(result.results.map(r => r.value),[method === 'POST' ? '0011223344aa' : '0011223344bb']);
    assert.doesNotMatch(JSON.stringify(result),/PRIVATE|020003/);
  }
});

test('missing ownership fails closed, and virtual, unassigned, malformed and ambiguous rows are skipped', async () => {
  const read = (method:string,body:unknown[]) => searchResource(async () => ({ statusCode:200,headers:{},body }),
    credentials,lookup(method),{ org_id:'50000000-0000-4000-8000-000000000207' });
  for (const org_id of ['other',undefined]) await assert.rejects(read('POST',[{ ...standalone,org_id }]),/scope/);
  assert.deepEqual((await read('POST',[{ ...standalone,site_id:null },{ ...standalone,mac:vc.mac },
    { ...standalone,type:'gateway' },{ ...standalone,chassis_serial:'PRIVATE' },{ ...standalone,mac:'invalid' }])).results,[]);
  assert.deepEqual((await read('GET',[{ ...vc,chassis_mac:undefined },{ ...vc,chassis_mac:vc.mac },
    { ...vc,type:'ap' },{ ...vc,chassis_mac:'bad' },{ ...standalone,master:true }])).results,[]);
  assert.deepEqual((await read('PUT',Array.from({ length:501 },(_,i) => i === 500 ? vc : standalone))).results,[]);
});

test('creation choices cannot silently become existing chassis selections', async () => {
  const op = action('POST');
  const params = { path_org_id:'50000000-0000-4000-8000-000000000207' };
  const list = await scopedList({ getNodeParameter:() => params.path_org_id,getCredentials:async () => credentials } as any,
    op,lookup('POST').lookupId,async () => ({ results:[{ name:'West',value:standalone.mac }] }));
  const target = action('GET');
  const preview = (value:unknown) => createPreview(catalog,{ ...params,scope:target.scope,resource:target.resource,
    operation:target.id,path_fpc0_mac:value },credentials);
  assert.throws(() => preview({ mode:'list',value:standalone.mac,cachedResultName:list.results[0].name }),/Parent changed/);
  assert.ok(preview(standalone.mac).request.url.endsWith('/' + standalone.mac + '/vc'));
});
