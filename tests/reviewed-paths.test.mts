import test from 'node:test';
import assert from 'node:assert/strict';
import spec from '../oas/mist.openapi.json' with { type:'json' };
import policies from '../oas/resource-lookups.json' with { type:'json' };
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import bindings from '../generated/path-selector-bindings.json' with { type:'json' };
import { addReviewedPaths } from '../scripts/reviewed-paths.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';

const credentials = { cloud:'api.eu.mist.com', token:'SYNTHETIC', orgId:'unrelated' };
const id = '00000000-0000-4000-8000-000000000001';
const mac = '020000000001';
const get = (operation: string) => {
  const keys = Object.values(catalog.operations.find(o => o.id === operation)!.lookups!);
  return catalog.resourceLookups.find(d => d.reviewed && keys.includes(d.lookupId)) as ResourceLookup;
};
const reply = (body:unknown) => ({ statusCode:200, body, headers:{} });

test('reviewed families match paths across action renames and reject missing, unsafe and conflicting sources', () => {
  assert.equal(bindings.filter(b => b.origin === 'override').length,18);
  const target = catalog.operations.find(o => o.id === 'getSiteInsightMetricsForSwitch')!;
  const source = catalog.operations.find(o => o.id === 'listSiteDevices')!;
  const policy = policies.pathPolicies.find(p => p.routes.includes('insights/switch'))!;
  const compile = (rule:any, read:any = source) => {
    const operations = [{ ...target, id:'renamed', lookups:{} }, read];
    const found = new Map();
    addReviewedPaths(spec,{ operations },found,(o:any,k:string,d:any) => found.set(o.id + '.' + k,d),[rule]);
    return found.get('renamed.device_mac');
  };
  assert.equal(compile(policy).reviewed.sources[0].variant,'switch');
  for (const change of [{ field:'unknown' }, { routes:['missing'] }, { types:['router'] }, { sources:['missing'] }])
    assert.throws(() => compile({ ...policy,...change }),/Invalid reviewed/);
  assert.throws(() => compile(policy,{ ...source,api:{ ...source.api,confirm:true } }),/Invalid reviewed/);
  assert.throws(() => compile(policy,{ ...source,path:'/api/v1/orgs/{org_id}/devices' }),/Invalid reviewed/);
});

test('SDK map ownership precedes statistics and foreign or missing map IDs never contribute', async () => {
  const lookup = get('getSiteSdkStats');
  const inputs = { site_id:'site',map_id:'map' };
  let reads = 0;
  await assert.rejects(searchResource(async () => { reads++; return reply({ id:'map',site_id:'other' }); },
    credentials,lookup,inputs),/scope/);
  assert.equal(reads,1);
  const result = await searchResource(async o => reply(o.url.endsWith('/map') ? { id:'map',site_id:'site' } :
    [{ map_id:'map',uuid:id },{ id,map_id:null },{ id,map_id:'other' }]),credentials,lookup,inputs);
  assert.deepEqual(result.results,[]);
});

test('tunnel scope comes from site ownership and excludes global assignments', async () => {
  const lookup = get('preemptSitesMxTunnel');
  const load = (org_id:string) => searchResource(async o => {
    if (o.url.endsWith('/sites/site')) return reply({ id:'site',org_id:'owner' });
    assert.match(o.url,/orgs\/owner\/mxtunnels/);
    return { ...reply([{ id,org_id,site_id:'site',for_site:false },{ id,org_id,site_id:'other',for_site:true },
      { id,org_id,site_id:'site',for_site:true,name:'Target' }]),
      headers:{ 'x-page-total':'3','x-page-page':'1','x-page-limit':'100' } };
  },credentials,lookup,{ site_id:'site' });
  assert.equal((await load('owner')).results[0].name,'Target');
  await assert.rejects(load('other'),/scope/);
});

test('MAC lookups reject foreign owners and skip wrong subtypes, alternate identifiers and private labels', async () => {
  const lookup = get('getSiteInsightMetricsForDevice');
  const load = (site_id:string) => searchResource(async () => ({
    ...reply([{ site_id,mac,type:'switch' },{ site_id,type:'ap',device_mac:mac,secret:'PRIVATE' }]),
    headers:{ 'x-page-total':'2','x-page-page':'1','x-page-limit':'100' },
  }),credentials,lookup,{ site_id:'site' });
  assert.deepEqual((await load('site')).results,[]);
  await assert.rejects(load('other'),/scope/);
});
