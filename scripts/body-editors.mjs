import { resolveSchema, schemaType, parameterField, fieldHelp } from './oas-schema.mjs';

const scalarKeywords = ['type', 'enum', 'const', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum', 'multipleOf', 'minLength', 'maxLength', 'pattern', 'minItems', 'maxItems', 'uniqueItems', 'readOnly'];

/** A bounded, explicit validation subset; defaults and examples never become payload data. */
export function compileBodySchema(spec, input, state = { nodes: 0 }, depth = 0, parent) {
  if (++state.nodes > (state.structural ? 20000 : 500) || depth > (state.structural ? 32 : 8)) {
    if (!state.bounded) throw new Error('Body field schema exceeds the supported editor complexity');
    state.truncated = true;
    return {};
  }
  const schema = resolveSchema(spec, input);
  const result = Object.fromEntries(scalarKeywords.filter(key => schema[key] !== undefined).map(key => [key, schema[key]]));
  if (state.structural) {
    if (schema.readOnly) return { readOnly: true };
    for (const key of ['minProperties', 'maxProperties']) if (schema[key] !== undefined) result[key] = schema[key];
  }
  if (schema.pattern) {
    try { new RegExp(schema.pattern); }
    catch (error) {
      if (!state.bounded) throw error;
      delete result.pattern;
    }
  }
  if (schema.nullable && result.type && !Array.isArray(result.type)) result.type = [result.type, 'null'];
  // Carry the root only through a direct array property to its row schema.
  // Never bind deeper objects, union variants or dictionary values to it.
  if (schema.items) result.items = compileBodySchema(spec, schema.items, state, depth + 1, depth === 1 ? parent : undefined);
  if (schema.properties) result.properties = Object.fromEntries(Object.entries(schema.properties).map(([name, property]) => [name, compileBodySchema(spec, property, state, depth + 1, depth === 0 ? schema : undefined)]));
  if (schema.required) result.required = schema.required.filter(name => !result.properties?.[name]?.readOnly);
  if (schema.additionalProperties === false) result.additionalProperties = false;
  else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') result.additionalProperties = compileBodySchema(spec, schema.additionalProperties, state, depth + 1);
  for (const keyword of ['allOf', 'anyOf', 'oneOf']) if (schema[keyword]) result[keyword] = schema[keyword].map(variant => compileBodySchema(spec, variant, state, depth + 1));
  state.applyFormat?.(input, schema, result);
  state.applyObject?.(input, schema, result, depth === 2 ? parent : undefined);
  return result;
}

export function createBodyEditor(spec, requestBody, names, id) {
  if (!requestBody?.content?.['application/json']) throw new Error(`Body editor needs application/json: ${id}`);
  const schema = resolveSchema(spec, requestBody.content['application/json'].schema);
  if (schemaType(schema) !== 'object' || schema.oneOf || schema.anyOf || schema.allOf) throw new Error(`Body editor needs a reviewed object schema: ${id}`);
  const required = schema.required ?? [];
  if (new Set(names).size !== names.length || required.some(name => !names.includes(name))) throw new Error(`Body editor must include each required field once: ${id}`);
  return {
    collection: `bodyFields_${id}`,
    fields: names.map(name => {
      if (!Object.hasOwn(schema.properties ?? {}, name)) throw new Error(`Unknown body editor field: ${id}.${name}`);
      const input = resolveSchema(spec, schema.properties[name]);
      if (input.readOnly) throw new Error(`Body editor field is read-only: ${id}.${name}`);
      const validation = compileBodySchema(spec, input);
      const type = schemaType(input);
      const json = !type || ['object', 'null'].includes(type) || input.oneOf || input.anyOf || input.allOf;
      const field = json
        ? { displayName: `${parameterField({ name, description: '', schema: { type: 'string' } }, name).displayName} — JSON`, name, type: 'json', default: '', description: `${fieldHelp(input)} Enter a JSON value; explicit null is supported only where the OAS allows it.`, typeOptions: { rows: 3 } }
        : parameterField({ name, description: '', schema: { ...input, ...(input.items ? { items: resolveSchema(spec, input.items) } : {}) } }, name);
      if (!json) field.description = fieldHelp(input);
      if (!json && Array.isArray(input.type) && input.type.includes('null')) field.description += '. Use a null expression or JSON body mode to send an explicit null.';
      // Required fields are dedicated inputs; optional defaults only take effect when added.
      return { name, parameter: `bodyField_${id}_${name}`, required: required.includes(name), encoding: json ? 'json' : 'value', schema: validation, input: field };
    }),
  };
}

// Keep the UI bounded independently of validation. Ambiguous values stay editable as JSON.
function formField(spec, name, input, depth, requiredInput) {
  const schema = resolveSchema(spec, input);
  const type = schemaType(schema);
  const item = resolveSchema(spec, schema.items);
  const base = parameterField({ name, description: '', schema: { type: 'string' } }, name);
  if (name === 'auth') base.displayName = 'Authentication (auth)';
  if (name === 'auth_servers') base.displayName = 'Authentication Servers (auth_servers)';
  if (name === 'led') base.displayName = 'LED (led)';
  if (name === 'wifi') base.displayName = 'Wi-Fi (wifi)';
  const description = fieldHelp(schema);
  const json = () => ({
    encoding: 'json',
    input: { ...base, displayName: base.displayName + ' — JSON', description, type: 'json', typeOptions: { rows: 3 } },
  });
  const ambiguous = s => s.oneOf || s.anyOf || s.allOf || (Array.isArray(s.type) && s.type.filter(t => t !== 'null').length > 1);
  if (!type || type === 'null' || ambiguous(schema) || (type === 'array' && (!schemaType(item) || ambiguous(item) || schemaType(item) === 'array'))) return json();
  const multiple = type === 'array' && schemaType(item) === 'object';
  if (!multiple && type !== 'object') {
    const field = parameterField({ name, description: '', schema: { ...schema, ...(schema.items && { items: item }) } }, name);
    field.description = description;
    if (field.type === 'string' && /(?:password|passphrase|secret|psk|private_key|token)$/i.test(name)) {
      field.typeOptions = { ...field.typeOptions, password: true };
      delete field.placeholder;
    }
    return { encoding: 'value', input: field };
  }
  if (depth >= 3) return json();
  const object = multiple ? item : schema;
  const properties = writable(spec, object);
  if (!properties.length || properties.length > 100 || properties.some(([key]) => key === '_optional' || /[.\[\]]/.test(key))) return json();
  const required = [], optional = [], children = [];
  for (const [key, child] of properties) {
    const mandatory = object.required?.includes(key) ?? false;
    const { input, ...codec } = formField(spec, key, child, depth + 1, mandatory);
    // Retain leaf constraints for reference checks even if the parent schema
    // exceeds the validation budget. Only mapped leaves need them at runtime.
    const leaf = resolveSchema(spec, child);
    const candidate = codec.encoding === 'json' && leaf.type === 'object' && !leaf.properties &&
      !leaf.writeOnly && !ambiguous(leaf) && typeof leaf.additionalProperties === 'object' &&
      /_ids$/.test(key) && !resolveSchema(spec, leaf.additionalProperties).writeOnly;
    const schema = codec.encoding === 'value' || candidate ? compileBodySchema(spec, leaf) : undefined;
    children.push({ name: key, required: mandatory, ...codec, schema, description: leaf.description });
    if (mandatory) required.push({ ...input, required: true });
    else optional.push(input);
  }
  const collection = { displayName: 'Attributes', name: '_optional', type: 'collection', default: {}, placeholder: 'Add Attribute', options: optional };
  if (!multiple && !required.length) return {
    encoding: 'object', children, input: { ...collection, name, displayName: base.displayName, description },
  };
  const values = [...required, ...(optional.length ? [collection] : [])];
  return { encoding: multiple ? 'rows' : 'group', children, input: {
    name, displayName: base.displayName, description, type: 'fixedCollection',
    // n8n reads a single group's saved value while applying defaults. A required
    // group may have no saved value yet. Optional groups are created by Add Field.
    default: requiredInput && !multiple ? {} : { entry: multiple ? [] : {} }, placeholder: multiple ? 'Add Item' : 'Add Settings',
    typeOptions: { multipleValues: multiple },
    options: [{ name: 'entry', displayName: multiple ? 'Item' : 'Settings', values }],
  } };
}

function writable(spec, schema) {
  return Object.entries(schema.properties ?? {}).filter(([, value]) => !resolveSchema(spec, value).readOnly);
}

export function simplifiedEditor(spec, request, id, reviewed) {
  const json = request?.content?.['application/json'];
  const raw = (json ?? request?.content?.['multipart/form-data'])?.schema;
  if (!raw) return;
  const root = resolveSchema(spec, raw);
  const legacy = reviewed && createBodyEditor(spec, request, reviewed, id);
  const fields = legacy?.fields.map(field => ({ ...field, reviewed: true })) ?? [];
  const editor = { collection: `bodyFields_${id}`, fields };
  function add(name, property, required) {
    const state = { nodes: 0, bounded: true };
    let schema = compileBodySchema(spec, property, state);
    // Truncating a union can make several alternatives match, rejecting a valid input.
    if (state.truncated) {
      const source = resolveSchema(spec, property);
      schema = { type: source.type, required: source.required?.filter(key => !resolveSchema(spec, source.properties?.[key]).readOnly) };
    }
    fields.push({ name, reviewed: false, parameter: `bodyField_${id}_${name}`, required, schema, ...formField(spec, name, property, 0, required) });
  }
  if (schemaType(root) === 'array') {
    editor.root = 'array';
    add('items', raw, true);
  } else if (root.oneOf) {
    editor.root = 'variant';
    for (const [index, variant] of root.oneOf.entries()) {
      add(variant.$ref?.split('/').pop() ?? `variant_${index + 1}`, variant, false);
    }
  } else if (!root.properties && typeof root.additionalProperties === 'object') {
    editor.root = 'map';
    add('entries', { type: 'array', items: { type: 'object', required: ['key', 'value'], properties: {
      key: { type: 'string', minLength: 1 }, value: root.additionalProperties,
    } } }, true);
  } else {
    for (const [name, property] of writable(spec, root)) {
      if (reviewed?.includes(name) || (!json && name === 'file')) continue;
      add(name, property, root.required?.includes(name) ?? false);
    }
  }
  if (fields.length) return editor;
}

export function editorCoverage(catalog) {
  const actions = catalog.operations.filter(o => ['POST', 'PUT'].includes(o.method));
  const rows = actions.map(op => {
    const editor = op.bodyEditor;
    const count = (fields, encoding) => fields.reduce((n, f) => n + Number(encoding.includes(f.encoding)) + Number(encoding.includes('rows') && f.reference?.wire === 'dictionary') + count(f.children ?? [], encoding), 0);
    const kind = editor?.root ?? (editor ? op.contentTypes.includes('application/json') ? 'object' : 'multipart' : !op.hasBody ? 'No body' : op.api.formFields ? 'File only' : 'Raw JSON');
    const fields = editor?.fields ?? [];
    return `| ${op.id} | ${kind} | ${fields.filter(f => f.required).map(f => f.name).join(', ') || '—'} | ${fields.length} | ${count(fields, ['object','group'])} | ${count(fields, ['rows'])} | ${count(fields, ['json'])} |`;
  });
  return '# Generated POST and PUT form coverage\n\nGenerated from the pinned OAS. Do not hand-edit. Raw JSON remains the default. Simplified editors cover ' +
    actions.filter(op => op.bodyEditor).length + ' of ' + actions.filter(op => op.hasBody).length +
    ' actions with bodies. File-only actions use the binary input. Variant forms require one selection. Counts include alternatives and JSON fallbacks at any depth. Dictionary editors count as repeatable rows and retain their JSON alternative.\n\n' +
    '| Operation | Form | Required inputs | Root inputs | Nested objects | Repeatable objects | JSON fields |\n| --- | --- | --- | --- | --- | --- | --- |\n' + rows.join('\n') + '\n';
}
