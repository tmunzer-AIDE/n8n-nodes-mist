import { resolveSchema, schemaType, shape } from './oas-schema.mjs';

// Policies explain semantics the wire types cannot express. Resolve them at
// generation time so the node only needs the checked per-operation projection.
export function policyRegistry(policies = {}) {
  const claimed = new Set();
  for (const [kind, rule] of Object.entries(policies)) {
    if (!rule.reason || !Array.isArray(rule.methods) || !rule.methods.length ||
        !Array.isArray(rule.responses) || !rule.responses.length) throw Error('Invalid mock policy ' + kind);
  }
  return {
    select(op, schema) {
      const matches = [];
      for (const [kind, rule] of Object.entries(policies)) {
        if (!rule.methods.includes(op.method) || (rule.suffix && !op.path.endsWith(rule.suffix))) continue;
        for (const name of rule.responses) {
          if (schema?.$ref !== '#/components/schemas/' + name) continue;
          claimed.add([kind, op.method, name].join(':'));
          matches.push({ kind, rule });
        }
      }
      if (matches.length > 1) throw Error('Ambiguous mock policies for ' + op.id);
      return matches[0];
    },
    verify() {
      for (const [kind, rule] of Object.entries(policies)) {
        for (const method of rule.methods) for (const name of rule.responses) {
          const key = [kind, method, name].join(':');
          if (!claimed.has(key)) throw Error('Unused mock policy ' + key);
        }
      }
    },
  };
}

