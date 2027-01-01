import assert from 'node:assert/strict';
import test from 'node:test';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import { compileQueryChecks, queryEvidence } from '../scripts/query-constraints.mjs';
import { parameterReview } from '../scripts/parameter-review.mjs';
import review from '../generated/parameter-review.json' with { type: 'json' };

test('Phase 5B counts each candidate rule once and separates existing restrictions', () => {
  assert.deepEqual(review.scanned, { path: 1583, query: 2390 });
  assert.deepEqual(review.totals, { automatic: 69, warning: 299, csv: 25, semanticCheck: 18, semanticWarning: 3, override: 0, manual: 384, covered: 8 });
  const keys = review.rows.map(r => [r.operation, r.location, r.parameter, r.rule].join('/'));
  assert.equal(new Set(keys).size, keys.length);
  const count = (rule: string) => review.rows.filter(r => r.rule === rule).length;
  assert.deepEqual(['unique','single','integerText','suffix','wildcard'].map(count), [7,4,1,57,8]);
  assert.deepEqual(['order','applicability','vocabulary'].map(count), [196,81,22]);
  assert.equal(review.rows.filter(r => r.rule === 'suffix' && r.explicitList).length, 24);
  assert.equal(review.rows.filter(r => r.rule === 'typedCsv' && r.type === 'boolean').length, 11);
  assert.ok(!review.rows.some(r => r.parameter === 'name_id' && r.recommendation === 'automatic'));
});

test('description evidence cannot enable runtime checks or silently broaden CSV and wildcard restrictions', () => {
  const wildcard = 'Use prefix* or *substring*. Suffix-only wildcards are not supported.';
  const parameters = [
    { name: 'term', description: wildcard, schema: { type: 'string', examples: ['*abc'] } },
    { name: 'list', description: wildcard + ' Accepts multiple comma-separated values.', schema: { type: 'string' } },
    { name: 'literal', description: '', schema: { type: 'string', examples: ['a,b'] } },
    { name: 'kind', description: '', schema: { type: 'string', enum: ['a','b'] } },
    { name: 'port', description: 'When `kind`==`a`, port ID', schema: { type: 'string' } },
  ].map(p => ({ ...p, in: 'query' }));
  const catalog = { operations: [{ id: 'unrelated', parameters }] };
  const original = structuredClone(catalog);
  const { report } = parameterReview(catalog, 'fixture');
  assert.deepEqual(catalog, original);
  assert.deepEqual(report.rows.map((r: any) => r.rule), ['wildcard','suffix','textList','example','applicability']);
  assert.equal(report.rows[1].explicitList, true);
  assert.equal(report.rows[4].recommendation, 'warning');
});

test('all blocking rules are compiled once and the report agrees with the catalog', () => {
  const active = review.rows.filter(r => r.compiledCheck);
  assert.equal(review.compiled, 69);
  assert.equal(active.length, 69);
  assert.equal(new Set(active.map(r => r.operation)).size, 22);
  assert.ok(review.rows.every(r => Boolean(r.compiledCheck) === (r.recommendation === 'automatic')));
  const keys = catalog.operations.flatMap(op => op.parameters.flatMap(p =>
    (p.queryChecks ?? []).map(check => [op.id,p.in,p.name,check].join('/'))));
  assert.deepEqual(keys.sort(), active.map(r => [r.operation,r.location,r.parameter,r.compiledCheck].join('/')).sort());
});

test('query checks follow resolved evidence and ignore contradictory descriptions and examples', () => {
  const wildcard = 'Use prefix* or *substring*. Suffix-only wildcards are not supported.';
  const single = 'Use a single value; comma-separated values are not supported.';
  const list = 'Accepts multiple comma-separated values.';
  const integer = 'Accepts multiple comma-separated integer values.';
  const rules = (description:string, examples:unknown[] = [], extra = {}) => queryEvidence({
    in:'query', name:'unrelated', description, schema:{ type:'string', examples }, ...extra,
  }).checks;
  assert.deepEqual(rules(wildcard + list), ['suffixCsv']);
  assert.deepEqual(rules(wildcard + list, ['a,*b']), []);
  assert.deepEqual(rules(wildcard + list, [], { reference:{ wire:'scalar' } }), []);
  assert.deepEqual(rules(wildcard, [], { in:'path' }), []);
  assert.deepEqual(rules(single + list), []);
  assert.deepEqual(rules(single, ['a,b']), []);
  assert.deepEqual(rules(integer, ['0,-4', 7]), ['integerText']);
  assert.deepEqual(rules(integer, ['0,1.2']), []);
  assert.deepEqual(rules(integer, [1]), []);
  assert.deepEqual(rules('', ['1,2']), []);
  assert.deepEqual(rules('', [], { schema:{ type:'array', uniqueItems:true, items:{ type:'integer' } } }), []);
});

test('a reviewed query exclusion disables only its exact check and fails when stale', () => {
  const field = { in:'query', name:'serial', schema:{ type:'string' },
    description:'Use a single value; comma-separated values are not supported. Use prefix* or *substring*. Suffix-only wildcards are not supported.' };
  const data = { operations:[{ id:'renamed', parameters:[field] }] };
  const exception = { operation:'renamed', parameter:'serial', check:'single', reason:'Reviewed conflicting list support' };
  const excluded = compileQueryChecks(data, [exception]);
  assert.deepEqual(field.queryChecks, ['suffix']);
  assert.equal(parameterReview(data, 'test', excluded).report.rows.find((r:any) => r.rule === 'single').exclusion, exception.reason);
  compileQueryChecks(data);
  assert.deepEqual(field.queryChecks, ['single','suffix']);
  assert.throws(() => compileQueryChecks(data, [exception,exception]), /Invalid query exclusion/);
  assert.throws(() => compileQueryChecks(data, [{ ...exception, reason:' ' }]), /Invalid query exclusion/);
  assert.throws(() => compileQueryChecks(data, [{ ...exception, check:'suffixCsv' }]), /Unused or incompatible/);
  field.description = '';
  assert.throws(() => compileQueryChecks(data, [exception]), /Unused or incompatible/);
});
