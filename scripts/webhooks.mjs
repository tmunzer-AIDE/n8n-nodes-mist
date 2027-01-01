// Inbound schemas only. Subscription eligibility is independent of payload support.
const envelope = ['events', 'topic'];
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const ensure = (ok, message) => { if (!ok) throw Error('Webhook contract: ' + message); };

function resolve(spec, schema, depth = 0) {
  ensure(record(schema) && depth < 16, 'missing or recursive schema');
  if (!schema.$ref) return schema;
  const { $ref, ...siblings } = schema;
  const name = /^#\/components\/schemas\/([\w.-]+)$/.exec($ref)?.[1];
  ensure(name && Object.hasOwn(spec.components.schemas, name) &&
    Object.keys(siblings).every(k => ['description','summary'].includes(k)), 'unsupported reference ' + $ref);
  return { ...resolve(spec, spec.components.schemas[name], depth + 1), ...siblings };
}

function hint(spec, input, depth = 0) {
  const schema = resolve(spec, input);
  const types = [schema.type].flat().filter(t => t !== 'null');
  ensure(depth < 16 && types.length === 1 && !schema.oneOf && !schema.anyOf && !schema.allOf &&
    ['string','object','array','boolean','number','integer'].includes(types[0]), 'ambiguous event schema');
  const result = { type: types[0] };
  if (Array.isArray(schema.type) && schema.type.includes('null')) result.nullable = true;
  for (const key of ['description','format','enum','minimum','maximum','minLength','minItems','deprecated','uniqueItems']) {
    if (schema[key] !== undefined) result[key] = schema[key];
  }
  if (result.type === 'array') result.items = hint(spec, schema.items, depth + 1);
  if (result.type === 'object') {
    result.required = schema.required ?? [];
    result.properties = Object.fromEntries(Object.entries(schema.properties ?? {}).map(([key, child]) =>
      [key, hint(spec, child, depth + 1)]));
    ensure(result.required.every(key => Object.hasOwn(result.properties, key)), 'missing required event property');
    if (schema.additionalProperties === true) result.open = true;
    else if (record(schema.additionalProperties)) result.additionalProperties = hint(spec, schema.additionalProperties, depth + 1);
  }
  return result;
}

// Synthesize from schema alone. Never copy example values, defaults or arbitrary dictionary entries.
function sample(field, key) {
  if (field.enum) return field.enum[0];
  switch (field.type) {
    case 'object': return Object.fromEntries(Object.entries(field.properties).map(([k, v]) => [k, sample(v, k)]));
    case 'array': return [sample(field.items, key)];
    case 'boolean': return false;
    case 'integer':
    case 'number': return Math.min(field.maximum ?? Infinity, Math.max(field.minimum ?? 0, key === 'timestamp' ? 1700000000 : 1));
    case 'string':
      if (field.format === 'uuid' || ['site_id','org_id'].includes(key)) {
        const suffix = key === 'org_id' ? 1 : key === 'site_id' ? 2 : 3;
        return '50000000-0000-4000-8000-00000000000' + suffix;
      }
      if (/mac|bssid/.test(key)) return '020000000001';
      if (/^(.*_)?ip$/.test(key)) return '192.0.2.1';
      if (/email/.test(key)) return 'demo@example.invalid';
      return 'synthetic'.padEnd(field.minLength ?? 0, 'x');
  }
}

