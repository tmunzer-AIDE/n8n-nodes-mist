import test from 'node:test';
import assert from 'node:assert/strict';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import review from '../generated/parameter-review.json' with { type:'json' };
import { compileQueryChecks } from '../scripts/query-constraints.mjs';
import { queryAdvisories } from '../scripts/query-advisories.mjs';
import { createPreview } from '../lib/preview.ts';
import { verifyAdvisories } from './smoke/verify-advisories.cjs';

test('advisory warnings preserve every resolved request and stay isolated per item', async () => {
  await verifyAdvisories(new Mist(), catalog.operations);
});

test('all advisory contracts match independent report evidence and exclude manual candidates', () => {
  const active = review.rows.filter(row => row.compiledWarning);
  assert.equal(review.compiledWarnings, 299);
  assert.equal(active.length, 299);
  assert.equal(new Set(active.map(row => row.operation)).size, 201);
  assert.ok(review.rows.every(row => Boolean(row.compiledWarning) === (row.recommendation === 'warning')));
  for (const row of active) {
    const p = catalog.operations.find(op => op.id === row.operation)!.parameters.find(p => p.name === row.parameter && p.in === 'query');
    const rule = p?.queryWarnings?.find(w => w.rule === row.rule);
    assert.ok(rule);
    if (row.rule === 'vocabulary') {
      assert.deepEqual(rule.values, row.values);
      assert.equal(rule.comma, row.comma);
    } else if (row.rule === 'applicability') {
      assert.equal(rule.driver, row.driver);
      assert.deepEqual(rule.values.map(String), row.values);
    } else assert.equal(rule.end, row.peers[0]);
  }
});

test('advisory discovery requires an explicit single driver and complete evidence', () => {
  const peer = { name:'family', in:'query', description:'', schema:{ type:'string', enum:['a','b','c'] } };
  const discover = (description:string, driver = peer, schema = { type:'string' }) => {
    const p = { name:'filter', in:'query', description, schema };
    return queryAdvisories({ id:'renamed', parameters:[p,driver] },p);
  };
  assert.deepEqual(discover('When `family`==`a` or `family`==`b`, filter.'),
    [{ rule:'applicability', driver:'family', values:['a','b'] }]);
  assert.deepEqual(discover('When `family`==`a` and `family`==`b`'), []);
  assert.deepEqual(discover('When `family`==`a` or `other`==`b`'), []);
  assert.deepEqual(discover('When `family`==`z`'), []);
  assert.deepEqual(discover('When `family`==`a`', { ...peer, in:'path' }), []);
  assert.deepEqual(discover('When `family`==`a`', { ...peer, description:'Accepts multiple comma-separated values.' }), []);
  assert.deepEqual(discover('enum: `a`, `b`. Examples include `other`.'), [{ rule:'vocabulary', comma:false, values:['a','b'] }]);
  const implicit = { ...peer, schema:{ type:'string', enum:['router','bridge','other'] } };
  assert.deepEqual(discover('For routers and bridges, to filter traffic.', implicit),
    [{ rule:'applicability', driver:'family', values:['router','bridge'] }]);
  assert.deepEqual(discover('For routers and bridges, to filter traffic.'), []);
  assert.deepEqual(discover('enum: `a`, b'), []);
  assert.deepEqual(discover('enum: `a`. enum: `x`.'), []);
  assert.deepEqual(discover('enum: `a`, `b`.', peer, peer.schema), []);
});

test('reviewed advisory exclusions cannot suppress another warning or outlive the evidence', () => {
  const op = structuredClone(catalog.operations.find(o => o.id === 'countOrgDevices')!);
  const field = op.parameters.find(p => p.name === 'managed')!;
  const entry = { operation:op.id, parameter:field.name, check:'applicability', reason:'Synthetic exception' };
  const data = { operations:[op] };
  compileQueryChecks(data, [entry]);
  assert.deepEqual(field.queryWarnings.map(w => w.rule), ['vocabulary']);
  assert.throws(() => compileQueryChecks(data, [{ ...entry, check:'order' }]), /Unused or incompatible/);
  field.description = '';
  assert.throws(() => compileQueryChecks(data, [entry]), /Unused or incompatible/);
});

function preview(id:string, queryParameters:object, controls:object = {}) {
  const op = catalog.operations.find(o => o.id === id)!;
  return createPreview(catalog, { operation:id, scope:op.scope, resource:op.resource,
    path_org_id:'50000000-0000-4000-8000-000000000001', queryParameters, ...controls },
    { cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' });
}

test('relative, ambiguous and omitted time bounds stay permissive and presets suppress stale values', () => {
  const id = 'searchOrgDevices';
  for (const query of [{ start:'1' },{ end:'0' },{ start:'-1d', end:'now' },{ start:'2.5', end:'1' },
    { start:'2', end:'02' },{ start:'9999999999999999999', end:'1' },{ start:'now', end:'0' }]) {
    assert.equal(preview(id,query).warnings, undefined);
  }
  const reversed = { start:'10', end:'2' };
  assert.equal(preview(id,reversed).warnings?.length, 1);
  const preset = preview(id,reversed,{ timeRange:'1h' });
  assert.equal(preset.warnings, undefined);
  assert.deepEqual(preset.request.query, { duration:'1h' });
});

test('omission never injects a driver, zero and false count, vocabulary warnings stay value-free', () => {
  assert.equal(preview('searchOrgDevices',{ clustered:false }).warnings, undefined);
  assert.equal(preview('searchOrgDevices',{ type:'ap', clustered:false }).warnings?.length, 1);
  assert.equal(preview('searchOrgDevices',{ type:'switch', band_24_power:0 }).warnings?.length, 1);
  const combined = preview('countOrgDevices',{ type:'ap', managed:'private-option' });
  assert.equal(combined.warnings?.length, 2);
  assert.ok(!JSON.stringify(combined.warnings).includes('private-option'));
  assert.equal(combined.request.query.managed, 'private-option');
  assert.equal(preview('searchOrgAlarms',{ group:'security,marvis' }).warnings, undefined);
  assert.equal(preview('searchOrgAlarms',{ group:'security,bad_cable,unknown' }).warnings?.length, 1);
  assert.equal(preview('searchOrgWirelessClientEvents',{ key_mgmt:'WPA2-PSK/CCMP,WPA3-SAE-FT' }).warnings, undefined);
  assert.throws(() => preview('searchOrgDevices',{ type:'unknown' }), /documented value/);
});
