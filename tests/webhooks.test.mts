import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compileWebhooks } from '../scripts/webhooks.mjs';

const read = (file: string) => JSON.parse(readFileSync(file, 'utf8'));
const spec = read('oas/mist.openapi.json');
const policy = read('oas/webhook-overrides.json');

function check(field: any, value: any) {
  if (field.type === 'array') {
    assert.ok(Array.isArray(value) && value.length >= (field.minItems ?? 0));
    value.forEach(v => check(field.items, v));
  } else if (field.type === 'object') {
    assert.deepEqual(Object.keys(value), Object.keys(field.properties));
    for (const key of Object.keys(value)) check(field.properties[key], value[key]);
  } else {
    if (field.type === 'integer') assert.ok(Number.isInteger(value));
    else assert.equal(typeof value, field.type);
    if (field.enum) assert.ok(field.enum.includes(value));
    if (field.minimum !== undefined) assert.ok(value >= field.minimum);
    if (field.maximum !== undefined) assert.ok(value <= field.maximum);
    if (field.format === 'uuid') assert.match(value, /^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/);
  }
}

test('published inbound contracts and synthetic examples round-trip for every topic', () => {
  const { report, fixtures } = compileWebhooks(spec, policy);
  assert.deepEqual(read('generated/webhook-coverage.json'), report);
  assert.deepEqual(read('generated/webhook-fixtures.json'), fixtures);
  assert.equal(report.topics.length, 30);
  assert.equal(report.topics.filter(t => t.enforcedByPolicy.length).length, 6);
  assert.deepEqual(report.topics.filter(t => t.diagnostic).map(t => t.topic), ['ping']);
  for (const [i, t] of report.topics.entries()) {
    assert.equal(t.managedRegistration, false);
    assert.equal(t.signatureHeader, 'X-Mist-Signature-v2');
    assert.equal(fixtures[i].topic, t.topic);
    check(t.event, fixtures[i].events[0]);
  }
});

test('wire names come from the schema and samples never reflect example values', () => {
  const path = structuredClone(spec.webhooks.device_events);
  path.post.requestBody.content['application/json'].examples.Example.value.events = [{ id: 'secret-canary' }];
  const webhooks = { ...spec.webhooks, unrelated: path };
  delete webhooks.device_events;
  const result = compileWebhooks({ ...spec, webhooks }, policy);
  assert.equal(result.report.topics.find(t => t.source === 'unrelated').topic, 'device-events');
  assert.deepEqual(result.fixtures, read('generated/webhook-fixtures.json'));
});

test('incompatible topics, headers, responses and stale policies block generation', () => {
  const alarms = spec.webhooks.alarms;
  const changed = (path: any) => compileWebhooks({ ...spec, webhooks: { ...spec.webhooks, alarms: path } }, policy);
  assert.throws(() => changed(spec.webhooks.ping), /ambiguous topic/);
  assert.throws(() => changed({ post: { ...alarms.post, parameters: [] } }), /signature-v2/);
  assert.throws(() => changed({ post: { ...alarms.post, responses: {} } }), /JSON POST/);
  const mismatch = structuredClone(alarms);
  mismatch.post.requestBody.content['application/json'].examples.Example.value.topic = 'ping';
  assert.throws(() => changed(mismatch), /conflicting example/);
  assert.throws(() => compileWebhooks(spec, { ...policy, requireEnvelope: {} }), /envelope policy/);
  assert.throws(() => compileWebhooks(spec, { ...policy, diagnostic: ['ping','unknown'] }), /unused policies/);
  assert.throws(() => compileWebhooks(spec, { ...policy, managedRegistration: true }), /invalid policy/);
});
