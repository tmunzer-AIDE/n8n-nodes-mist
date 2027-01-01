// Exercise every generated trigger through the compiled node with no network access.
const assert = require('node:assert/strict');

function sample(schema, index = 0) {
  const branch = schema.oneOf ?? schema.anyOf ?? schema.allOf;
  if (branch) {
    const value = sample(branch[0], index);
    if (schema.readOnlyDiscriminator) distinguish(schema, branch[0], value);
    return value;
  }
  if (schema.format) return { uuid:'00000000-0000-4000-8000-' + String(index).padStart(12,'0'),
    ipv4:'192.0.2.1', ipv6:'2001:db8::1', email:'test@example.test', url:'https://example.test' }[schema.format];
  if (schema.enum) return schema.enum[index % schema.enum.length];
  const type = Array.isArray(schema.type) ? schema.type[0] : schema.type;
  if (type === 'object' || schema.properties) {
    const row = Object.fromEntries((schema.required ?? []).map(name => [name, sample(schema.properties[name], index)]));
    for (const { target, field, equals, kind, alternatives, and } of schema.requiredWhen ?? []) {
      if (kind === 'parent') continue;
      if (kind === 'absent' ? !Object.hasOwn(row, field) :
          (row[field] === equals || alternatives?.includes(row[field])) && (!and || row[and.field] === and.equals)) row[target] = sample(schema.properties[target], index);
    }
    return row;
  }
  if (type === 'array') return Array.from({ length: schema.minItems ?? 0 }, (_, i) => sample(schema.items, i));
  if (type === 'integer' || type === 'number') return (schema.minimum ?? 0) + index;
  if (type === 'null') return null;
  if (type === 'boolean') return false;
  return ('sample' + index).padEnd(schema.minLength ?? 0, 'x').slice(0, schema.maxLength);
}

function distinguish(schema, branch, body) {
  const unique = Object.keys(branch.properties).find(k => !branch.properties[k].readOnly &&
    schema.oneOf.every(other => other === branch || !other.properties[k]));
  if (unique && !Object.hasOwn(body, unique)) body[unique] = sample(branch.properties[unique]);
}

function* omissions(schema, path = 'Body') {
  for (const { field, equals, target, kind, and, override, provided, alternatives = [] } of schema.requiredWhen ?? []) {
    for (const driver of [equals, ...alternatives]) {
      const body = sample(schema);
      if (kind === 'absent') delete body[field];
      else if (kind !== 'parent') {
        const keys = field.split('.');
        const last = keys.pop();
        let row = body;
        for (const key of keys) row = row[key] ??= {};
        row[last] = driver;
      }
      if (provided) body[provided] = 'synthetic-private';
      if (and) body[and.field] = and.equals;
      delete body[target];
      yield { path:path + '.' + target, body, kind, override, extra:driver !== equals,
        root:kind === 'parent' ? { [field]:driver } : {} };
    }
  }
  for (const [key, child] of Object.entries(schema.properties ?? {})) {
    for (const c of omissions(child, path + '.' + key)) yield { ...c, body:{ ...sample(schema), [key]:c.body } };
  }
  if (schema.items) for (const c of omissions(schema.items, path + '[0]')) yield { ...c, body:[c.body] };
  if (typeof schema.additionalProperties === 'object') {
    for (const c of omissions(schema.additionalProperties, path + '.*')) yield { ...c, body:{ 'private-key':c.body } };
  }
  for (const branch of schema.allOf ?? []) yield* omissions(branch, path);
  for (const branch of schema.oneOf ?? []) {
    for (const c of omissions(branch, path)) {
      if (schema.readOnlyDiscriminator && branch.properties[schema.readOnlyDiscriminator].readOnly) {
        distinguish(schema, branch, c.body);
      }
      yield c;
    }
  }
}

async function verify(node, catalog, contracts) {
  const counts = { direct:{ POST:0, PUT:0 }, extended:{ POST:0, PUT:0 }, reviewed:{ POST:0, PUT:0 } };
  let extra = 0;
  for (const op of catalog.operations) {
    const schema = contracts[op.id]?.['application/json'];
    if (!schema) continue;
    for (const example of omissions(schema)) {
      Object.assign(example.body, example.root);
      const params = { operation:op.id, scope:op.scope, resource:op.resource, body:JSON.stringify(example.body) };
      for (const p of op.parameters.filter(p => p.required)) params[p.in + '_' + p.name] = p.checks?.includes('mac') ? '020000000001' : p.checks?.includes('uuid') ? '50000000-0000-4000-8000-000000000115' : p.schema.enum?.[0] ?? 'synthetic';
      const warnings = [];
      const [[item]] = await node.execute.call({
        getInputData:() => [{ json:{} }], getNode:() => ({ name:'Synthetic', typeVersion:1.1 }),
        getNodeParameter:(key, _, fallback) => params[key] ?? fallback, continueOnFail:() => true,
        getCredentials:async () => ({ cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID' }),
        addExecutionHints:(...hints) => warnings.push(...hints),
        helpers:{ httpRequest:() => assert.fail('Unexpected transport') },
      });
      const message = op.method === 'POST' ? item.json.error : item.json.warnings?.join(' ');
      assert.ok(message?.includes(example.path + ' is required'), op.id + ' ' + example.path + ' ' + (item.json.error ?? message));
      assert.ok(!message.includes('private-key') && !message.includes('synthetic-private'));
      if (op.method === 'PUT') {
        assert.equal(item.json.sentToMist, false);
        assert.equal(warnings[0].type, 'warning');
        assert.ok(warnings[0].message.includes(example.path));
        assert.ok(!Object.hasOwn(item.json.request, 'warnings'));
      }
      if (example.extra) extra++;
      else counts[example.override ? 'reviewed' : example.kind ? 'extended' : 'direct'][op.method]++;
    }
  }
  assert.deepEqual(counts, { direct:{ POST:161, PUT:203 }, extended:{ POST:40, PUT:78 }, reviewed:{ POST:14, PUT:22 } });
  assert.equal(extra, 89);
}
module.exports = { verify, sample };
if (require.main === module) {
  const root = '/opt/mist-prototype/dist/nodes/Mist/';
  const { Mist } = require(root + 'Mist.node.js');
  verify(new Mist(), require(root + 'generated/catalog.json'), require(root + 'generated/payloads.json'))
    .then(() => console.log('Verified 215 POST errors, 303 PUT warnings and 89 additional enum alternatives through Mist in isolated n8n.'))
    .catch(error => { console.error(error); process.exitCode = 1; });
}
