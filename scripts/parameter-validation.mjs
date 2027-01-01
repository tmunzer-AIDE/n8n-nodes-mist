import { isIP } from 'node:net';
import { resolveSchema } from './oas-schema.mjs';
import { acceptsCsv } from './reference-discovery.mjs';

// Only compile reviewed patterns. Never execute arbitrary vendor expressions.
const patterns = new Map([
  ['^[0-9a-fA-F]{12}$', ['12 hexadecimal MAC digits', /^[0-9a-fA-F]{12}$/, 'mac']],
  ['^[1-5](,[1-5])*$', ['Ratings 1–5, including CSV', /^[1-5](,[1-5])*$/, 'ratings']],
  ['^[a-zA-Z]{2}$', ['Two ASCII letters', /^[a-zA-Z]{2}$/, 'country']],
]);
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
function matches(constraint, value) {
  if (typeof value !== 'string') return false;
  if (constraint === 'uuid') return uuid.test(value);
  if (constraint === 'ipv4') return isIP(value) === 4;
  return patterns.get(constraint)?.[1].test(value) ?? false;
}

function examples(schema) {
  return [...(schema.examples ?? []), ...(schema.example === undefined ? [] : [schema.example])];
}

// A response example can contradict a filter. It cannot grant an input format.
function resultConflicts(spec, operation, parameter, constraint) {
  const response = resolveSchema(spec, operation.responses?.['200']);
  const root = resolveSchema(spec, response.content?.['application/json']?.schema);
  const records = resolveSchema(spec, root.properties?.results ?? root);
  const row = resolveSchema(spec, records.items);
  const field = resolveSchema(spec, row.properties?.[parameter.name]);
  return examples(field).some(value => value != null && value !== '' && !matches(constraint, value));
}

function assess(spec, operation, p, constraint) {
  const values = examples(p.schema);
  const manual = reason => ({ disposition:'manual', reason });
  if (p.schema.type !== 'string' || (!patterns.has(constraint) && !['uuid','ipv4'].includes(constraint))) {
    return manual('Unreviewed constraint or wire type');
  }
  if (p.in === 'query' && resultConflicts(spec, operation, p, constraint)) {
    return manual('Same-name response item example conflicts with the parameter syntax');
  }
  if (constraint === 'uuid' && (acceptsCsv(p.description) || p.reference?.wire === 'csv')) {
    if (p.in === 'query' && acceptsCsv(p.description) && p.reference?.wire === 'csv' &&
        values.some(v => typeof v === 'string' && v.includes(',')) &&
        values.every(v => typeof v === 'string' && v.split(',').every(part => matches(constraint, part)))) {
      return { disposition:'automatic', check:'uuidCsv', rule:'UUID per CSV element', reason:'Description, example and selector agree on CSV' };
    }
    return manual('Incomplete or conflicting list evidence');
  }
  if (values.some(v => !matches(constraint, v))) return manual('Conflicting parameter example');
  const rule = patterns.get(constraint)?.[0] ?? (constraint === 'uuid' ? 'Single UUID' : 'IPv4 address');
  return { disposition:'automatic', check:patterns.get(constraint)?.[2] ?? constraint, rule, reason:patterns.has(constraint) ? 'Reviewed anchored OAS pattern' : 'Explicit scalar format' };
}

