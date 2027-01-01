import { resolveSchema, schemaType, shape } from './oas-schema.mjs';

const unsafe = /password|passphrase|passwd|secret|token|private.?key|api.?key|authorization|cookie|credential|certificate|(^|_)(psk|jwt|key|pem|otp|pin|signature|registration_code|recovery_code|seed|auth|hash)($|_)/i;
export { unsafe as sensitive };
const forbidden = key => unsafe.test(key) || ['constructor', 'prototype', '__proto__'].includes(key);
const scalar = s => ['string', 'boolean', 'integer', 'number'].includes(schemaType(s));
const readable = s => !s.writeOnly && !['password','binary','byte'].includes(s.format);
const labels = new Set(['name', 'ssid', 'hostname', 'timezone', 'country_code', 'vlan_id', 'port_id']);
const nullable = s => s.nullable || (Array.isArray(s.type) && s.type.includes('null'));

function fields(spec, schema, depth = 0) {
  const s = shape(spec, schema);
  if (!readable(s) || depth > 4) return {};
  const props = Object.fromEntries(Object.entries(s.properties ?? {}).map(([k,v]) => [k, shape(spec, v)]));
  const options = s.oneOf ?? s.anyOf;
  if (!options?.length) return props;
  // Only bind common scalar properties across polymorphic responses.
  const variants = options.map(v => fields(spec, v, depth + 1));
  for (const [k,v] of Object.entries(variants[0])) {
    if (scalar(v) && variants.every(row => readable(row[k] ?? {}) && schemaType(row[k] ?? {}) === schemaType(v))) {
      props[k] = { type: schemaType(v),
        ...(variants.every(row => row[k].format === v.format) && { format: v.format }),
        ...(variants.some(row => row[k].readOnly) && { readOnly: true }) };
    }
  }
  return props;
}

// Compile a positive list of scalar leaves. Unknown keys, maps, arrays, arbitrary
// text and server-managed properties cannot be copied by the runtime.
function writable(spec, input, output, prefix = [], reviewed) {
  const result = [];
  if (prefix.length >= 4 || input.readOnly || !readable(output) || !readable(input)) return result;
  const target = fields(spec, output);
  for (const [key, a] of Object.entries(fields(spec, input))) {
    const b = target[key];
    if (!Object.hasOwn(target, key) || key === 'id' || a.readOnly || (b.readOnly && key !== reviewed) || !readable(a) || !readable(b)) continue;
    const type = schemaType(a);
    const path = [...prefix, key];
    if (labels.has(key) && a.oneOf && b.oneOf && a.oneOf.every(v => scalar(v) || v.type === 'null') &&
        JSON.stringify(a.oneOf) === JSON.stringify(b.oneOf)) {
      for (const v of a.oneOf) if (scalar(v) && readable(v) && !v.readOnly) {
        result.push({ path, type: v.type, minimum: v.minimum, maximum: v.maximum,
          nullable: a.oneOf.some(option => option.type === 'null') });
      }
      continue;
    }
    if (type !== schemaType(b)) continue;
    if (type === 'object' && (!forbidden(key) || key === 'auth')) {
      result.push(...writable(spec, a, b, path));
      continue;
    }
    if (forbidden(key) || !scalar(a)) continue;
    const choices = a.enum?.filter(v => b.enum?.includes(v) && v !== null);
    if (type === 'string' && !labels.has(key) && !choices?.length &&
        !(key.endsWith('_id') && a.format === 'uuid' && b.format === 'uuid')) continue;
    if ((a.enum || b.enum) && !choices?.length || a.const !== undefined || b.const !== undefined) continue;
    result.push({ path, type, ...(choices && { choices }), ...(nullable(a) && nullable(b) && { nullable: true }),
      ...Object.fromEntries(['minimum','maximum','maxLength','minLength'].filter(k => b[k] !== undefined).map(k => [k,b[k]])) });
  }
  return result;
}

function sameResource(spec, a, b) {
  if (a?.$ref && a.$ref === b?.$ref) return true;
  const variants = schema => shape(spec, schema).oneOf?.map(v => v.$ref);
  const left = variants(a), right = variants(b);
  return left?.length && left.length === right?.length && left.every(ref => ref && right.includes(ref));
}

