import { isDeepStrictEqual } from 'node:util';
import { resolveSchema, schemaType } from './oas-schema.mjs';

// Direct presence checks require a complete, positive single comparison.
// Compound clauses and references require additional evidence below.
const direct = /(?:^|[.,;]\s+)required (?:if|when)\s+`(\w+)`\s*(?:==?|is)\s*`([\w-]+)`(?=$|[.,;])(?![,;.]\s*(?:and|or|unless|except|but|only if|provided)\b)/i;
const qualifier = /\b(?:when|optional if)\s+`(\w+)`\s*==\s*`([\w-]+)`/i;

function comparison(spec, parent, field, literal) {
  if (!Object.hasOwn(parent.properties, field)) return;
  const driver = resolveSchema(spec, parent.properties[field]);
  if (driver.readOnly) return;
  const type = schemaType(driver);
  if (type === 'string' && driver.enum?.includes(literal)) return { field, equals: literal };
  if (type === 'boolean' && ['true','false'].includes(literal)) {
    const equals = literal === 'true';
    if (!driver.enum || driver.enum.includes(equals)) return { field, equals };
  }
}

// Parse the entire condition before resolving any single comparison. A
// partially understood list must never become a stricter, shorter rule.
const term = /^`(\w+)`\s*==\s*`([\w-]+)`$/;
function alternatives(text) {
  let terms;
  if (text.startsWith('- ') || text.startsWith('* ')) {
    terms = text.split(/\r?\n/).map(line =>
      line.trim().match(/^[-*]\s+(`\w+`\s*==\s*`[\w-]+`)(?:\s+\([^()]*\)|:\s+[^\n]+)?$/)?.[1]);
  } else {
    const clause = text.split(/[.;]/, 1)[0];
    if (!clause.includes(' or ')) return;
    terms = clause.split(/,\s+|\s+or\s+/);
  }
  const tests = terms.map(t => t?.match(term));
  if (tests.length < 2 || tests.some(t => !t || t[1] !== tests[0][1])) return;
  const values = tests.map(t => t[2]);
  if (new Set(values).size === values.length) return { field:tests[0][1], values };
}

function discover(spec, schema, target, text, parent) {
  const clause = text?.match(/(?:^|[.,;]\s+)required (?:if|when)\s+([\s\S]+)$/i)?.[1];
  if (!clause || (text.match(/\brequired (?:if|when)\b/gi) ?? []).length !== 1) return;
  if (/[.,;]\s*(?:unless|except|but|only if|provided|and|or)\b/i.test(clause)) return;
  const props = schema.properties;
  if (/^enabled(?:$|,\s+[^\n]+$)/i.test(clause)) {
    const test = comparison(spec, schema, 'enabled', 'true');
    if (test?.equals === true && target !== 'enabled') return { ...test, kind:'enabled' };
    return;
  }
  const absent = clause.match(/^`(\w+)` is not provided\.?$/i)?.[1];
  if (absent && Object.hasOwn(props, absent)) {
    const list = resolveSchema(spec, props[absent]);
    const item = resolveSchema(spec, list.items);
    const scalar = resolveSchema(spec, props[target]);
    if (list.type === 'array' && list.minItems >= 1 && !list.readOnly && !list.nullable && !item.readOnly && !item.nullable &&
        scalar.type === 'string' && !scalar.nullable && item.type === scalar.type && scalar.format && item.format === scalar.format &&
        list.description?.includes('take precedence over `' + target + '`')) {
      return { kind:'absent', field:absent };
    }
    return;
  }
  const both = clause.replace(/\.$/, '').split(' and ');
  if (both.length === 2 && term.test(both[0])) {
    const tests = both.map(part => {
      const match = part.match(term);
      return match && comparison(spec, schema, match[1], match[2]);
    });
    if (tests.every(t => typeof t?.equals === 'boolean' && t.field !== target) && tests[0].field !== tests[1].field) {
      return { kind:'both', ...tests[0], and:tests[1] };
    }
    return;
  }
  const list = alternatives(clause);
  const single = text.match(direct);
  if (!list && (!single || /(?:\b(?:and|or)\b|,)\s*`\w+`\s*(?:==?|is\b)/i.test(text))) return;
  let field = list?.field ?? single[1];
  const values = list?.values ?? [single[2]];
  let source = schema;
  let kind = list && 'alternatives';
  if (!Object.hasOwn(props, field)) {
    const refs = Object.keys(props).filter(key => props[key].$ref === '#/components/schemas/' + field);
    if (refs.length === 1 && !list) {
      field = refs[0];
      kind = 'component';
    } else if (!refs.length && parent && Object.hasOwn(parent.properties, field)) {
      source = parent;
      kind = 'parent';
    } else return;
  }
  if (field === target) return;
  const tests = values.map(value => comparison(spec, source, field, value));
  if (tests.some(t => !t || (kind && typeof t.equals !== 'string'))) return;
  return { ...tests[0], ...(kind && { kind }), ...(list && { alternatives:values.slice(1) }) };
}

