import test from 'node:test';
import assert from 'node:assert/strict';
import spec from '../oas/mist.openapi.json' with { type: 'json' };
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { addMetricPaths } from '../scripts/metric-paths.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';
import { createPreview } from '../lib/preview.ts';

const credentials = { cloud:'api.eu.mist.com', token:'SYNTHETIC' };
const op = (id: string) => catalog.operations.find(o => o.id === id)!;
const lookup = (id: string, key: string) => catalog.resourceLookups.find(d => d.lookupId === (op(id).lookups as any)[key]) as ResourceLookup;
const target = 'getSiteSleClassifierDetails';
const scope = lookup(target,'scope_id');
const metric = lookup(target,'metric');
const classifier = lookup(target,'classifier');
const parents = { site_id:'selected', scope:'site', scope_id:'selected', metric:'coverage' };
const reply = (body: unknown) => ({ statusCode:200, headers:{}, body });
const none = async () => assert.fail('Unexpected transport');
const load = (d: ResourceLookup, body: unknown, filter = '') => searchResource(async () => reply(body),credentials,d,parents,filter);

test('all 47 path inputs bind to verified sources including reviewed AP metrics', () => {
  const ops = catalog.operations.filter(o => Object.values(o.lookups ?? {}).some(k => k.startsWith('metrics_')));
  assert.equal(ops.length,27);
  const fields = ops.flatMap(o => Object.keys(o.lookups!).map(k => lookup(o.id,k).metricPlan?.kind));
  assert.deepEqual(['scope','supported','dictionary','strings'].map(k => fields.filter(kind => kind === k).length), [19,18,8,2]);
  assert.equal(op('getSiteInsightMetricsForDevice').lookups!.metric,'metrics_dictionary_metric_ap');
  assert.equal(op('listSiteSleImpactedAps').selectionGuards!.find(g => g.path[0] === 'path_metric')!.parents.join(),
    'path_site_id,path_scope,path_scope_id');
});

test('scope inheritance requires agreement and safe schema evidence, independent of operation names', () => {
  function generate(change: (ops: any[], s: any) => void) {
    const ops = catalog.operations.map(o => ({...o, lookups:{}, parameters:structuredClone(o.parameters), api:{...o.api}}));
    const s = structuredClone(spec);
    change(ops,s);
    const defs = new Map(catalog.resourceLookups.filter(d => !d.metricPlan).map(d => [d.lookupId,d]));
    const out = new Map<string,any>();
    addMetricPaths(s,{ operations:ops },defs,(action:any,key:string,d:any) => out.set(action.id+'.'+key,d));
    return out;
  }
  const inherited = 'listSiteSleImpactedApplications.scope_id';
  assert.ok(generate(ops => { ops.find(o => o.id === target).id = 'renamed'; }).has('renamed.classifier'));
  assert.ok(!generate(ops => {
    const p = ops.find(o => o.id === target).parameters.find((p:any) => p.name === 'scope_id');
    p.description = p.description.replace('device_id','site_id');
  }).has(inherited));
  assert.ok(!generate(ops => { ops.find(o => o.id === 'listSiteSlesMetrics').api.confirm = true; }).has(target+'.metric'));
  assert.ok(!generate((_,s) => { s.components.schemas.site_sle_metrics.properties.enabled.writeOnly = true; }).has(target+'.metric'));
  assert.ok(!generate((_,s) => { s.components.schemas.device_switch.properties.id.writeOnly = true; }).has(inherited));
});

test('site reuse is local, narrower scopes fail closed and device families and owners are enforced', async () => {
  assert.equal((await searchResource(none,credentials,scope,parents)).results[0].value,'selected');
  await assert.rejects(searchResource(none,credentials,lookup('listSiteSleImpactedAps','scope_id'),{...parents,scope:'client'}),/scope/);
  await assert.rejects(searchResource(none,credentials,metric,{...parents,scope_id:'different'}),/scope/);
  await assert.rejects(searchResource(none,credentials,metric,{...parents,scope:'client',scope_id:'wrong'}),/scope/);
  for (const [site_id,type] of [['selected','switch'],['other','ap']]) {
    await assert.rejects(searchResource(async options => {
      assert.equal(options.qs?.type,'ap');
      return reply([{ site_id,type,id:'00000000-0000-4000-8000-000000000001' }]);
    },credentials,scope,{...parents,scope:'ap'}),/invalid metric/);
  }
  const list = await searchResource(async () => reply({ results:[{ site_id:'selected', mac:'aabbcc000001' }] }),
    credentials,scope,{ ...parents,scope:'client' });
  assert.equal(list.results.length,1);
});

test('project only supported names, scoped keys and scalar classifiers, deduplicating results', async () => {
  const list = await load(metric,{ supported:['abc','abc','other'],enabled:['abc','hidden'] },'ABC');
  assert.deepEqual(list.results,[{ name:'abc (enabled)', value:'abc', description:'abc' }]);
  await assert.rejects(load(metric,{ supported:['abc'] }),/invalid metric/);
  await assert.rejects(load(classifier,[{ name:'secret' }]),/invalid metric/);
  const keys = await load(lookup('getOrgSle','metric'),{ bytes:{ scopes:['org'], example:'SECRET' },
    dangerous:{ scopes:['site'] }, '../url':{ scopes:['org'] }, unscoped:{} });
  assert.deepEqual(keys.results.map(r=>r.value),['bytes']);
  const names = await searchResource(async options => {
    assert.ok(options.url.endsWith('/metric/a%2Fb/classifiers'));
    return reply(['weak-signal','weak-signal']);
  },credentials,classifier,{...parents,metric:'a/b'});
  assert.equal(names.results.length,1);
});

test('manual and legacy scope, metric and classifier choices preserve plain path serialization', () => {
  const action = op(target);
  const params = { scope:action.scope, resource:action.resource, operation:target,
    path_site_id:'50000000-0000-4000-8000-000000000211', path_scope:'site', path_scope_id:'50000000-0000-4000-8000-000000000211', path_metric:'coverage', path_classifier:'weak-signal' };
  const path = createPreview(catalog,params,credentials).request.url;
  const byId = (value:string) => ({ __rl:true, mode:'id', value });
  assert.equal(createPreview(catalog,{ ...params, path_metric:byId('coverage'),path_scope_id:byId('50000000-0000-4000-8000-000000000211'),
    path_classifier:byId('weak-signal') },credentials).request.url,path);
});
