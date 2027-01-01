import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { migrateTo } from '../scripts/migrate-mist.mjs';
import { validPayloadFormat } from '../lib/payload-formats.ts';
import { bodyGuidance } from '../scripts/oas-schema.mjs';

test('release migration keeps all three node types across four examples, saved settings and unrelated workflow data',()=>{
  const flows=['rest','webhook','stream','diagnostics'].map(k=>JSON.parse(readFileSync('examples/installed/'+k+'.json','utf8')));
  for(const wf of flows){
    for (const n of wf.nodes) n.type=n.type.replace('n8n-nodes-mist.','n8n-nodes-mist-prototype.');
    wf.staticData={ownership:{id:'untouched'}};
    wf.nodes.push({type:'another.mist',parameters:{},name:'other'});
    for(const node of wf.nodes)if(node.type.startsWith('n8n-nodes-mist-prototype.')){
      node.credentials=node.type.endsWith('.mistTrigger') ? {mistWebhookApi:{id:'two'}} : {mistTokenApi:{id:'one'}};
      node.parameters.expression='={{$json.body}}';
    }
  }
  const original=structuredClone(flows);
  const updated=migrateTo(flows);
  assert.deepEqual(original,flows);
  assert.equal(new Set(updated.flatMap(wf=>wf.nodes.map(n=>n.type)).filter(t=>t.startsWith('n8n-nodes-mist.'))).size,3);
  assert.deepEqual(migrateTo(updated),updated);
  assert.deepEqual(migrateTo(updated,'n8n-nodes-mist-prototype'),flows);
  assert.deepEqual(migrateTo(migrateTo(updated,'CUSTOM')),updated);
  assert.throws(()=>migrateTo(flows,'other'));
});
test('both upgrade fixtures are pinned and required',()=>{
  const lines=readFileSync('tests/fixtures/upgrade/SHA256SUMS','utf8').trim().split('\n');
  for(const v of ['0.7.0','0.8.18']){
    const file='tests/fixtures/upgrade/n8n-nodes-mist-prototype-'+v+'.tgz';
    assert.ok(lines.includes(createHash('sha256').update(readFileSync(file)).digest('hex')+'  '+file));
  }
});
test('documentation examples redact nested credentials without rewriting the OAS',()=>{
  const example={items:[{api_key:'private',refresh_token:'private',name:'ok'}]};
  const payload=bodyGuidance({}, {content:{'application/json':{example,schema:{type:'object'}}}});
  assert.deepEqual(payload.examples[0].value.items,[{api_key:'[REDACTED]',refresh_token:'[REDACTED]',name:'ok'}]);
  assert.equal(example.items[0].api_key,'private');
});
test('portable IP validation rejects alternate host notation and invalid embedded addresses',()=>{
  for(const address of ['127.1','01.1.1.1','10.0.256.1','0xff.0.1.2'])assert.ok(!validPayloadFormat(address,'ipv4'));
  for(const address of [':::','::ffff:192.168.01.1','::1%lo','::1]/','1::2::3'])assert.ok(!validPayloadFormat(address,'ipv6'));
  for(const address of ['::','::ffff:192.168.0.1','2001:db8::1'])assert.ok(validPayloadFormat(address,'ipv6'));
});

import { MistTrigger } from '../nodes/MistTrigger/MistTrigger.node.ts';
test('signing credential validation is local and never reflects the secret',async()=>{
  const validate=new MistTrigger().methods.credentialTest.validateSigningScope;
  const credentials={secret:'private-value',orgId:'10000000-1000-4000-8000-100000000001',scope:'site'};
  for(const siteId of ['',credentials.orgId]){
    const result=await validate.call({} as any,{data:{...credentials,siteId}} as any);
    assert.equal(result.status,siteId?'OK':'Error');
    assert.ok(!result.message.includes(credentials.secret));
  }
});
