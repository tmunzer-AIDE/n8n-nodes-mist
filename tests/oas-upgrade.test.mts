import test from 'node:test';
import { createRequire } from 'node:module';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import payloads from '../nodes/Mist/generated/payloads.json' with { type:'json' };
import { verifyOas } from './smoke/verify-oas.cjs';
test('all generated previews and previous-version workflow inputs survive n8n normalization', async()=>{
  await verifyOas(new Mist(),catalog,payloads,createRequire(import.meta.url)('n8n-workflow').NodeHelpers);
});

import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compareCatalogs, compareSpecs, publish, verifyPin } from '../scripts/oas-upgrade.mjs';
import { topicBody } from '../lib/saved-body.ts';
import pin from '../oas/source.json' with { type:'json' };

test('upgrade requires matching source bytes and metadata, and distinguishes security inheritance from endpoint drift',()=>{
  const raw=readFileSync('oas/mist.openapi.json');
  assert.equal(verifyPin(raw,pin).info.version,catalog.version);
  for(const changed of [{sha256:'bad'},{source:'https://example.test'},{commit:'main'},{version:'1000.0.0'}])
    assert.throws(()=>verifyPin(raw,{...pin,...changed}));
  const base={ components:{}, security:[{apiToken:[]}], paths:{ '/a':{ get:{operationId:'read'} } } };
  const comparison=compareSpecs(base,{ ...base,security:[{csrfToken:[]}] });
  assert.deepEqual(comparison.authReview,['read']);
  assert.deepEqual(comparison.operations.changed,[]);
  assert.throws(()=>compareSpecs(base,{...base,paths:{ '/a':{ patch:{operationId:'unexpected'} } }}),/Unsupported/);
});

test('missing read migrations, changed targets and lost fields block candidate promotion',()=>{
  const op={ id:'read',path:'/a',method:'GET',api:{},parameters:[{ name:'filter',in:'query' }] };
  const before={ operations:[op] };
  for (const operations of [[],[{...op,path:'/b'}],[{...op,parameters:[]}]])
    assert.equal(compareCatalogs(before,{operations}).blockers.length,1);
  assert.deepEqual(compareCatalogs(before,{operations:[{ ...op,id:'renamed',legacyIds:['read'] }]}).blockers,[]);
});

test('failed post-promotion verification restores prior files and removes only newly staged files',()=>{
  const root=mkdtempSync(join(tmpdir(),'mist-rollback-'));
  try {
    const stage=join(root,'stage'),backup=join(root,'backup');
    mkdirSync(stage); mkdirSync(backup);
    writeFileSync(join(root,'original'),'old');
    writeFileSync(join(root,'unrelated'),'untouched');
    writeFileSync(join(stage,'original'),'new');
    writeFileSync(join(stage,'added'),'created');
    assert.throws(()=>publish(root,stage,['original','added'],backup,()=>{throw Error('drift');}),/drift/);
    assert.equal(readFileSync(join(root,'original'),'utf8'),'old');
    assert.equal(readFileSync(join(root,'unrelated'),'utf8'),'untouched');
    assert.equal(existsSync(join(root,'added')),false);
  } finally { rmSync(root,{recursive:true,force:true}); }
});

test('webhook compatibility preserves ordering, avoids mixed modes and fails closed on unknown defaults',()=>{
  const policy={permit:'accept',block:'drop'};
  const input={rules:[{topic:'alarms',action:'block'},{topic:'audits'},{topic:'alarms',action:'permit'}]};
  assert.deepEqual(topicBody(input,policy),{rules:{alarms:[{action:'drop'},{action:'accept'}],audits:[{action:'accept'}]}});
  const current={ rules:{alarms:[{action:'drop'}]} };
  assert.equal(topicBody(current,policy),current);
  assert.throws(()=>topicBody({...current,default_action:'block'},policy),/explicit final drop/);
  assert.throws(()=>topicBody({rules:[{topic:'__proto__'}]},policy),/topic/);
});

import {compareWireTopics,compareWebhookPolicies} from '../scripts/oas-upgrade.mjs';
test('webhook upgrade compares wire names, nested events, scope nullability and saved filters independently',()=>{
  const read=(file:string)=>JSON.parse(readFileSync(file,'utf8'));
  const source=read('oas/mist.openapi.json');
  const next=structuredClone(source);
  const resolve=(v:any)=>v.$ref?next.components.schemas[v.$ref.split('/').pop()]:v;
  const envelope=(k:string)=>resolve(next.webhooks[k].post.requestBody.content['application/json'].schema);
  const audit=resolve(resolve(envelope('audits').properties.events).items);
  audit.properties.site_id={type:'string',format:'uuid'};
  audit.properties.details={type:'object',properties:{flag:{type:['boolean','null']}}};
  resolve(envelope('alarms').properties.topic).enum=['alarms-v2'];
  assert.deepEqual(compareWireTopics(source,source),{added:[],removed:[],renamed:[],changes:[]});
  const delta=compareWireTopics(source,next);
  assert.deepEqual(delta.renamed,[{from:'alarms',to:'alarms-v2'}]);
  const change=delta.changes.find(d=>d.topic==='audits');
  assert.deepEqual(change.nullable.removed,['events[].site_id']);
  assert.ok(change.fields.added.includes('events[].details.flag'));
  assert.ok(change.nullable.added.includes('events[].details.flag'));
  const coverage=read('generated/webhook-coverage.json'),policy=read('generated/webhook-registration.json');
  const current=structuredClone(coverage),candidate=structuredClone(policy);
  assert.deepEqual(compareWebhookPolicies(coverage,current,policy,candidate).blockers,[]);
  current.topics=current.topics.filter(t=>t.topic!=='audits');
  candidate.site.topics=candidate.site.topics.filter(k=>k!=='alarms');
  candidate.org.diagnostics.topics=candidate.org.diagnostics.topics.filter(k=>k!=='ping');
  const report=compareWebhookPolicies(coverage,current,policy,candidate);
  assert.equal(report.blockers.length,3);
  assert.deepEqual(report.scopes.org.delivery.removed,['ping']);
  assert.deepEqual(report.scopes.site.registration.removed,['alarms']);
});

import { prepareSource, sanitizeExamples } from '../scripts/oas-sanitize.mjs';

test('OAS imports verify upstream bytes and scrub only credential examples',()=>{
  const example='synthetic-credential-for-testing';
  const schema={type:'string',examples:[example],maxLength:100};
  const source={properties:{oauth_cc_client_secret:schema},example:{nested:[{twilio_auth_token:example,name:'Example'}]}};
  const upstream=Buffer.from(JSON.stringify(source));
  const result=prepareSource(upstream);
  assert.notEqual(result.sha256,result.upstreamSha256);
  assert.deepEqual(JSON.parse(result.raw.toString()),{
    properties:{oauth_cc_client_secret:{...schema,examples:['REDACTED_EXAMPLE']}},
    example:{nested:[{twilio_auth_token:'REDACTED_EXAMPLE',name:'Example'}]},
  });
  assert.deepEqual(sanitizeExamples(result.raw),result.raw);
  assert.throws(()=>prepareSource(upstream,result.sha256),/upstream checksum/);
  assert.throws(()=>sanitizeExamples(Buffer.from(JSON.stringify({...source,default:example}))),/ambiguous/);
});
