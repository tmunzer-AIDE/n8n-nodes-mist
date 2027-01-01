import { parseInput } from './failures';
import { validPayloadFormat, type PayloadFormat } from './payload-formats';
import { conditionMatches, resolveReferenceValue, type ObjectReference } from './references';

interface Condition { field: string; equals: boolean | string }

export interface BodySchema {
  nonemptyWhen?: Array<Condition & { targets: [string, string] }>;
  requiredWhen?: Array<{ target: string; field: string } & (
    { kind: 'absent' } |
    (Condition & { kind?: 'enabled' | 'component' | 'parent' | 'alternatives' | 'both';
      override?: boolean; provided?: string; ignoredWhenEnabled?: string;
      alternatives?: string[]; and?: Condition; guard?: Condition })
  )>;
  type?: string | string[];
  format?: PayloadFormat; mistVariable?: boolean;
  enum?: unknown[];
  const?: unknown;
  minimum?: number; maximum?: number; exclusiveMinimum?: number; exclusiveMaximum?: number; multipleOf?: number;
  minLength?: number; maxLength?: number; pattern?: string;
  minItems?: number; maxItems?: number; uniqueItems?: boolean;
  minProperties?: number; maxProperties?: number;
  readOnly?: boolean;
  properties?: Record<string, BodySchema>;
  required?: string[];
  additionalProperties?: boolean | BodySchema;
  items?: BodySchema;
  readOnlyDiscriminator?: string;
  allOf?: BodySchema[]; anyOf?: BodySchema[]; oneOf?: BodySchema[];
}
interface FormValue {
  name: string;
  required: boolean;
  encoding: string;
  children?: FormValue[];
  reference?: ObjectReference;
  schema?: BodySchema;
}
export interface BodyField extends FormValue {
  reviewed?: boolean;
  parameter: string;
  schema: BodySchema;
}
export interface BodyEditor {
  split?: { path:string; equals:string; editor:BodyEditor };
  root?: string;
  collection: string;
  fields: BodyField[];
  nestedLookups?: Record<string, { lookup: string; context: string }>;
}
const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (object(value)) return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}
const same = (left: unknown, right: unknown) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));

/** Validate only declared constraints; errors identify the field without echoing its value. */
function conditionValue(value: unknown, path: string): unknown {
  for (const key of path.split('.')) {
    if (!object(value) || !Object.hasOwn(value, key)) return undefined;
    value = value[key];
  }
  return value;
}