// A union is eligible only when every possible shape is a collection.
function collection(schema) {
  if (!schema || schema.readOnly || schema.allOf || schema.anyOf) return false;
  if (schema.oneOf) return !schema.type && schema.oneOf.length > 0 && schema.oneOf.every(collection);
  if (schema.type === 'array') return !!schema.items && !schema.items.readOnly;
  return schema.type === 'object' && !schema.properties &&
    typeof schema.additionalProperties === 'object' && !schema.additionalProperties.readOnly;
}

function reciprocal(spec, schema, output, target, text) {
  const pattern = /(?:^|[.;]\s+)required (?:if|when)\s+`(\w+)`\s*(?:is|==?)\s*`(true|false)` and `(\w+)` is empty\.?$/i;
  const parse = description => description?.match(/\brequired\b/gi)?.length === 1 && description.match(pattern);
  const match = parse(text);
  if (!match) return;
  const [, field, literal, other] = match;
  // Emit the pair once in stable key order, independent of property order.
  if (target >= other || !Object.hasOwn(schema.properties, other) || output.required?.includes(other) ||
      !collection(output.properties[target]) || !collection(output.properties[other])) return;
  const reverse = parse(resolveSchema(spec, schema.properties[other]).description?.trim());
  if (!reverse || reverse[1] !== field || reverse[2] !== literal || reverse[3] !== target) return;
  const test = comparison(spec, schema, field, literal);
  if (typeof test?.equals === 'boolean') return { kind:'reciprocal', ...test, other };
}

// Reviewed exceptions may narrow a documented condition or supply evidence
// for an otherwise unsupported comparison. No operation IDs reach the validator.
function writablePath(spec, schema, path) {
  for (const name of path.split('.')) {
    if (schemaType(schema) !== 'object' || !schema.properties || !Object.hasOwn(schema.properties, name)) return;
    schema = resolveSchema(spec, schema.properties[name]);
    if (schema.readOnly) return;
  }
  return schema;
}

function reviewedCondition(spec, schema, target, text, discovered, policy) {
  if (!policy || (text?.match(/\brequired (?:if|when)\b/gi) ?? []).length !== 1) return;
  const { field, values, targetType, reason, qualified, documentedLiteral, parentExcept,
    provided, ignoredWhenEnabled, ...unknown } = policy;
  if (Object.keys(unknown).length || !reason?.trim() || !text || !Array.isArray(values) || !values.length ||
      new Set(values).size !== values.length || !/^\w+(?:\.\w+)*$/.test(field) || field === target ||
      [qualified, documentedLiteral, parentExcept, provided, ignoredWhenEnabled].filter(v => v !== undefined).length !== 1) return;
  const destination = writablePath(spec, schema, target);
  if (!destination || schemaType(destination) !== targetType || !['string','array'].includes(targetType)) return;
  const [equals, ...rest] = values;
  const rule = { override:true, field, equals, ...(rest.length && { alternatives:rest }) };
  if (parentExcept) {
    if (!Array.isArray(parentExcept) || !parentExcept.length || parentExcept.some(v => values.includes(v)) ||
        !isDeepStrictEqual(discovered, { kind:'parent', field, equals, alternatives:[...rest,...parentExcept] })) return;
    return { ...rule, kind:'parent' };
  }

  const driver = writablePath(spec, schema, field);
  if (!driver) return;
  if (provided) {
    const sibling = writablePath(spec, schema, provided);
    if (!isDeepStrictEqual(discovered, { field, equals }) || rest.length || typeof equals !== 'boolean' ||
        !sibling || schemaType(sibling) !== 'string' || provided === target ||
        !text.includes('If ' + provided + ' was provided, provide a corresponding value.')) return;
    return { ...rule, provided };
  }
  if (discovered || driver.type !== 'string') return;
  if (qualified) {
    // Require the full bullet list, including the final qualified alternative.
    const lines = text.split('\n').map(line => line.trim());
    if (lines.shift() !== 'Required if:' || lines.pop() !== 'if from matching ' + target ||
        values.includes(qualified) || !driver.enum?.includes(qualified)) return;
    const tests = lines.map(line => line.match(/^\* `(\w+)`==`([\w-]+)`$/));
    if (tests.some(t => !t || t[1] !== field || !driver.enum.includes(t[2])) ||
        !isDeepStrictEqual(tests.map(t => t[2]), [...values,qualified])) return;
    return rule;
  }
  const match = text.match(/(?:^|\. )Required (?:if|when) `([\w.]+)`==`([\w-]+)`(?:\.|$)/);
  if (!match || match[1] !== field || match[2] !== equals || rest.length) return;
  if (documentedLiteral === true && !driver.enum && driver.description?.includes('use `' + equals + '`')) return rule;
  if (ignoredWhenEnabled && driver.enum?.includes(equals)) {
    const guard = writablePath(spec, schema, ignoredWhenEnabled);
    if (guard?.type !== 'boolean' || (guard.enum && !guard.enum.includes(true)) ||
        !guard.description?.startsWith('When enabled:') ||
        !guard.description.split('\n').some(line => line.trim() === '* `' + target + '` is ignored')) return;
    return { ...rule, ignoredWhenEnabled };
  }
}

