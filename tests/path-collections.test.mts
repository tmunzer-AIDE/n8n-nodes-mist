import test from 'node:test';
import assert from 'node:assert/strict';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import gaps from '../generated/path-selector-gaps.json' with { type: 'json' };
import bindings from '../generated/path-selector-bindings.json' with { type: 'json' };
import { pathCollection } from '../scripts/path-collections.mjs';
import { searchResource, type ResourceLookup } from '../lib/lookups.ts';

const credentials = { cloud: 'api.eu.mist.com', orgId: 'default', token: 'SYNTHETIC' };
const id = 'ab000000-0000-4000-8000-000000000001';
const defs = catalog.resourceLookups.filter(x => x.projection) as ResourceLookup[];
const source = (key: string) => defs.find(d => d.operationId === key)!;
const search = (name: string, body: unknown) => searchResource(async () => ({ statusCode: 200, body, headers: {} }),
  credentials, source(name), { org_id: 'chosen', site_id: 'chosen', ticket_id: 'ticket' });

test('path coverage partitions every occurrence and keeps observed suggestions separate', () => {
  const paths = catalog.operations.flatMap(op => op.parameters.filter(p => p.in === 'path').map(p => op.id + '.' + p.name));
  assert.deepEqual([...bindings,...gaps].map(r => r.operation + '.' + r.parameter).sort(), paths.sort());
  assert.equal(defs.length, 15);
  assert.equal(bindings.filter(b => b.projection).length, 26);
  assert.equal(bindings.filter(b => b.coverage === 'observed').length, 39);
  assert.deepEqual(Object.fromEntries(Object.entries(Object.groupBy(gaps, g => g.category)).map(([k,v]) => [k,v!.length])),
    { enum:30, evidence:12, manual:9 });
  for (const d of defs) {
    const read = catalog.operations.find(o => o.id === d.operationId)!;
    assert.equal(read.method, 'GET');
    assert.equal(read.api.confirm, false);
    assert.equal(d.pagination, read.api.pagination);
    assert.equal(d.path, read.path);
  }
});

test('same namespace search requires safe identity evidence, never operation names or review lists', () => {
  const root = '/api/v1/sites/{site_id}/widgets';
  const site = { name:'site_id', in:'path', required:true };
  const id = { name:'widget_id', in:'path', required:true, schema:{ type:'string', format:'uuid' } };
  const action = { id:'action', path:root + '/{widget_id}/stop', parameters:[site,id] };
  const read = { id:'arbitrary', method:'GET', path:root + '/search', parameters:[site], api:{ confirm:false, response:'results' } };
  const field = { type:'string', format:'uuid' };
  const schema = { type:'object', properties:{ results:{ type:'array', items:{ type:'object', properties:{ id:field } } } } };
  const spec = { paths:{ [read.path]:{ get:{ responses:{ 200:{ content:{ 'application/json':{ schema } } } } } } } };
  const infer = (source = read) => pathCollection(spec, new Map([[source.path, source]]), action, id);
  assert.equal(infer()?.operationId, read.id);
  assert.equal(infer({ ...read, method:'POST' }), undefined);
  assert.equal(infer({ ...read, api:{ ...read.api, confirm:true } }), undefined);
  assert.equal(infer({ ...read, path:root + '/stats/search' }), undefined);
  assert.equal(infer({ ...read, parameters:[site,{ ...site,in:'query' }] }), undefined);
  Object.assign(field, { writeOnly:true });
  assert.equal(infer(), undefined);
  Object.assign(field, { writeOnly:false, format:'hex' });
  assert.equal(infer(), undefined);
});

test('reject incompatible identifiers, wrong owners, unsafe shapes and forged reads', async () => {
  await assert.rejects(search('searchSiteMarvisConfigActions', { results:[{ id:'not-uuid' }] }), /invalid lookup/);
  await assert.rejects(search('searchSiteWirelessClients', { results:[{ device_mac:'020000000001' }] }), /invalid lookup/);
  await assert.rejects(search('searchOrgWiredClients', { results:[{ org_id:'other', mac:'020000000001' }] }), /scope/);
  await assert.rejects(search('searchSiteAlarms', { site_id:'other', results:[{ id }] }), /scope/);
  await assert.rejects(search('getSiteSiteRfdiagRecording', [{ value:[{ id }] }]), /invalid lookup/);
  await assert.rejects(search('getOrgTicket', { id:'other', comments:[] }), /parent/);
  await assert.rejects(search('listOrgAsyncClaims', { claims:[{ claim_id:id, org_id:'other' }] }), /scope/);
  await assert.rejects(search('getSiteSiteRfdiagRecording', [{ id }]), /invalid lookup/);
  await assert.rejects(searchResource(async () => assert.fail('transport'), credentials,
    { ...source('getOrgTicket'), path:'/api/v1/self' }, {}), /generated/);
  await assert.rejects(searchResource(async () => assert.fail('transport'), credentials,
    source('getOrgTicket'), {}), /ticket/);
});

test('project only attachment IDs, deduplicate across nested representations and bound suggestions', async () => {
  const result = await search('getOrgTicket', { id:'ticket', comments:[{}, { comment:'PRIVATE', attachment_ids:[id] },
    { attachments:[{ id, content_url:'PRIVATE', name:'PRIVATE' }] }] });
  assert.deepEqual(result.results, [{ name:id, value:id, description:id }]);
  assert.deepEqual((await search('getOrgTicket', { id:'ticket' })).results, []);
  const rows = Array.from({length:501},(_,n) => ({ claim_id:id.slice(0,-4)+String(n).padStart(4,'0'), details:'PRIVATE' }));
  assert.equal((await search('listOrgAsyncClaims',{ claims:rows })).results.length,500);
});