export function validateBodyValue(value: unknown, schema: BodySchema, path: string, depth = 0, selected?: number, missing?: Set<string>, root: unknown = value): void {
  const fail = (message: string): never => { throw new Error(`${path}: ${message}`); };
  if (depth > 32) fail('value exceeds the supported validation depth');
  if (schema.readOnly) fail('read-only fields cannot be set');
  if (value === undefined) fail('enter a value');
  const types = schema.type === undefined ? [] : Array.isArray(schema.type) ? schema.type : [schema.type];
  const matches = (type: string) => type === 'null' ? value === null
    : type === 'object' ? object(value)
      : type === 'array' ? Array.isArray(value)
        : type === 'integer' ? typeof value === 'number' && Number.isSafeInteger(value)
          : type === 'number' ? typeof value === 'number' && Number.isFinite(value)
            : typeof value === type;
  if (types.length && !types.some(matches)) fail(`must be ${types.join(' or ')}`);
  if (schema.enum && !schema.enum.some(option => same(option, value))) fail('choose a documented value');
  if (Object.hasOwn(schema, 'const') && !same(schema.const, value)) fail('must match the documented constant');
  for (const keyword of ['anyOf', 'oneOf'] as const) {
    const variants = schema[keyword];
    if (!variants) continue;
    const choice = keyword === 'oneOf' ? selected : undefined;
    const tag = schema.readOnlyDiscriminator;
    const context = choice !== undefined && tag && variants[choice]?.properties?.[tag]?.readOnly;
    // Never let an omission affect structural branch selection or leak from
    // a failed candidate. An ambiguous anyOf has no single active branch.
    const findings = new Set<string>();
    const matches = variants.filter((variant, index) => {
      // Only a verified read-only discriminator can narrow the candidate set.
      // Keep the wire object untouched and validate the entire selected branch.
      if (context && index !== choice) return false;
      const candidate = missing && new Set<string>();
      try {
        validateBodyValue(value, variant, path, depth + 1, undefined, candidate, root);
        candidate?.forEach(message => findings.add(message));
        return true;
      }
      catch { return false; }
    });
    if (!matches.length) fail(keyword === 'oneOf'
      ? 'must match exactly one documented schema alternative. No match found. Check required fields and Body Type'
      : 'must match at least one documented schema alternative');
    if (keyword === 'oneOf' && matches.length > 1) fail('must match exactly one documented schema alternative. Multiple matches found' +
      (tag ? '. Use Simplified and choose the matching Body Type' : ''));
    if (choice !== undefined && variants[choice] !== matches[0]) fail('payload does not match the selected Body Type');
    if (matches.length === 1) findings.forEach(message => missing?.add(message));
  }
  for (const variant of schema.allOf ?? []) validateBodyValue(value, variant, path, depth + 1, undefined, missing, root);
  if (typeof value === 'string') {
    if (schema.format && !validPayloadFormat(value, schema.format, schema.mistVariable)) {
      fail('expected a valid ' + schema.format.toUpperCase() + (schema.mistVariable ? ' or a Mist variable such as {{name}}' : ''));
    }
    const length = [...value].length;
    if (schema.minLength !== undefined && length < schema.minLength) fail(`minimum length is ${schema.minLength}`);
    if (schema.maxLength !== undefined && length > schema.maxLength) fail(`maximum length is ${schema.maxLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) fail('does not match the documented pattern');
  }
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) fail('must be finite');
    if (schema.minimum !== undefined && value < schema.minimum) fail(`minimum is ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) fail(`maximum is ${schema.maximum}`);
    if (schema.exclusiveMinimum !== undefined && value <= schema.exclusiveMinimum) fail(`must be greater than ${schema.exclusiveMinimum}`);
    if (schema.exclusiveMaximum !== undefined && value >= schema.exclusiveMaximum) fail(`must be less than ${schema.exclusiveMaximum}`);
    if (schema.multipleOf !== undefined && Math.abs(value / schema.multipleOf - Math.round(value / schema.multipleOf)) > 1e-8) fail(`must be a multiple of ${schema.multipleOf}`);
  }
  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) fail(`minimum item count is ${schema.minItems}`);
    if (schema.maxItems !== undefined && value.length > schema.maxItems) fail(`maximum item count is ${schema.maxItems}`);
    if (schema.uniqueItems && new Set(value.map(item => JSON.stringify(canonical(item)))).size !== value.length) fail('items must be unique');
    if (schema.items) value.forEach((item, index) => validateBodyValue(item, schema.items!, `${path}[${index}]`, depth + 1, undefined, missing, root));
  }
  if (object(value)) {
    if (missing) for (const { field, equals, targets } of schema.nonemptyWhen ?? []) {
      if (!Object.hasOwn(value, field) || value[field] !== equals) continue;
      const populated = targets.some(key => {
        if (!Object.hasOwn(value, key)) return false;
        const entries = value[key];
        return Array.isArray(entries) ? entries.length > 0 : object(entries) && Object.keys(entries).length > 0;
      });
      if (!populated) missing.add(`${path} requires at least one entry in ${targets.join(' or ')} for the selected ${field} setting`);
    }
    if (missing) for (const rule of schema.requiredWhen ?? []) {
      const { field, target } = rule;
      if (Object.hasOwn(value, target)) continue;
      if (rule.kind === 'absent') {
        if (!Object.hasOwn(value, field)) missing.add(`${path}.${target} is required when ${field} is omitted`);
        continue;
      }
      const source = rule.kind === 'parent' ? root : value;
      const driver = conditionValue(source, field);
      if (rule.ignoredWhenEnabled && conditionValue(value, rule.ignoredWhenEnabled) === true) continue;
      if (rule.provided) {
        const supplied = conditionValue(value, rule.provided);
        if (typeof supplied !== 'string' || supplied.length === 0) continue;
      }
      if (driver !== rule.equals && !(typeof driver === 'string' && rule.alternatives?.includes(driver))) continue;
      const { guard, and } = rule;
      if (and && (!Object.hasOwn(value, and.field) || value[and.field] !== and.equals)) continue;
      if (guard && Object.hasOwn(value, guard.field) && value[guard.field] !== guard.equals) continue;
      const second = and?.field ?? rule.provided;
      const setting = rule.kind === 'parent' ? 'Body.' + field : second ? field + ' and ' + second : field;
      missing.add(`${path}.${target} is required by the selected ${setting} setting${second ? 's' : ''}`);
    }
    const count = Object.keys(value).length;
    if (schema.minProperties !== undefined && count < schema.minProperties) fail(`minimum property count is ${schema.minProperties}`);
    if (schema.maxProperties !== undefined && count > schema.maxProperties) fail(`maximum property count is ${schema.maxProperties}`);
    for (const name of schema.required ?? []) if (!Object.hasOwn(value, name)) fail(`missing required field ${name}`);
    for (const [name, item] of Object.entries(value)) {
      const declared = schema.properties && Object.hasOwn(schema.properties, name) ? schema.properties[name] : undefined;
      if (declared) validateBodyValue(item, declared, `${path}.${name}`, depth + 1, undefined, missing, root);
      else if (schema.additionalProperties === false) fail('unknown field in closed object');
      else if (object(schema.additionalProperties)) validateBodyValue(item, schema.additionalProperties, `${path}.*`, depth + 1, undefined, missing, root);
    }
  }
}

