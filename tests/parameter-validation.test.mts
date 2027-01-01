import { readdirSync, readFileSync } from 'node:fs';
import { validPayloadFormat } from '../lib/payload-formats.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import report from '../generated/parameter-validation-coverage.json' with { type:'json' };
import { parameterCoverage } from '../scripts/parameter-validation.mjs';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import contracts from '../nodes/Mist/generated/payloads.json' with { type:'json' };
import { verifyParameters } from './smoke/verify-parameters.cjs';

test('parameter assessment covers each effective annotation once and isolates NameID', () => {
  assert.deepEqual(report.totals, { constraints:1523, actions:1028, automatic:1522, direct:1518, csv:4, manual:1 });
  assert.equal(new Set(report.rows.map(r => [r.operation, r.location, r.parameter, r.keyword].join('/'))).size, 1523);
  assert.deepEqual(report.rows.filter(r => r.disposition === 'manual').map(r => [r.operation,r.parameter]),
    [['searchOrgPskPortalLogs','name_id']]);
  assert.equal(report.rows.find(r => r.operation === 'getOrgInventory' && r.parameter === 'site_id')?.rule, 'Single UUID');
});

test('CSV requires agreement, and unknown patterns or conflicting response examples stay manual', () => {
  const id = '00000000-0000-0000-0000-000000000001';
  const base = { type:'string', format:'uuid' };
  const csv = { name:'ids', in:'query', description:'Accepts comma-separated values.',
    reference:{ wire:'csv' }, schema:{ ...base, examples:[id + ',' + id] } };
  const parameters = [csv, { ...csv, name:'noExample', schema:base },
    { ...csv, name:'badList', schema:{ ...base, examples:[id + ','] } },
    { ...csv, name:'unsupported', description:'Comma-separated values are not supported.' },
    { name:'unknown', in:'path', schema:{ type:'string', pattern:'^other$' } },
    { name:'label', in:'query', schema:base }];
  const schema = { type:'array', items:{ properties:{ label:{ type:'string', examples:['free text'] } } } };
  const spec = { paths:{ '/items':{ get:{ responses:{ 200:{ content:{ 'application/json':{ schema } } } } } } } };
  const { report } = parameterCoverage(spec, { operations:[{ id:'renamed', method:'GET', path:'/items', parameters }] });
  assert.equal(report.rows[0].rule, 'UUID per CSV element');
  assert.ok(report.rows.slice(1).every((r:any) => r.disposition === 'manual'));
});


test('all generated parameter checks run before file handling or HTTP', async () => {
  await verifyParameters(new Mist(), catalog, contracts);
});

test('exclusions require a matching response conflict and cannot silently become stale', () => {
  const parameters = [{ name:'subject', in:'query', schema:{ type:'string', format:'uuid' } }];
  const example = { type:'string', examples:['external'] };
  const schema = { type:'array', items:{ properties:{ subject:example } } };
  const spec = { paths:{ '/items':{ get:{ responses:{ 200:{ content:{ 'application/json':{ schema } } } } } } } };
  const compile = (rules:object) => parameterCoverage(spec, { operations:[
    { id:'demo', method:'GET', path:'/items', parameters:structuredClone(parameters) },
  ] }, rules);
  const policy = { demo:{ 'query.subject':{ format:'uuid', reason:'conflicting response' } } };
  assert.throws(() => compile({}), /Unreviewed/);
  assert.equal(compile(policy).report.totals.manual, 1);
  assert.throws(() => compile({ ...policy, stale:policy.demo }), /Unused/);
  example.examples = [];
  assert.throws(() => compile(policy), /Incompatible/);
});

test('bundled workflows use valid literal identifiers in paths, selectors and filters', () => {
  const operations = new Map(catalog.operations.map(op => [op.id, op]));
  let checked = 0;
  for (const file of readdirSync('examples').filter(name => name.endsWith('.json'))) {
    const workflow = JSON.parse(readFileSync('examples/' + file, 'utf8'));
    for (const { parameters: fields } of workflow.nodes) {
      const op = operations.get(fields.operation);
      for (const p of op?.parameters ?? []) {
        const check = p.checks?.[0];
        if (!['uuid', 'uuidCsv', 'mac'].includes(check)) continue;
        const inputs = p.in === 'path' ? [fields['path_' + p.name]] : [
          fields['query_' + p.name],
          ...[fields.queryParameters, fields.apiFilters].flatMap(filters =>
            [filters?.[p.name], filters?.[p.reference?.inputName]]),
        ];
        for (const input of inputs.flat()) {
          const value = input?.__rl ? input.value : input;
          if (value == null || value === '' || String(value).startsWith('=')) continue;
          const values = check === 'uuidCsv' ? value.split(',') : [value];
          for (const id of values) {
            assert.ok(check === 'mac' ? /^[a-f0-9]{12}$/i.test(id) : validPayloadFormat(id, 'uuid'),
              [file, op.id, p.name].join(' '));
            checked++;
          }
        }
      }
    }
  }
  assert.ok(checked >= 132);
});
