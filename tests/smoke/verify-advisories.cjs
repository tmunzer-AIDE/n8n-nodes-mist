// Shared cases for the disposable native n8n workflow and node execution tests.
const assert = require('node:assert/strict');
const uuid = '50000000-0000-4000-8000-000000000001';
const locator = value => ({ __rl:true, mode:'id', value });

function requiredInputs(op) {
  const inputs = {};
  for (const p of op.parameters.filter(p => p.required)) {
    const value = p.semantic?.rule === 'scope' ? uuid : p.checks?.includes('mac') ? '020000000001' : p.checks?.includes('uuid') ? uuid : p.schema.enum?.[0] ?? 'demo';
    inputs[p.in + '_' + p.name] = p.in === 'path' && (op.lookups?.[p.name] || ['site_id','org_id'].includes(p.name))
      ? locator(value) : value;
  }
  return inputs;
}

function* warningCases(operations) {
  for (const op of operations) for (const p of op.parameters) for (const rule of p.queryWarnings ?? []) {
    const name = p.name;
    if (rule.rule === 'order') {
      const now = Math.floor(Date.now()/1000);
      const target = op.parameters.some(q => q.semantic?.rule === 'target') ? { mac:'020000000001' } : {};
      yield { op, rule, name, bad:{ ...target, start:String(now-60), end:String(now-120) },
        good:{ ...target, start:String(now-120), end:String(now-60) }, omitted:target };
    } else if (rule.rule === 'vocabulary') {
      const first = rule.values[0];
      const valid = rule.comma ? rule.values.join(',') : first;
      yield { op, rule, name, bad:{ [name]:(rule.comma ? first + ',' : '') + 'private-option' }, good:{ [name]:valid } };
    } else {
      const peer = op.parameters.find(q => q.in === 'query' && q.name === rule.driver);
      const mismatch = (peer.schema.enum ?? [false,true]).find(v => !rule.values.includes(v));
      assert.notEqual(mismatch, undefined);
      const value = p.schema.enum?.[0] ?? (p.schema.type === 'boolean' ? false : p.schema.type === 'integer' ? 0 :
        p.checks ? uuid : name === 'managed' ? 'false' : 'private-filter');
      yield { op, rule, name, bad:{ [name]:value, [rule.driver]:mismatch }, good:{ [name]:value, [rule.driver]:rule.values[0] } };
    }
  }
}

async function verifyAdvisories(node, operations) {
  const counts = { order:0, applicability:0, vocabulary:0 };
  for (const { op, rule, name, bad, good, omitted } of warningCases(operations)) {
    const label = [op.id,name,rule.rule].join('.');
    const inputs = requiredInputs(op);
    for (const mode of ['preview','mock','both','request']) {
      const request = mode === 'request';
      const calls = [], hints = [];
      const queries = [bad, good, omitted ?? {}];
      const params = queries.map(fields => ({
        ...inputs, scope:op.scope, resource:op.resource, operation:op.id, outputMode:'full',
        previewOutput:mode === 'preview' ? 'request' : mode, executionMode:request ? 'request' : 'preview',
        [request && op.api.pagination ? 'apiFilters' : 'queryParameters']:fields,
      }));
      const [items] = await node.execute.call({
        getInputData:() => params.map(() => ({ json:{} })), getNode:() => ({ name:'Synthetic', typeVersion:1.1 }),
        getNodeParameter:(key,i,fallback) => params[i][key] ?? fallback, continueOnFail:() => false,
        getCredentials:async () => ({ cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' }),
        addExecutionHints:hint => hints.push(hint),
        helpers:{ httpRequest:async options => {
          calls.push(options.qs);
          const window = { start:1735689600, end:1735693200, interval:60, page:1, limit:50 };
          const body = op.api.series ? { ...window, rt:[], ...(op.path.includes('/marvisclient/') ? { avg_cpu:[] } : { results:[] }) }
            : op.api.response === 'array' ? [] : { ...window, results:[], total:0 };
          return { statusCode:200, headers:{}, body };
        } },
      });
      assert.equal(calls.length, request ? 3 : 0, label);
      assert.equal(items.length, 3, label);
      assert.equal(hints.length, 1, label + ' ' + JSON.stringify(hints));
      assert.equal(hints[0].type, 'warning');
      assert.ok(hints[0].message.startsWith('Item 1. '), label);
      assert.ok(hints[0].message.includes('Query.' + name), label);
      assert.ok(!hints[0].message.includes('private-'), label);
      for (const [i,item] of items.entries()) {
        assert.equal(item.pairedItem.item, i);
        const preview = mode === 'preview' || mode === 'both';
        if (preview && !i) assert.deepEqual(item.json.warnings, [hints[0].message.slice(8)], label);
        else assert.equal(item.json.warnings, undefined, label);
        if (!preview && !request) continue;
        const wire = request ? calls[i] : item.json.request.query;
        for (const [key,value] of Object.entries(queries[i])) assert.deepEqual(wire[key], value, label + '.' + key);
        if (i === 2) assert.ok(!Object.hasOwn(wire,name), label);
      }
    }
    counts[rule.rule]++;
  }
  assert.deepEqual(counts, { order:196, applicability:81, vocabulary:22 });
}
module.exports = { warningCases, requiredInputs, verifyAdvisories };
if (require.main === module) {
  const root = '/opt/mist-prototype/dist/nodes/Mist/';
  const { Mist } = require(root + 'Mist.node.js');
  verifyAdvisories(new Mist(), require(root + 'generated/catalog.json').operations)
    .then(() => console.log('Verified 299 advisory rules in all Preview outputs and synthetic API Request, including clean and omitted inputs.'))
    .catch(error => { console.error(error); process.exitCode = 1; });
}