function response(spec, op) {
  const route = spec.paths[op.path][op.method.toLowerCase()];
  const status = Object.keys(route.responses).find(k => /^2\d\d$/.test(k));
  return resolveSchema(spec, route.responses[status]).content?.['application/json']?.schema;
}

// Some detail routes end in a subresource or action. Only the last path
// parameter can own the returned id, and its documented identity must agree.
function identifiesResource(spec, op, parameter, id, root) {
  const segments = op.path.split('/');
  if (segments.at(-2) !== '{' + parameter.name + '}' || !id.readOnly) return false;
  if (op.method !== 'GET') {
    // A subresource POST may return its parent, but a clone must get a new ID.
    const request = resolveSchema(spec, spec.paths[op.path].post?.requestBody).content?.['application/json']?.schema;
    const child = shape(spec, root.properties?.[segments.at(-1)]);
    if (op.method !== 'POST' || child.type !== 'array' || !request?.$ref || request.$ref !== child.items?.$ref) return false;
  }
  const stem = parameter.name.slice(0, -3);
  const noun = stem === 'org' ? 'organization' : stem;
  return /^[a-z]+$/.test(noun) && [stem, stem + 's'].includes(segments.at(-3)) &&
    /unique identifier/i.test(id.description ?? '') &&
    id.description.toLowerCase().split(/\W+/).includes(noun);
}

function macCollection(spec, request, schema) {
  if (!request.$ref || request.$ref !== schema.$ref || !readable(shape(spec, schema))) return;
  const root = shape(spec, request);
  if (!readable(root) || root.readOnly || Object.keys(root.properties ?? {}).length !== 1) return;
  for (const [key, raw] of Object.entries(root.properties ?? {})) {
    const list = shape(spec, raw);
    if (forbidden(key) || !readable(list) || list.readOnly || list.type !== 'array') continue;
    const entry = shape(spec, list.items);
    const nested = entry.type === 'object';
    const mac = nested ? shape(spec, entry.properties?.mac) : entry;
    if (nested ? !entry.properties?.mac || entry.required.some(k => k !== 'mac') : key !== 'macs') continue;
    if (!readable(entry) || entry.readOnly || !readable(mac) || mac.readOnly || mac.type !== 'string' ||
        !/MAC address/i.test((mac.description ?? '') + ' ' + (list.description ?? ''))) continue;
    return { key, nested, min: list.minItems ?? 0, max: Math.min(list.maxItems ?? 100, 100), unique: !!list.uniqueItems };
  }
}

