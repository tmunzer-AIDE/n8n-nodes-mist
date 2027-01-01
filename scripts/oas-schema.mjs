// Build-time schema inspection. Resolves local references while preserving OAS 3.1 siblings.
export function resolveSchema(spec, input, seen = new Set()) {
  if (!input || typeof input !== 'object') return {};
  if (!input.$ref) return input;
  const { $ref, ...siblings } = input;
  if (!$ref.startsWith('#/')) throw new Error(`External schema reference is unsupported: ${$ref}`);
  if (seen.has($ref)) return siblings;
  const target = $ref.slice(2).split('/').reduce((v, k) => v?.[k.replaceAll('~1', '/').replaceAll('~0', '~')], spec);
  if (!target) throw new Error(`Unresolved schema reference: ${$ref}`);
  return { ...resolveSchema(spec, target, new Set([...seen, $ref])), ...siblings };
}

export function schemaType(schema) {
  return (Array.isArray(schema.type) ? schema.type.filter((t) => t !== 'null')[0] : schema.type)
    ?? (schema.properties || schema.allOf ? 'object' : schema.items ? 'array' : undefined);
}

export function shape(spec, input, depth = 0) {
  const schema = resolveSchema(spec, input);
  if (depth > 8) return schema;
  const properties = { ...(schema.properties ?? {}) };
  const required = new Set(schema.required ?? []);
  for (const part of schema.allOf ?? []) {
    const merged = shape(spec, part, depth + 1);
    Object.assign(properties, merged.properties);
    for (const name of merged.required ?? []) required.add(name);
  }
  return { ...schema, ...(Object.keys(properties).length ? { properties } : {}), required: [...required] };
}

const short = (s, max = 210) => String(s ?? '').replace(/\s+/g, ' ').slice(0, max);

function typeDescription(spec, input) {
  const s = resolveSchema(spec, input);
  const type = schemaType(s) ?? (s.oneOf ? 'oneOf' : s.anyOf ? 'anyOf' : 'any');
  return `${type}${type === 'array' ? `<${schemaType(resolveSchema(spec, s.items)) ?? 'any'}>` : ''}${s.format ? ` (${s.format})` : ''}${s.nullable || (Array.isArray(s.type) && s.type.includes('null')) ? ' or null' : ''}`;
}

function sample(spec, input, depth = 0) {
  const s = shape(spec, input);
  if (s.readOnly || depth > 4) return undefined;
  if (s.example !== undefined) return s.example;
  if (s.examples?.length) return s.examples[0];
  if (s.enum?.length) return s.enum.find((v) => v !== null) ?? null;
  if (s.const !== undefined) return s.const;
  if (s.oneOf || s.anyOf) return sample(spec, (s.oneOf ?? s.anyOf)[0], depth + 1);
  if (schemaType(s) === 'object') {
    const result = {};
    const entries = Object.entries(s.properties ?? {}).filter(([, p]) => !resolveSchema(spec, p).readOnly);
    const required = entries.filter(([name]) => s.required.includes(name));
    for (const [name, p] of (required.length ? required : entries.slice(0, 3))) {
      const value = sample(spec, p, depth + 1);
      if (value !== undefined) result[name] = value;
    }
    return result;
  }
  if (s.default !== undefined) return s.default;
  if (schemaType(s) === 'array') return [sample(spec, s.items, depth + 1) ?? 'value'];
  if (schemaType(s) === 'boolean') return false;
  if (['integer', 'number'].includes(schemaType(s))) return s.minimum ?? 0;
  return s.format === 'uuid' ? '00000000-0000-0000-0000-000000000001' : 'string';
}

export function fieldHelp(schema) {
  const limits = { format: 'Format', minimum: 'Minimum', maximum: 'Maximum', minLength: 'Min length',
    maxLength: 'Max length', minItems: 'Min items', maxItems: 'Max items', pattern: 'Pattern' };
  const details = Object.entries(limits).filter(([key]) => schema[key] !== undefined)
    .map(([key, label]) => `${label}: ${schema[key]}`);
  if (schema.enum && !/enum:/i.test(schema.description ?? '')) details.push('Allowed: ' + schema.enum.map(String).join(', '));
  const help = short(schema.description, 250).trim();
  return short([help, ...details].filter(Boolean).join('. ').replace(/\.\. /g, '. '), 350);
}

// OAS examples are documentation, never reusable credential values.
function guidanceValue(value) {
  if (Array.isArray(value)) return value.map(guidanceValue);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([k,v]) => [k,
    typeof v === 'string' && /(?:^|_)(?:api_key|token|password|passphrase|secret|nas_id)$/i.test(k)
      ? '[REDACTED]' : guidanceValue(v)]));
}