export function compilePolicy(spec, op, schema, selected, mock, resample) {
  const { kind, rule } = selected;
  const route = spec.paths[op.path][op.method.toLowerCase()];
  const request = resolveSchema(spec, route.requestBody).content?.['application/json']?.schema;
  const resolve = v => shape(spec, v);
  const input = resolve(request), output = resolve(schema);
  const inputs = [];
  const check = (ok, field) => {
    if (!ok) throw Error('Invalid mock policy ' + kind + ' for ' + op.id + ' at ' + field);
  };
  function field(parent, key, type, write = false) {
    const value = resolve(parent.properties?.[key]);
    check(!parent.writeOnly && !value.writeOnly && (!write || (!value.readOnly && !parent.readOnly)) &&
      schemaType(value) === type && !['password','binary','byte'].includes(value.format), key);
    return value;
  }
  const property = (key, type) => field(input, key, type, true);
  const items = (list, type) => {
    const item = resolve(list.items);
    check(list.type === 'array' && schemaType(item) === type && !item.writeOnly, 'items');
    return item;
  };
  const path = (key, target) => {
    const p = op.parameters.find(p => p.in === 'path' && p.name === key && p.required);
    const index = op.path.split('/').indexOf('{' + key + '}');
    check(index > 0 && p?.schema.type === 'string' && (key.endsWith('_mac') ?
      p.schema.pattern === '^[0-9a-fA-F]{12}$' : p.schema.format === 'uuid'), key);
    inputs.push('path.' + key + ' → ' + target);
    return index;
  };
  const policy = { kind };
  const fixture = mock.body;
  check(!output.writeOnly && !input.writeOnly && !input.readOnly, 'root schema');
  switch (kind) {
    case 'deviceMac':
      field(output, 'mac', 'string');
      policy.index = path('device_mac', 'mac');
      check(op.path.endsWith('/{device_mac}'), 'terminal device MAC');
      break;
    case 'recording': {
      const item = items(output, 'object');
      check(Array.isArray(fixture) && fixture.length && field(item, 'id', 'string').format === 'uuid', 'id');
      const types = field(item, 'type', 'string').enum;
      check(['client','asset','sdkclient'].every(t => types?.includes(t)), 'type');
      check(field(item, 'sdkclient_id', 'string').format === 'uuid', 'sdkclient_id');
      field(item, 'mac', 'string');
      field(item, 'name', 'string');
      const duration = field(item, 'duration', 'integer');
      check(Number.isSafeInteger(rule.maxDuration) && rule.maxDuration > 0 &&
        Number(/max is (\d+)/i.exec(duration.description)?.[1]) === rule.maxDuration, 'maxDuration');
      policy.maxDuration = rule.maxDuration;
      if (op.method !== 'POST') policy.index = path('rfdiag_id', '[0].id');
      if (op.method !== 'GET') {
        check(property('duration', 'integer').maximum >= rule.maxDuration &&
          property('sdkclient_id', 'string').format === 'uuid', 'recording fields');
        property('mac', 'string');
        property('name', 'string');
        policy.types = property('type', 'string').enum;
        check(policy.types?.every(t => types.includes(t)) && input.required.includes('type'), 'type');
        for (const key of ['name','type','duration','mac','sdkclient_id']) inputs.push('body.' + key + ' → [0].' + key);
        if (op.method === 'POST') policy.owner = path('site_id', 'synthetic recording ID');
      }
      mock.body = [fixture[0]];
      break;
    }
    case 'automation': {
      property('dryrun', 'boolean');
      field(output, 'started', 'boolean');
      inputs.push('body.dryrun → started');
      if (input.properties.macs) {
        items(property('macs', 'array'), 'string');
        const devices = field(output, 'devices', 'object');
        field(resolve(devices.additionalProperties), 'valid', 'boolean');
        const ref = output.properties.devices.$ref;
        const description = ref ? resolve({ $ref: ref }).description : devices.description;
        check(/MAC address/i.test(description), 'device keys');
        policy.devices = true;
        inputs.push('body.macs[] → devices keys');
      }
      break;
    }
    case 'assignment': {
      const keys = rule.targets.filter(k => output.properties?.[k]);
      check(keys.length === 1 && ['accepted_maps','rejected_maps','moved'].includes(keys[0]), 'assignment result');
      policy.target = keys[0];
      policy.source = policy.target === 'moved' ? 'macs' : 'map_ids';
      const src = items(property(policy.source, 'array'), 'string');
      const dest = items(field(output, policy.target, 'array'), 'string');
      if (policy.source === 'map_ids') check(src.format === 'uuid' && dest.format === 'uuid', 'map IDs');
      else items(field(output, 'locked', 'array'), 'string');
      inputs.push('body.' + policy.source + '[] → ' + policy.target + '[]');
      break;
    }
    case 'batch':
      check(rule.example === 'Sync' && /\bid\b.?.? is required/i.test(route.description) &&
        field(items(input,'object'), 'id', 'string').format === 'uuid' &&
        items(field(output, 'updated', 'array'), 'string').format === 'uuid', 'batch IDs');
      field(output, 'errors', 'array');
      mock.body = { updated: [], errors: [] };
      inputs.push('body.items[].id → updated[]');
      break;
    case 'pins': {
      check(request?.$ref === schema.$ref && resolve(input.additionalProperties).type === 'integer' &&
        /0 or 1/.test(input.description), 'dictionary');
      const pins = spec.components.schemas[rule.pinSchema];
      const ref = '#/components/schemas/' + rule.outputSchema;
      field(resolve({ $ref: ref }), 'output', 'boolean');
      policy.keys = Object.entries(pins.properties).filter(([k,v]) => /^[A-Z][A-Z0-9]*$/.test(k) && v.$ref === ref).map(([k]) => k);
      check(policy.keys.length, 'output pins');
      mock.body = { [policy.keys[0]]: 1 };
      inputs.push(...policy.keys.map(k => 'body.' + k));
      break;
    }
    case 'labels':
    case 'network': {
      const network = kind === 'network';
      policy.formats = {};
      for (const [key, format] of Object.entries(rule.formats)) {
        if (!input.properties?.[key]) continue;
        const valid = network ? { domains: 'hostname', ip: 'address' } : { bucket: 'bucket', cloud_name: 'hostname' };
        check(Object.hasOwn(valid, key) && valid[key] === format, key);
        const type = network ? 'array' : 'string';
        const from = property(key, type), to = field(output, key, type);
        if (network) {
          check(request.$ref === schema.$ref, key);
          field(items(from, 'object'), 'value', 'string', true);
          field(items(to, 'object'), 'value', 'string');
        }
        policy.formats[key] = format;
        inputs.push('body.' + key + (network ? '[].value' : ''));
      }
      check(inputs.length === (network ? 2 : 1), 'formats');
      if (network) mock.body = { domains: [], ip: [] };
      break;
    }
    case 'feedback':
      field(output, 'feedback_type', 'string');
      policy.choices = property('type', 'string').enum;
      check(policy.choices?.length, 'feedback enum');
      inputs.push('body.type → feedback_type');
      break;
    case 'tickets': {
      const ticket = items(output, 'object');
      check(rule.timestamp === 'created_at' && /epoch seconds/.test(field(ticket, rule.timestamp, 'integer').description), 'timestamp');
      field(ticket, 'updated_at', 'integer');
      for (const key of ['start','end','duration']) {
        check(op.parameters.some(p => p.in === 'query' && p.name === key && p.schema.type === 'string'), key);
        inputs.push('query.' + key + ' → ' + rule.timestamp);
      }
      policy.timestamp = rule.timestamp;
      fixture.forEach((row, i) => {
        row.created_at = 1735689600 + i * 86400;
        row.updated_at = row.created_at + 3600;
      });
      break;
    }
    case 'privileges': {
      const admin = items(output, 'object');
      const entry = items(field(admin, 'privileges', 'array'), 'object');
      const scopes = field(entry, 'scope', 'string').enum;
      const owners = op.parameters.filter(p => p.in === 'path' && scopes?.includes(p.name.slice(0,-3)) && p.name.endsWith('_id'));
      check(owners.length === 1, 'privilege owner');
      policy.key = owners[0].name;
      policy.scope = policy.key.slice(0,-3);
      policy.index = path(policy.key, 'privileges[scope=' + policy.scope + '].' + policy.key);
      // Independent synthetic grants. Never rewrite a role or infer membership at runtime.
      fixture.forEach((row,i) => {
        const scope = ['msp','org','site'][i], key = scope + '_id';
        const id = field(entry, key, 'string');
        check(scopes.includes(scope) && id.format === 'uuid' && id.description.includes('`scope`==`' + scope + '`'), key);
        const grant = row.privileges?.[0];
        check(grant?.role && grant[key], 'grant fixture');
        row.privileges = [{ role: grant.role, scope, [key]: grant[key] }];
      });
      break;
    }
    case 'profiles': {
      const union = resolve(output.items);
      check(union.discriminator?.propertyName === 'type' && union.oneOf?.length, 'profile discriminator');
      policy.index = path('site_id', 'local profiles[].site_id');
      policy.local = rule.localTypes;
      const types = union.oneOf.map(branch => {
        const variant = resolve(branch);
        const types = field(variant, 'type', 'string').enum;
        check(types?.length === 1 && union.discriminator.mapping[types[0]] === branch.$ref, 'profile type');
        if (policy.local.includes(types[0])) check(field(variant, 'site_id', 'string').format === 'uuid', 'site_id');
        return types[0];
      });
      check(policy.local.length && policy.local.every(t => types.includes(t)), 'local variants');
      mock.body = resample(types.map(type => ({ type })));
      check(types.every((t,i) => mock.body[i]?.type === t), 'profile fixtures');
      break;
    }
    default: throw Error('Unsupported mock policy ' + kind);
  }
  return { policy, inputs };
}