// Walk declared properties only. Do not descend into maps, ambiguous variants
// or unrelated rows such as an administrator's privileges.
function objectBindings(spec, op, root, props, fixture, bindings) {
  const query = op.parameters?.filter(p => p.in === 'query' && !forbidden(p.name)) ?? [];
  const variants = (root.oneOf ?? root.anyOf ?? [root]).map(v => shape(spec, v));
  const route = spec.paths[op.path].get;
  const scalarInputs = [];
  for (const p of query) {
    const key = p.name;
    const target = props[key];
    const type = target && readable(target) && schemaType(target);
    let kind;
    if (['start','end'].includes(key) && ['integer','number'].includes(type) && /epoch/i.test(p.description)) kind = 'epoch';
    if (['limit','page'].includes(key) && type === 'integer' && p.schema.type === 'integer') kind = 'positive';
    if (key === 'interval' && type === 'integer' && p.schema.type === 'string' &&
        ['m','h','d'].every(unit => new RegExp('\\b[0-9]+' + unit + '\\b').test(p.description)) &&
        variants.every(v => /seconds/.test(resolveSchema(spec, v.properties?.[key]).description))) kind = 'interval';
    if (key === 'classifier' && type === 'string' && p.schema.type === 'string' && /classifier/i.test(target.description)) kind = 'label';
    if (kind) scalarInputs.push({ name: key, path: [key], kind });

    if (p.schema.enum?.length && p.schema.type === 'string') {
      const param = route.parameters?.map(v => resolveSchema(spec, v)).find(v => v.in === 'query' && v.name === key);
      const ref = param?.schema?.$ref;
      const matches = Object.keys(root.properties ?? {}).filter(k => ref && root.properties[k].$ref === ref &&
        !forbidden(k) && readable(props[k]) && props[k].type === 'string' && p.schema.enum.every(v => props[k].enum?.includes(v)));
      if (matches.length === 1) scalarInputs.push({ name: key, path: matches, kind: 'enum', choices: p.schema.enum });
    }
  }
  const include = query.find(p => p.name === 'detail' && p.schema.type === 'boolean' && /include.*detail/i.test(p.description));
  const threshold = query.find(p => p.name === 'threshold' && p.schema.type === 'string' && /aps? per switch/i.test(p.description));
  const thresholds = [], details = [];
  function inspect(parent, row, path = [], array) {
    for (const [key, raw] of Object.entries(parent.properties ?? {})) {
      if (forbidden(key)) continue;
      const field = shape(spec, raw);
      if (!readable(field)) continue;
      if (include && !path.length && key === 'details' && field.type === 'array' && !parent.required.includes(key) &&
          /details/i.test(field.description) && Array.isArray(row?.[key])) details.push({ array });
      if (threshold && !array && field.type === 'number' && key === 'threshold' && /aps?-per-switch/i.test(field.description))
        thresholds.push([...path, key]);
      if (threshold && path.length < 2 && !array && field.type === 'object' && row?.[key]) inspect(field, row[key], [...path, key]);
      if (path.length || array || field.type !== 'array' || !Array.isArray(row?.[key]) || !row[key].length) continue;
      const entry = shape(spec, field.items);
      if (!readable(entry) || entry.type !== 'object') continue;
      for (const p of op.parameters ?? []) {
        if (p.in !== 'path' || p.schema.format !== 'uuid' || forbidden(p.name) || !p.name.endsWith('_id')) continue;
        const owner = shape(spec, entry.properties?.[p.name]);
        const index = op.path.split('/').indexOf('{' + p.name + '}');
        if (op.path.endsWith('/' + key) && index >= 0 && readable(owner) && owner.type === 'string' && owner.format === 'uuid' &&
            /that owns|owning/i.test(owner.description) && row[key].every(r => r && Object.hasOwn(r, p.name)))
          (bindings.path ??= []).push({ name: p.name, index, key: p.name, array: key });
      }
      if (include) inspect(entry, row[key][0], [], key);
    }
  }
  if (include || threshold || op.parameters?.some(p => p.in === 'path' && p.schema.format === 'uuid')) inspect(root, fixture);
  if (details.length === 1) bindings.detail = details[0];
  if (thresholds.length === 1) scalarInputs.push({ name: threshold.name, path: thresholds[0], kind: 'decimal' });
  if (scalarInputs.length) bindings.query = scalarInputs;
}

