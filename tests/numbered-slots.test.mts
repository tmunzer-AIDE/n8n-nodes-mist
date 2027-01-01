import test from 'node:test';
import assert from 'node:assert/strict';
import { numberedSlot } from '../scripts/numbered-slots.mjs';
import { inspectSlots } from '../lib/numbered-slots.ts';
import { createPreview } from '../lib/preview.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import bindings from '../generated/path-selector-bindings.json' with { type:'json' };

const credentials = { cloud:'api.eu.mist.com',token:'SYNTHETIC' };
const param = { name:'photo_number',required:true,in:'path',schema:{ type:'integer' } };

test('only small inclusive integer ranges qualify automatically', () => {
  const infer = (extra:object) => numberedSlot({},new Map(),{ path:'/test' },{ ...param,schema:{ ...param.schema,...extra } });
  assert.deepEqual(infer({ minimum:0,maximum:2 }).values,[0,1,2]);
  for (const extra of [{ maximum:99 },{ maximum:1 },{ maximum:1.5 },{ enum:[1,3] },{ multipleOf:2 },
      { type:'number' },{ exclusiveMaximum:true }]) assert.equal(infer({ minimum:1,maximum:3,...extra }),undefined);
  assert.equal(infer({ maximum:3 }),undefined);
});

test('numbered owner properties require contiguous readable evidence on all variants and the exact safe parent', () => {
  const path = '/groups/{group_id}/items/{item_id}';
  const parameters = ['group_id','item_id'].map(name => ({ name,in:'path',required:true,schema:{ type:'string',format:'uuid' } }));
  const owner = { id:'readOwner',method:'GET',path,parameters,api:{ confirm:false,response:'object' } };
  const id = { type:'string',format:'uuid' }, url = { type:['string','null'] };
  const fields = { id,group_id:id,photo1_url:url,photo2_url:url };
  const infer = (change:object, read:object = owner, suffix = '/photo/{photo_number}') => {
    const schema = { oneOf:[fields,{ ...fields,...change }].map(properties => ({ type:'object',properties })) };
    const spec = { paths:{ [path]:{ get:{ responses:{ 200:{ content:{ 'application/json':{ schema } } } } } } } };
    return numberedSlot(spec,new Map([[path,read]]),{ path:path + suffix,parameters },param);
  };
  assert.deepEqual(infer({}).values,[1,2]);
  assert.equal(infer({},{ ...owner,api:{ ...owner.api,confirm:true } }),undefined);
  assert.equal(infer({},owner,'/other/{photo_number}'),undefined);
  for (const change of [{ photo2_url:{ writeOnly:true,type:'string' } },{ photo3_url:url },{ photo4_url:url },
    { photo1_url:{ type:'integer' } },{ group_id:{ type:'string' } }]) assert.equal(infer(change),undefined);
});

test('offline selections supersede hidden input and manual numbers follow only documented bounds', () => {
  const slots = bindings.filter(b => b.coverage === 'numbered');
  assert.equal(slots.length,4);
  for (const row of slots) {
    const op = catalog.operations.find(o => o.id === row.operation)!;
    const run = (values:object) => createPreview(catalog,{ scope:op.scope,resource:op.resource,operation:op.id,
      path_site_id:'50000000-0000-4000-8000-000000000200',path_org_id:'50000000-0000-4000-8000-000000000201',path_device_id:'50000000-0000-4000-8000-000000000202',path_mxedge_id:'50000000-0000-4000-8000-000000000204',body:'{}',...values },credentials).request.url;
    assert.match(run({ path_image_number:2 }),/image\/2$/);
    assert.match(run({ path_image_number_slot:'1',path_image_number:3 }),/image\/1$/);
    assert.throws(() => run({ path_image_number_slot:'4',path_image_number:3 }),/valid slot/);
    assert.throws(() => run({ path_image_number_slot:'inspect',path_image_number:3 }),/valid slot/);
    assert.throws(() => run({ path_image_number:1.5 }),/integer/);
    if (op.scope === 'orgs') assert.throws(() => run({ path_image_number:4 }),/at most/);
    else assert.match(run({ path_image_number:4 }),/image\/4$/);
  }
});

test('inspection verifies identity and returns labels without private URLs', async () => {
  const slot = catalog.operations.find(o => o.id === 'addSiteDeviceImage')!.parameters.find(p => p.slot)!.slot!;
  const load = (data:object) => inspectSlots(async options => {
    assert.equal(options.url,'https://api.eu.mist.com/api/v1/sites/site/devices/device');
    return { statusCode:200,body:{ image1_url:'PRIVATE',...data },headers:{} };
  },credentials,credentials.cloud,slot,k => k === 'path_site_id' ? 'site' : 'device','slot 1');
  for (const fields of [{ id:'device' },{ id:'device',site_id:'other' },{ id:'other',site_id:'site' }])
    await assert.rejects(load(fields),/owner/);
  assert.deepEqual((await load({ id:'device',site_id:'site' })).results,[{ name:'Slot 1 · Attachment reported',value:'1' }]);
});