export function conditionCompiler(spec, exclusions = {}, requirements = {}) {
  const applied = new Set();
  const used = new Set();
  function apply(input, schema, output, parent) {
    if (!schema.properties) return;
    const component = input.$ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
    for (const [target, property] of Object.entries(schema.properties)) {
      if (output.properties[target].readOnly || output.required?.includes(target)) continue;
      const text = resolveSchema(spec, property).description?.trim();
      const test = reciprocal(spec, schema, output, target, text) ?? discover(spec, schema, target, text, parent);
      if (component && Object.hasOwn(requirements[component] ?? {}, target)) {
        const name = component + '.' + target;
        if (Object.hasOwn(exclusions[component] ?? {}, target)) throw new Error('Conflicting conditional policy ' + name);
        const rule = reviewedCondition(spec, schema, target, text, test, requirements[component][target]);
        if (!rule) throw new Error('Incompatible conditional requirement ' + name);
        (output.requiredWhen ??= []).push({ target, ...rule });
        applied.add(name);
        continue;
      }
      if (!test) continue;
      if (component && Object.hasOwn(exclusions[component] ?? {}, target)) {
        const { reason, ...expected } = exclusions[component][target] ?? {};
        if (!isDeepStrictEqual(expected, test) || !reason?.trim()) {
          throw new Error('Incompatible conditional exclusion ' + component + '.' + target);
        }
        used.add(component + '.' + target);
        continue;
      }
      if (test.kind === 'reciprocal') {
        (output.nonemptyWhen ??= []).push({ field:test.field, equals:test.equals, targets:[target, test.other] });
        continue;
      }
      if (test.kind === 'parent' || test.kind === 'absent') {
        (output.requiredWhen ??= []).push({ target, ...test });
        continue;
      }
      // A secondary setting may apply only in a particular mode. An explicit
      // conflicting mode disables the rule. Omission does not imply a default.
      const mode = resolveSchema(spec, schema.properties[test.field]).description?.match(qualifier);
      const guard = mode && comparison(spec, schema, mode[1], mode[2]);
      if (mode && (!guard || guard.field === target || guard.field === test.field)) continue;
      (output.requiredWhen ??= []).push({ target, ...test, ...(guard && { guard }) });
    }
  }
  function verify() {
    for (const [component, fields] of Object.entries(requirements)) {
      if (!Object.keys(fields).length) throw new Error('Empty conditional requirement ' + component);
      for (const target of Object.keys(fields)) if (!applied.has(component + '.' + target)) {
        throw new Error('Unused conditional requirement ' + component + '.' + target);
      }
    }
    for (const [component, fields] of Object.entries(exclusions)) {
      if (!Object.keys(fields).length) throw new Error('Empty conditional exclusion ' + component);
      for (const target of Object.keys(fields)) if (!used.has(component + '.' + target)) {
        throw new Error('Unused conditional exclusion ' + component + '.' + target);
      }
    }
  }
  return { apply, verify };
}