export function mockBindings(spec, catalog, op, schema, fixture) {
  const root = shape(spec, schema);
  const envelope = op.api.response === 'results';
  const list = envelope ? shape(spec, root.properties?.results) : root;
  const collection = schemaType(list) === 'array';
  const item = collection ? list.items : schema;
  const props = fields(spec, item);
  const bindings = {};
  const parameters = op.parameters ?? [];
  for (const p of parameters) {
    if (p.in === 'path' && p.name === 'metric' && op.method === 'GET' && p.schema.type === 'string' &&
        props.metric?.type === 'string' && readable(props.metric) && /SLE metric/i.test(props.metric.description)) {
      const index = op.path.split('/').indexOf('{metric}');
      if (index >= 0) (bindings.path ??= []).push({ name: p.name, index, key: p.name, format: 'label' });
    }
    if (p.in !== 'path' || forbidden(p.name) || p.schema?.type !== 'string' || !/(_id|_mac|^mac)$/.test(p.name)) continue;
    const segments = op.path.split('/');
    const index = segments.indexOf('{' + p.name + '}');
    if (index < 0) continue;
    let key = p.name;
    if (!collection && op.method === 'GET' && !props[key] && p.name.endsWith('_mac') && p.schema.pattern === '^[0-9a-fA-F]{12}$' &&
        props.mac?.type === 'string' && readable(props.mac) && index === segments.length - 1) {
      const lookup = catalog.resourceLookups?.find(l => l.lookupId === op.lookups?.[p.name] && l.parameter === p.name && l.identifier === 'mac');
      const parent = lookup && catalog.operations.find(o => o.id === lookup.operationId && o.method === 'GET' && !o.api.confirm);
      if (parent && sameResource(spec, shape(spec, response(spec, parent)).items, item)) {
        bindings.related = parent.id;
        (bindings.path ??= []).push({ name: p.name, index, key: 'mac', format: 'mac' });
        continue;
      }
    }
    if (!collection && (index === segments.length - 1 || (props.id && identifiesResource(spec, op, p, props.id, root))) && p.name.endsWith('_id') && !props[key] &&
        p.schema.format === 'uuid' && props.id?.type === 'string' && props.id.format === 'uuid') {
      key = 'id';
      const source = catalog.resourceLookups?.find(l => l.lookupId === op.lookups?.[p.name] && l.identifier === 'id');
      const parent = source && catalog.operations.find(o => o.id === source.operationId);
      if (parent && sameResource(spec, shape(spec, response(spec, parent)).items, item)) bindings.related = parent.id;
    }
    const property = props[key];
    if (!property || !readable(property)) continue;
    const scopedUuid = collection && segments[index - 1] === key.slice(0, -3) + 's' &&
      property.format === 'uuid' && p.schema.format === 'uuid' && Array.isArray(property.type) &&
      property.type.includes('string') && property.type.every(t => t === 'string' || t === 'null');
    if (property.type === 'string' || scopedUuid) (bindings.path ??= []).push({ name: p.name, index, key });
  }
  if (!collection && op.method === 'GET') objectBindings(spec, op, root, props, fixture, bindings);
  if (collection && op.method === 'GET') {
    for (const p of parameters.filter(p => p.in === 'query' && !forbidden(p.name))) {
      const key = p.name;
      if (key === 'distinct' && envelope && fixture.distinct && Array.isArray(p.schema.enum) &&
          schemaType(shape(spec, root.properties?.distinct)) === 'string' &&
          schemaType(shape(spec, shape(spec, item).additionalProperties)) === 'string' && props.count) {
        const choices = p.schema.enum.filter(v => typeof v === 'string' && /^\w+$/.test(v) && !forbidden(v) && v !== 'count');
        if (choices.length) bindings.distinct = choices;
      } else if (['limit','page'].includes(key) && p.schema.type === 'integer' && (key === 'limit' || op.api.pagination === 'page')) {
        (bindings.window ??= []).push(key);
      } else if (envelope && ['start','end'].includes(key) && schemaType(shape(spec, root.properties?.[key])) === 'integer') {
        (bindings.metadata ??= []).push(key);
      } else if (!p.required && props[key] && readable(props[key]) && (envelope ? fixture.results : fixture).some(r => r && Object.hasOwn(r, key)) &&
          scalar(props[key]) && schemaType(props[key]) === p.schema.type &&
          (['name','ssid','type','model','mac','status','enabled','hostname','site_id','org_id','device_id','wlan_id'].includes(key) ||
            ((key === 'distro' || (key === 'scope' && p.schema.enum?.every(v => props[key].enum?.includes(v)))) &&
              /filter results by/i.test(p.description)))) {
        (bindings.filters ??= []).push(key);
      }
    }
  }
  if (!collection && ['POST','PUT','PATCH'].includes(op.method)) {
    const route = spec.paths[op.path][op.method.toLowerCase()];
    const request = resolveSchema(spec, route.requestBody).content?.['application/json']?.schema;
    if (request) {
      const macs = macCollection(spec, request, schema);
      if (macs) bindings.macs = macs;
      const body = writable(spec, shape(spec, request), root, [], op.creationReference?.field);
      if (body.length) bindings.body = body;
      if (body.length && op.method === 'POST' && props.id?.format === 'uuid' && props.id.readOnly && !bindings.path?.some(p => p.key === 'id')) bindings.create = true;
    }
  }
  return Object.keys(bindings).length ? bindings : undefined;
}