function decode(field: FormValue, value: unknown, path: string): unknown {
  if (field.encoding === 'json' && typeof value === 'string') {
    return parseInput(value, `${path}: enter valid JSON`);
  }
  if (!field.children || value === null) return value;
  const read = (entry: unknown, label: string) => {
    if (!object(entry)) throw new Error(`${label}: expected a form`);
    const grouped = field.encoding !== 'object';
    const optional = grouped ? entry._optional ?? {} : entry;
    if (!object(optional)) throw new Error(`${label}: invalid attributes`);
    const values: [string, unknown][] = [];
    for (const [key, input] of Object.entries(optional)) {
      const child = field.children!.find(child => !child.required && (child.name === key || child.reference?.inputName === key));
      if (!child) throw new Error(`${label}: unsupported attribute ${key}`);
      const childPath = `${label}.${child.name}`;
      if (child.reference && Object.hasOwn(optional, child.name) && Object.hasOwn(optional, child.reference.inputName)) {
        throw new Error(`${childPath}: choose either the searchable selector or the raw ID input, not both`);
      }
      const resolved = child.reference?.inputName === key
        ? resolveReferenceValue(child.reference, input, childPath)
        : decode(child, input, childPath);
      if (child.reference && child.schema) validateBodyValue(resolved, child.schema, childPath);
      values.push([child.name, resolved]);
    }
    if (grouped) {
      for (const key of Object.keys(entry)) {
        if (key !== '_optional' && !field.children!.some(c => c.required && c.name === key)) throw new Error(`${label}: unexpected form field ${key}`);
      }
      for (const child of field.children!.filter(c => c.required)) {
        if (entry[child.name] === undefined) throw new Error(`${label}: missing required field ${child.name}`);
        values.push([child.name, decode(child, entry[child.name], `${label}.${child.name}`)]);
      }
    }
    return Object.fromEntries(values);
  };
  if (field.encoding === 'object') return read(value, path);
  if (!object(value) || Object.keys(value).some(key => key !== 'entry')) throw new Error(`${path}: invalid form`);
  if (field.encoding === 'group') return read(value.entry, path);
  if (!Array.isArray(value.entry)) throw new Error(`${path}: expected a list of items`);
  return value.entry.map((row, i) => read(row, `${path}[${i}]`));
}

export function buildBodyFromFields(editor: BodyEditor, parameters: Record<string, unknown>): unknown {
  const selected = parameters[editor.collection] ?? {};
  if (!object(selected)) throw new Error('Add Body Fields using the defined field list');
  const values: Array<[BodyField, unknown, boolean]> = [];
  const names = new Set<string>();
  for (const [name, value] of Object.entries(selected)) {
    const field = editor.fields.find(field => (field.name === name || field.reference?.inputName === name) && !field.required);
    if (!field) throw new Error(`Remove unsupported body field ${name} for this operation`);
    if (names.has(field.name)) throw new Error(`Body.${field.name}: choose either the searchable selector or the raw ID input, not both`);
    names.add(field.name);
    const condition = field.reference?.condition;
    if (condition && name === field.reference?.inputName && !conditionMatches(condition, parameters[condition.parameter])) {
      throw new Error(`Body.${field.name}: select ${condition.equals} for ${condition.field} before using this selector`);
    }
    values.push([field, value, name === field.reference?.inputName]);
  }
  for (const field of editor.fields.filter(field => field.required)) {
    const selector = `${field.parameter}_selection`;
    const selected = Boolean(field.reference && Object.hasOwn(parameters, selector));
    const condition = field.reference?.condition;
    if (selected && condition && !conditionMatches(condition, parameters[condition.parameter])) {
      throw new Error(`Body.${field.name}: enter IDs manually unless ${condition.field} is ${condition.equals}`);
    }
    if (selected && Object.hasOwn(parameters, field.parameter)) throw new Error(`Body.${field.name}: choose either the searchable selector or the raw ID input, not both`);
    values.push([field, parameters[selected ? selector : field.parameter], selected]);
  }
  if (editor.root === 'variant' && values.length !== 1) throw new Error('Choose exactly one Body Type');
  const body = Object.fromEntries(values.map(([field, input, reference]) => {
    const value = reference ? resolveReferenceValue(field.reference!, input, `Body.${field.name}`) : decode(field, input, `Body.${field.name}`);
    if (reference && field.required && Array.isArray(value) && !value.length) throw new Error(`Body.${field.name}: select at least one resource`);
    validateBodyValue(value, field.schema, `Body.${field.name}`);
    return [field.name, value];
  }));
  if (editor.root === 'array') return body.items;
  if (editor.root === 'variant') return Object.values(body)[0];
  if (editor.root === 'map') {
    const rows = body.entries as { key: string; value: unknown }[];
    const entries = rows.map(({ key, value }) => [key, value] as const);
    if (new Set(entries.map(([key]) => key)).size !== entries.length) throw new Error('Body contains duplicate keys');
    return Object.fromEntries(entries);
  }
  return body;
}