// Only the generation pass attaches checks. Standalone assessments stay read-only.
export function parameterCoverage(spec, catalog, exclusions) {
  const used = new Set();
  const rows = [];
  for (const op of catalog.operations) {
    const operation = spec.paths[op.path][op.method.toLowerCase()];
    for (const p of op.parameters) {
      if (!['path','query'].includes(p.in)) continue;
      if (exclusions) {
        delete p.checks;
        delete p.excludedFormat;
      }
      for (const keyword of ['format','pattern']) {
        const constraint = p.schema[keyword];
        if (!constraint) continue;
        const assessment = assess(spec, operation, p, constraint);
        if (exclusions) {
          const key = p.in + '.' + p.name;
          const name = op.id + '.' + key;
          const exception = exclusions[op.id]?.[key];
          if (exception) {
            if (keyword !== 'format' || constraint !== exception.format || !exception.reason?.trim() ||
                p.in !== 'query' || p.schema.type !== 'string' || assessment.check ||
                !resultConflicts(spec, operation, p, constraint)) throw new Error('Incompatible parameter exclusion ' + name);
            used.add(name);
            p.excludedFormat = true;
            assessment.exclusion = exception.reason;
          } else {
            if (!assessment.check) throw new Error('Unreviewed parameter constraint ' + name);
            (p.checks ??= []).push(assessment.check);
          }
        }
        rows.push({ operation:op.id, location:p.in, parameter:p.name, keyword, constraint,
          required:p.required, examples:examples(p.schema).length,
          ...(p.reference && { selectorWire:p.reference.wire }),
          ...assessment });
      }
    }
  }
  for (const [id, rules] of Object.entries(exclusions ?? {})) {
    if (!Object.keys(rules).length) throw new Error('Empty parameter exclusion ' + id);
    for (const key of Object.keys(rules)) if (!used.has(id + '.' + key)) throw new Error('Unused parameter exclusion ' + id + '.' + key);
  }
  const actions = items => new Set(items.map(r => r.operation)).size;
  const manual = rows.filter(r => r.disposition === 'manual');
  const automatic = rows.length - manual.length;
  const csv = rows.filter(r => r.rule === 'UUID per CSV element').length;
  const groups = new Map();
  for (const row of rows) {
    const key = [row.location, row.keyword, row.rule ?? 'Manual review'].join(' | ');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  }
  const summary = [...groups].sort(([a],[b]) => a.localeCompare(b)).map(([key, group]) =>
    '| ' + key + ' | ' + group.length + ' | ' + actions(group) + ' |').join('\n');
  const exceptions = rows.filter(r => r.disposition === 'manual' || r.rule === 'UUID per CSV element')
    .map(r => '| ' + [r.operation, r.parameter, r.rule ?? 'Manual', r.reason].join(' | ') + ' |').join('\n');
  const totals = { constraints:rows.length, actions:actions(rows), automatic, direct:automatic - csv, csv, manual:manual.length };
  const conflict = manual.some(r => r.operation === 'searchOrgPskPortalLogs' && r.parameter === 'name_id');
  const markdown = `# Mist path and query validation coverage

Generated from Mist ${catalog.version}. [Per-annotation JSON](../generated/parameter-validation-coverage.json) lists the operation, location, parameter, constraint, evidence and compiled check or exclusion.

## Scope

${rows.length} top-level format and pattern annotations across ${totals.actions} operations. Each keyword counts once per effective parameter after resolving references and operation-level replacements. Action counts overlap. Body fields, unannotated strings, array items and cross-parameter dependencies are outside this review.

| Location | Keyword | Compiled check | Occurrences | Actions |
| --- | --- | --- | ---: | ---: |
${summary}

Generic validation covers ${automatic} annotations, including ${automatic - csv} direct checks and ${csv} UUID list checks. Reviewed exclusions leave ${manual.length} annotation manual.

## Serialization and conflicting evidence

| Operation | Query field | Handling | Evidence |
| --- | --- | --- | --- |
${exceptions}

For UUID lists, accept a single UUID or check every comma-separated element. Reject empty elements. Preserve the submitted wire value. A negative statement about CSV, as in getOrgInventory.site_id, does not enable lists.

${conflict ? 'The PSK portal log search describes SSO NameID and returns an email-style example in results[].name_id despite the UUID filter annotation. Leave that query as text pending clarification. Do not infer an email requirement. Its separate id filter remains a UUID.' : ''}

## Implementation guidance

- Check resolved values in Preview and API Request, including selectors, manual values, expressions and credential fallbacks. Preserve omission. Do not rewrite values.
- Reuse the body validator's UUID syntax without restricting UUID version or variant. Check IPv4 syntax only. The three reviewed patterns require compact MACs, ratings or two letters. They do not prove device identity or country validity.
- Review new patterns before use. The assessment checks parameter examples and same-name result item examples where available. It cannot establish undocumented server behavior.
- Saved workflows with placeholder IDs need valid replacements. Diagnostics never echo submitted values.
`;
  return { report:{ version:catalog.version, totals, rows }, markdown };
}