export function compileWebhooks(spec, policy) {
  ensure(record(policy) && Object.keys(policy).sort().join() === 'diagnostic,requireEnvelope' &&
    record(policy.requireEnvelope) && Array.isArray(policy.diagnostic), 'invalid policy');
  const diagnostics = new Set(policy.diagnostic);
  ensure(diagnostics.has('ping') && diagnostics.size === policy.diagnostic.length, 'invalid diagnostic policy');
  const unused = new Set([...Object.keys(policy.requireEnvelope), ...diagnostics]);
  const contracts = new Map();
  for (const [source, path] of Object.entries(spec.webhooks ?? {})) {
    const post = path.post;
    const media = post?.requestBody?.content?.['application/json'];
    ensure(media && post.responses?.['200'] && !['put','get','patch','delete'].some(k => path[k]), source + ' needs JSON POST and 200');
    const headers = [...(path.parameters ?? []), ...(post.parameters ?? [])].filter(p => p.in === 'header');
    for (const name of ['x-mist-signature-v2','x-mist-signature']) {
      const match = headers.filter(p => p.name.toLowerCase() === name);
      ensure(match.length === 1 && resolve(spec, match[0].schema).type === 'string', source + ' invalid ' + name);
    }
    const body = resolve(spec, media.schema);
    const literal = resolve(spec, body.properties?.topic);
    const topic = literal.enum?.[0];
    ensure(body.type === 'object' && literal.type === 'string' && Array.isArray(literal.enum) &&
      literal.enum.length === 1 && typeof topic === 'string' && /^[a-z0-9][a-z0-9_-]*$/.test(topic) &&
      !contracts.has(topic), source + ' ambiguous topic');
    const events = resolve(spec, body.properties.events);
    const event = hint(spec, events.items);
    ensure(events.type === 'array' && event.type === 'object' && !event.nullable &&
      Object.keys(event.properties).length && (events.minItems ?? 0) <= 1, topic + ' invalid events');
    const examples = Object.values(media.examples ?? {});
    ensure(examples.length && examples.every(({value}) => value?.topic === topic && Array.isArray(value.events) &&
      value.events.length && value.events.every(record)), topic + ' conflicting example');
    const required = body.required ?? [];
    const missing = envelope.filter(k => !required.includes(k));
    ensure(required.every(k => envelope.includes(k)) &&
      JSON.stringify(policy.requireEnvelope[topic]) === JSON.stringify(missing.length ? missing : undefined),
      topic + ' review envelope policy');
    // Only scope fields are interpreted by the receiver. Examples may contain
    // placeholders. Report their wire mismatch without retaining the value.
    const scopeFields = ['org_id','site_id'].filter(key=>Object.hasOwn(event.properties,key));
    const exampleWarnings = scopeFields.filter(key=>examples.some(({value})=>value.events.some(row=>{
      if (!Object.hasOwn(row,key)) return false;
      const field=event.properties[key];
      if (row[key]===null) return !field.nullable;
      return typeof row[key]!=='string' || (field.format==='uuid' &&
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(row[key]));
    })));
    unused.delete(topic);
    contracts.set(topic, { topic, source, diagnostic: diagnostics.has(topic), managedRegistration: false,
      method: 'POST', contentType: 'application/json', acknowledgment: 200, signatureHeader: 'X-Mist-Signature-v2',
      nullableScope:scopeFields.filter(k=>event.properties[k].nullable), exampleWarnings,
      required: envelope, oasRequired: required, enforcedByPolicy: missing, event });
  }
  ensure(contracts.size && !unused.size, 'unused policies or empty catalog ' + [...unused].join(', '));
  const topics = [...contracts.values()].sort((a,b) => a.topic < b.topic ? -1 : 1);
  const fixtures = topics.map(({topic,event}) => ({topic, events: [sample(event, '')]}));
  const overrides = topics.filter(t => t.enforcedByPolicy.length).length;
  const markdown = [
    '# Inbound Mist webhook coverage', '',
    'OAS ' + spec.info.version + ' covers ' + topics.length + ' JSON POST topics. ' + overrides +
      ' need additional envelope checks. All declare both signature headers and HTTP 200. Only v2 is intended for verification.', '',
    'Inbound definitions alone grant no subscription rights. See [managed candidates](webhook-registration.md). Event fields are output hints. Preserve unknown attributes and original timestamps. A missing scope ID is not proof of ownership.', '',
    '[Contracts and field help](../generated/webhook-coverage.json) · [Synthetic deliveries](../generated/webhook-fixtures.json)', '',
    '| Wire topic | Purpose | Event fields | Required scope IDs | Additional envelope checks | Nullable event IDs | Example ID mismatches |',
    '| --- | --- | ---: | --- | --- | --- | --- |',
    ...topics.map(t => '| ' + [t.topic, t.diagnostic ? 'Diagnostic' : 'Event', Object.keys(t.event.properties).length,
      t.event.required.filter(k => ['site_id','org_id'].includes(k)).join(', ') || 'None',
      t.enforcedByPolicy.join(', ') || 'None', t.nullableScope.join(', ') || 'None', t.exampleWarnings.join(', ') || 'None'].join(' | ') + ' |'), ''
  ].join('\n');
  return { report: { version: spec.info.version, topics }, fixtures, markdown };
}