export function bodyGuidance(spec, requestBody) {
  if (!requestBody) return undefined;
  const contentTypes = Object.keys(requestBody.content ?? {});
  const contentType = contentTypes.find((t) => t === 'application/json' || t.endsWith('+json')) ?? contentTypes[0];
  const media = requestBody.content?.[contentType] ?? {};
  const schema = shape(spec, media.schema);
  const fields = [];
  let total = 0;
  function visit(input, prefix = '', level = 0, branch = '') {
    const s = shape(spec, input);
    const entries = Object.entries(s.properties ?? {}).filter(([, p]) => !resolveSchema(spec, p).readOnly)
      .sort(([a], [b]) => Number(s.required.includes(b)) - Number(s.required.includes(a)) || a.localeCompare(b, 'en'));
    for (const [name, inputField] of entries) {
      const p = resolveSchema(spec, inputField);
      total++;
      if (fields.length >= 160) continue;
      const path = prefix ? `${prefix}.${name}` : name;
      fields.push({ path, branch, type: typeDescription(spec, p), required: s.required.includes(name),
        description: fieldHelp(p) });
      if (level < 1 && p.properties) visit(p, path, level + 1, branch);
    }
    if (level < 2) for (const [index, variant] of (s.oneOf ?? s.anyOf ?? []).entries()) {
      visit(variant, prefix, level + 1, `${branch ? `${branch} / ` : ''}variant ${index + 1}`);
    }
  }
  visit(schema);
  const examples = [];
  if (Object.hasOwn(media, 'example')) examples.push({ name: 'OAS example', value: media.example });
  for (const [name, raw] of Object.entries(media.examples ?? {})) {
    const e = resolveSchema(spec, raw);
    if (Object.hasOwn(e, 'value')) examples.push({ name, value: e.value });
  }
  if (!examples.length) examples.push({ name: 'Schema-derived starter (illustrative)', value: sample(spec, schema) ?? {} });
  const variants = (schema.oneOf ?? schema.anyOf ?? []).length;
  return { contentType, type: schemaType(schema) ?? (variants ? 'union' : 'any'),
    required: schema.required.filter((name) => !resolveSchema(spec, schema.properties?.[name]).readOnly),
    description: short([schema.description, requestBody.description]
      .filter((text, index, all) => text && !/^request body\.?$/i.test(text.trim()) && all.indexOf(text) === index).join(' '), 500), variants,
    discriminator: schema.discriminator?.propertyName, fields, totalFields: total,
    examples: examples.slice(0, 3).map((e) => ({ ...e, value: guidanceValue(e.value) })) };
}

export function parameterField(parameter, name) {
  const schema = parameter.schema;
  const type = schemaType(schema) ?? 'string';
  const label = parameter.name.replaceAll('_', ' ').replace(/\b\w/g, (s) => s.toUpperCase()).replace(/\b(Id|Ids|Ssid|Wlan|Vlan|Mac|Api|Msp|Sso|Dns|Rssi|Rf|Sdk|Psk)\b/g, value => value === 'Ids' ? 'IDs' : value.toUpperCase());
  const description = [parameter.description, schema.description, !parameter.excludedFormat && schema.format ? `Format: ${schema.format}` : ''].filter(Boolean).join('. ');
  const field = { displayName: `${label} (${parameter.name})`, name, type: 'string', default: '', description };
  const enumValues = schema.enum?.filter((v) => v !== null);
  if (enumValues?.length && ['string', 'integer', 'number', 'boolean'].includes(type)) {
    field.type = 'options';
    field.options = enumValues.map((value) => ({ name: String(value), value }));
    field.default = enumValues.includes(schema.default) ? schema.default : enumValues[0];
  } else if (type === 'boolean') {
    field.type = 'boolean'; field.default = schema.default ?? false;
  } else if (['integer', 'number'].includes(type)) {
    field.type = 'number'; field.default = schema.default ?? schema.minimum ?? 0;
    field.typeOptions = { ...(type === 'integer' ? { numberPrecision: 0 } : {}),
      ...(schema.minimum !== undefined ? { minValue: schema.minimum } : {}), ...(schema.maximum !== undefined ? { maxValue: schema.maximum } : {}) };
  } else if (type === 'array') {
    if (schema.items?.enum?.length) {
      field.type = 'multiOptions'; field.options = schema.items.enum.map((value) => ({ name: String(value), value })); field.default = [];
    } else {
      const item = parameterField({ ...parameter, schema: schema.items ?? { type: 'string' } }, name);
      field.type = item.type;
      field.typeOptions = { ...item.typeOptions, multipleValues: true, multipleValueButtonText: 'Add Value' }; field.default = [];
      field.hint = 'Add one value per entry';
    }
  } else {
    field.default = schema.default ?? '';
    if (schema.examples?.length) field.placeholder = String(schema.examples[0]);
  }
  return field;
}
