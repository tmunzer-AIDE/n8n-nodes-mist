import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import { addAssignmentPaths } from '../scripts/assignment-paths.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';

const credentials = { cloud:'api.eu.mist.com', token:'SYNTHETIC', orgId:'fallback' };
const definition = (key:string) => catalog.resourceLookups.find(d => d.assignmentSources && d.parameter === key) as ResourceLookup;
const sites = definition('sitetemplate_id');
const profiles = definition('secintelprofile_id');
const uuid = (n:number) => 'aa000000-0000-4000-8000-' + String(n).padStart(12,'0');
const reply = (body:unknown[]) => ({ statusCode:200, headers:{}, body });

test('six fallback bindings reuse only same-scope assignments when the target schema omits identifiers', () => {
  const keys = [sites.lookupId,profiles.lookupId];
  assert.equal(catalog.operations.filter(o => Object.values(o.lookups ?? {}).some(key => keys.includes(key))).length,6);
  assert.equal(sites.assignmentSources?.length,1);
  assert.equal(profiles.assignmentSources?.length,3);
  const generate = (unsafe = false, includeId = false) => {
    const operations = catalog.operations.map(o => ({...o, lookups:{}, api:{...o.api}}));
    const action = operations.find(o => o.id === 'deleteOrgSiteTemplate')!;
    action.id = 'renamedAction';
    const read = operations.find(o => o.id === 'listOrgSites')!;
    read.api.confirm = unsafe;
    const source = structuredClone(spec);
    if (includeId) Object.assign(source.components.schemas.site_template.properties,{ id:{ type:'string' } });
    const data = { operations, resourceLookups:catalog.resourceLookups.filter(d => !d.assignmentSources) };
    addAssignmentPaths(source,data,['sitetemplate_id','secintelprofile_id'].map(parameter =>
      ({ parameter,total:3,covered:0,sources:[],reasons:[] })));
    return (action.lookups as Record<string,string>).sitetemplate_id;
  };
  assert.equal(generate(),sites.lookupId);
  assert.equal(generate(true),undefined);
  assert.equal(generate(false,true),undefined);
});

test('template discovery uses the credential fallback, rejects unrelated identifiers and caps results', async () => {
  const load = (owner: string | undefined) => searchResource(async options => {
    assert.equal(options.url,'https://api.eu.mist.com/api/v1/orgs/fallback/sites');
    assert.equal(options.method,'GET');
    return reply([null,'invalid',undefined,uuid(1),uuid(1).toUpperCase()].map(sitetemplate_id => ({
      org_id:owner, id:uuid(99), routertemplate_id:uuid(98), sitetemplate_id, name:'Paris', secret:'PRIVATE',
    })));
  },credentials,sites,{});
  assert.deepEqual((await load('fallback')).results,[{ name:uuid(1)+' · Used by Paris', value:uuid(1), description:uuid(1) }]);
  for (const owner of ['different',undefined]) await assert.rejects(load(owner),/outside the selected scope/);
  const list = await searchResource(async () => reply(Array.from({ length:501 },(_,i) => ({
    org_id:'chosen', sitetemplate_id:uuid(i),
  }))),credentials,sites,{ org_id:'chosen' });
  assert.equal(list.results.length,500);
});

test('SecIntel searches merge distinct UUIDs from scoped nested assignments and filter gateway profiles twice', async () => {
  const calls:string[] = [];
  const policy = (n:number) => ({ secintel:{ secintelprofile_id:uuid(n) }, name:'PRIVATE' });
  const load = (filter:string) => searchResource(async options => {
    const path = new URL(options.url).pathname;
    assert.ok(path.startsWith('/api/v1/orgs/chosen/'));
    calls.push(path.split('/').at(-1)!);
    const org_id = 'chosen';
    if (path.endsWith('/servicepolicies')) return reply([{ ...policy(1), name:'Office', org_id }]);
    if (path.endsWith('/gatewaytemplates')) return reply([{ org_id, name:'West', service_policies:[policy(2),policy(1)] }]);
    assert.equal(options.qs?.type,'gateway');
    return reply(['gateway','switch'].map((type,i) => ({ org_id, type, name:'Edge', service_policies:[policy(3+i)] })));
  },credentials,profiles,{ org_id:'chosen' },filter);
  const result = await load('');
  assert.deepEqual(calls.sort(),['deviceprofiles','gatewaytemplates','servicepolicies']);
  assert.deepEqual(result.results.map(r => r.value),[uuid(1),uuid(2),uuid(3)]);
  assert.doesNotMatch(JSON.stringify(result),/PRIVATE/);
  assert.deepEqual((await load('WEST')).results.map(r => r.value),[uuid(1),uuid(2)]);
  assert.deepEqual((await load('PRIVATE')).results,[]);
  await assert.rejects(searchResource(async () => assert.fail('transport'), credentials,
    { ...profiles,assignmentSources:sites.assignmentSources },{ org_id:'chosen' }), /generated/);
});
