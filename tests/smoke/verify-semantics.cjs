const assert = require('node:assert/strict');
const { requiredInputs } = require('./verify-advisories.cjs');
const id = '50000000-0000-4000-8000-000000000001';
const other = '50000000-0000-4000-8000-000000000002';
const mac = '020000000001';
const locator = value => ({ __rl:true, mode:'id', value });

function* semanticCases(operations) {
  for (const op of operations) for (const p of op.parameters) {
    if (!p.semantic) continue;
    const { rule } = p.semantic;
    const entry = (query, error, warning, extra = {}) => ({ op, parameter:p.name, rule, query, error, warning, extra });
    switch (rule) {
      case 'scope':
        for (const scope of ['site','client','ap','gateway','switch']) {
          const inputs = value => ({ path_scope:scope, path_scope_id:locator(value), ...(op.hasBody && { body:'{}' }) });
          yield entry({},undefined,undefined,inputs(scope === 'site' ? id : scope === 'client' ? mac : other));
          yield entry({},'scope_id',undefined,inputs(scope === 'site' ? other : scope === 'client' ? id : mac));
        }
        break;
      case 'subject':
        for (const user_type of ['client','asset','sdkclient']) {
          yield entry({ user_type, user:user_type === 'sdkclient' ? id : mac });
          yield entry({ user_type, user:user_type === 'sdkclient' ? mac : id },'user');
        }
        yield entry({ user:'manual' });
        break;
      case 'namedUuid':
        yield entry({ [p.name]:id + ',' + other });
        yield entry({ [p.name]:id + ',private-invalid' },p.name);
        break;
      case 'membership':
        yield entry({ match:'ssid', type:'vlan,match' });
        yield entry({ match:'ssid', type:'vlan' },undefined,'Query.match');
        yield entry({ match:'ssid' });
        break;
      case 'metric':
        yield entry({ switch_mac:mac, type:'active_ports_summary' });
        yield entry({ switch_mac:mac },undefined,'Query.switch_mac');
        break;
      case 'target':
        yield entry({ mac });
        yield entry({ site_id:id });
        yield entry({ mac, site_id:id });
        yield entry({},'Query.mac');
        break;
      case 'window':
        yield entry({ mac, start:'-7d', end:'now' });
        yield entry({ mac, start:'-8d', end:'now' },undefined,'last 7 days');
        break;
      default: assert.fail('Unexpected semantic rule');
    }
  }
}

async function verifySemantics(node, operations) {
  const keys = new Set();
  for (const { op, parameter, rule, query, error, warning, extra } of semanticCases(operations)) {
    keys.add(op.id + '.' + parameter + '.' + rule);
    for (const mode of ['preview','mock','both','request']) {
      const request = mode === 'request';
      const params = { ...requiredInputs(op), ...extra, scope:op.scope, resource:op.resource, operation:op.id,
        executionMode:request ? 'request' : 'preview', previewOutput:mode === 'preview' ? 'request' : mode,
        ['confirm_' + op.id]:true, [request && op.api.pagination ? 'apiFilters' : 'queryParameters']:query,
        outputMode:'full' };
      const sent = [], hints = [];
      const [[item]] = await node.execute.call({
        getInputData:() => [{ json:{} }], getNode:() => ({ name:'Synthetic', typeVersion:1.1 }),
        getNodeParameter:(key,i,fallback) => params[key] ?? fallback, continueOnFail:() => true,
        getCredentials:async () => ({ cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' }),
        addExecutionHints:hint => hints.push(hint),
        helpers:{ httpRequest:async options => {
          sent.push(options);
          const body = op.api.response === 'results' ? { results:[{}], total:1 } : op.api.response === 'array' ? [{}] : {};
          return { statusCode:200, headers:{}, body };
        } },
      });
      const label = [op.id,rule,mode,item.json.error].join(' ');
      assert.equal(sent.length, request && !error ? 1 : 0, label);
      if (error) {
        assert.ok(item.json.error?.includes(error), label);
        assert.ok(!item.json.error.includes('private-invalid'));
        continue;
      }
      assert.equal(item.json.error, undefined, label);
      assert.equal(hints.length, warning ? 1 : 0, label);
      if (warning) assert.ok(hints[0].message.includes(warning));
      if (mode === 'mock') continue;
      const wire = request ? sent[0].qs : item.json.request.query;
      for (const [k,v] of Object.entries(query)) assert.equal(wire[k],v,label);
      if (!request && warning) assert.ok(item.json.warnings[0].includes(warning));
    }
  }
  assert.equal(keys.size,21);
}
module.exports = { semanticCases, verifySemantics };
if (require.main === module) {
  const root = '/opt/mist-prototype/dist/nodes/Mist/';
  const { Mist } = require(root + 'Mist.node.js');
  verifySemantics(new Mist(), require(root + 'generated/catalog.json').operations)
    .then(() => console.log('Verified all 21 semantic rules in Preview, Mock, combined and synthetic API Request.'))
    .catch(error => { console.error(error); process.exitCode = 1; });
}
