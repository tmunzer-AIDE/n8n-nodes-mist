import test from 'node:test';
import assert from 'node:assert/strict';
import { compileQueryCsv } from '../scripts/query-csv.mjs';
import { buildRequest } from '../lib/preview.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import report from '../generated/parameter-review.json' with { type:'json' };
import { requiredInputs } from './smoke/verify-advisories.cjs';

const credentials = { cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' };
const cases = catalog.operations.flatMap(op => op.parameters.filter(p => p.csv).map(p => ({ op, p })));
const request = (op:typeof cases[number]['op'], queryParameters:object) => buildRequest(catalog, {
  scope:op.scope, resource:op.resource, operation:op.id, ...requiredInputs(op), queryParameters,
}, credentials);

test('compiled fields match all 25 reviewed CSV conflicts without changing scalar schemas', () => {
  assert.equal(new Set(cases.map(c => c.op.id)).size, 6);
  assert.equal(cases.length, 25);
  assert.deepEqual(['integer','boolean','enumWildcard'].map(k => cases.filter(c => c.p.csv.kind === k).length), [13,11,1]);
  const rows = report.rows.filter(r => r.recommendation === 'csv');
  assert.equal(rows.length, 25);
  for (const { op,p } of cases) {
    assert.deepEqual(rows.find(r => r.operation === op.id && r.parameter === p.name)?.csv, p.csv);
    assert.ok(p.in === 'query' && !p.required && !p.reference);
    const scalar = p.schema.enum?.[0] ?? (p.schema.type === 'integer' ? 0 : false);
    assert.deepEqual(request(op,{}).query, {});
    assert.deepEqual(request(op,{ [p.name]:scalar }).query, { [p.name]:scalar });
    const entries = p.schema.enum ?? (p.schema.type === 'integer' ? [-1,0,9,0] : [false,true]);
    for (const values of [entries, [scalar]]) {
      assert.deepEqual(request(op,{ [p.csv.inputName]:values }).query, { [p.name]:values.join(',') });
    }
    const list = { [p.csv.inputName]:entries };
    assert.throws(() => request(op, { ...list, [p.name]:scalar }), /either/);
    assert.throws(() => request(op, { [p.name]:scalar, ...list }), /either/);
    assert.throws(() => request(op, { [p.name]:entries.join(',') }));
    for (const invalid of [null, [], entries.join(','), [null], ['private-option'], [scalar,{}], [scalar,undefined]]) {
      assert.throws(() => request(op, { [p.csv.inputName]:invalid }), (e:Error) =>
        e.message.includes(p.name) && !e.message.includes('private-option'));
    }
  }
});

test('CSV discovery follows explicit typed evidence, checked overrides and collision-free input names', () => {
  const policies = { integer:'Reviewed list' };
  const schema = { type:'integer', examples:['-1,0', 2] };
  const description = 'Accepts multiple comma-separated integer values.';
  const base = { name:'other', in:'query', description, schema };
  function compile(overrides:object, policy = policies, others:object[] = []) {
    const field = { ...base, ...overrides };
    compileQueryCsv({ operations:[{ id:'renamed', parameters:[field,...others] }] }, policy);
    return field.csv;
  }
  assert.deepEqual(compile({}), { kind:'integer', inputName:'other_csv' });
  assert.equal(compile({}, {}), undefined);
  for (const fields of [{ required:true }, { in:'path' }, { reference:{ wire:'scalar' } },
    { description:'' }, { description:description + ' CSV is not supported.' },
    { schema:{ ...schema, examples:[1,2] } }, { schema:{ ...schema, examples:['1,,3'] } },
    { schema:{ ...schema, minimum:0 } }, { schema:{ ...schema, examples:['1,2',false] } }]) {
    assert.throws(() => compile(fields), /Unused/);
  }
  assert.throws(() => compile({}, { integer:'' }), /Invalid/);
  assert.throws(() => compile({}, policies, [{ ...base,name:'other_csv' }]), /collision/);
  const fields = { schema:{ type:'string', enum:['a','b'] },
    description:'A comma-separated list or `*` for all fields. enum: `a`, `b`' };
  assert.equal(compile(fields,{ enumWildcard:'Reviewed' }).kind,'enumWildcard');
  assert.throws(() => compile({ ...fields, schema:{ type:'string', enum:['a','c'] } },{ enumWildcard:'Reviewed' }), /Unused/);
});

test('SLE wildcard is exclusive, and CSV serialization preserves per-item applicability warnings', () => {
  const sle = catalog.operations.find(o => o.id === 'getSiteSleImpactSummary')!;
  assert.deepEqual(request(sle,{ fields_csv:['*'] }).query, { fields:'*' });
  for (const values of [['*','ap'],['ap','*'],['*','*'],['ap,band']]) assert.throws(() => request(sle,{ fields_csv:values }));
  const devices = catalog.operations.find(o => o.id === 'searchOrgDevices')!;
  const plan = request(devices,{ type:'switch',band_24_channel_csv:[0,1] });
  assert.equal(plan.query.band_24_channel, '0,1');
  assert.equal(plan.warnings?.length, 1);
  for (const entry of [1.5, '2', false, Infinity, NaN, Number.MAX_SAFE_INTEGER+1]) {
    assert.throws(() => request(devices,{ band_24_channel_csv:[entry] }), /integer/);
  }
});

test('all CSV modes reject bad inputs before dispatch and preserve resolved values through pagination', async () => {
  const node = new Mist();
  for (const { op,p } of cases) {
    const list = p.schema.enum?.slice(0,2) ?? (p.schema.type === 'boolean' ? [false,true] : [0,-5]);
    const input = p.csv.inputName;
    for (const mode of ['request','both','mock']) {
      const active = mode === 'request' && op.api.pagination ? 'apiFilters' : 'queryParameters';
      const params = [{ [input]:list },{ [input]:[] },{ [input]:list, [p.name]:list[0] }].map(fields => ({
        ...requiredInputs(op), scope:op.scope, resource:op.resource, operation:op.id, outputMode:'full', returnAll:true,
        executionMode:mode === 'request' ? 'request' : 'preview', previewOutput:mode,
        queryParameters:{ [input]:[] }, apiFilters:{ [input]:[] }, [active]:fields,
      }));
      const calls:any[] = [];
      const [items] = await node.execute.call({
        getInputData:() => params.map(() => ({ json:{} })), getNode:() => ({ name:'Synthetic',typeVersion:1.1 }),
        getNodeParameter:(key:string,i:number,fallback:unknown) => params[i][key] ?? fallback,
        getCredentials:async () => credentials, continueOnFail:() => true,
        helpers:{ httpRequest:async (options:any) => {
          calls.push(options.qs);
          const next = calls.length === 1 ? new URL(options.url).pathname + '?cursor=synthetic' : undefined;
          return { statusCode:200, headers:{}, body:{ results:[{}], next } };
        } },
      } as any);
      assert.equal(items[0].json.error, undefined, op.id + ' ' + items[0].json.error);
      assert.match(String(items[1].json.error), /at least one/);
      assert.match(String(items[2].json.error), /either/);
      assert.equal(calls.length, mode !== 'request' ? 0 : op.api.pagination ? 2 : 1);
      for (const query of calls) assert.equal(query[p.name], list.join(','));
      if (mode === 'both') assert.equal(items[0].json.request.query[p.name], list.join(','));
    }
  }
});
