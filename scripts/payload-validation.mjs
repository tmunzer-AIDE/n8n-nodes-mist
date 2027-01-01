import { conditionCompiler } from './payload-conditions.mjs';
import { formatCompiler, payloadFormats } from './payload-formats.mjs';
import { isDeepStrictEqual } from 'node:util';
import { resolveSchema } from './oas-schema.mjs';

import { compileBodySchema } from './body-editors.mjs';

// Apply reviewed wire exceptions before generating either the editor or the validator.
export function payloadRequest(spec, operation, exception) {
  if (!operation.requestBody) return;
  const request = resolveSchema(spec, operation.requestBody);
  if (!exception) return request;
  const json = request.content['application/json'];
  const root = resolveSchema(spec, json?.schema);
  const item = resolveSchema(spec, root.items);
  const id = resolveSchema(spec, item.properties?.id);
  if (Object.keys(exception).length !== 1 || !exception.requiredItemId ||
      root.type !== 'array' || root.items?.$ref !== '#/components/schemas/' + exception.requiredItemId ||
      !id.readOnly || id.type !== 'string' || id.format !== 'uuid' || item.required?.includes('id') ||
      !/`id` is required for each entry/i.test(operation.description)) {
    throw new Error('Invalid payload exception for ' + operation.operationId);
  }
  const items = { ...item, required: [...(item.required ?? []), 'id'],
    properties: { ...item.properties, id: { ...id, readOnly: false } } };
  return { ...request, content: { ...request.content, 'application/json': { ...json, schema: { ...root, items } } } };
}

const keywords = ['type', 'enum', 'const', 'minimum', 'maximum', 'exclusiveMinimum', 'exclusiveMaximum',
  'multipleOf', 'minLength', 'maxLength', 'pattern', 'minItems', 'maxItems', 'minProperties', 'maxProperties'];
const compositions = ['oneOf', 'anyOf', 'allOf'];
const conditional = /\brequired (?:if|when|unless|only if)|\bmutually exclusive|\bcannot be used with|\bonly one of\b/i;

function inspect(spec, op, media, schema, contract) {
  const multipart = media === 'multipart/form-data';
  const raw = contract;
  const fields = op.bodyEditor && !(multipart && op.contentTypes.length > 1) ? contract : undefined;
  const row = { operation: op.id, media, simplified: !!fields, constraints: {}, formats: {}, evidence: {} };
  const resolve = value => resolveSchema(spec, value);
  function visit(input, path, a, b, ancestors = new Set()) {
    const mark = (reason, at = path) => (row.evidence[reason] ??= []).push(at);
    if (input.$ref && ancestors.has(input.$ref)) return mark('recursiveReference');
    const next = input.$ref ? new Set([...ancestors, input.$ref]) : ancestors;
    const s = resolve(input);
    function record(key, matches) {
      const counts = row.constraints[key] ??= { occurrences: 0, raw: 0, simplified: 0 };
      counts.occurrences++;
      if (matches(a)) counts.raw++;
      if (fields && matches(b)) counts.simplified++;
    }
    if (s.readOnly) {
      record('readOnly', v => v?.readOnly === true);
      return;
    }
    for (const rule of a?.nonemptyWhen ?? []) {
      for (const target of rule.targets) {
        mark('conditionalReciprocal', path + '.' + target);
        mark(op.method === 'PUT' ? 'conditionalWarning' : 'conditionalRequired', path + '.' + target);
      }
    }
    for (const rule of a?.requiredWhen ?? []) {
      if (rule.override) mark('conditionalOverride', path + '.' + rule.target);
      else if (rule.kind) mark('conditionalExtended', path + '.' + rule.target);
      mark(op.method === 'PUT' ? 'conditionalWarning' : 'conditionalRequired', path + '.' + rule.target);
    }
    if (conditional.test(s.description)) mark('conditionalProse');
    if (s.format) {
      row.formats[s.format] = (row.formats[s.format] ?? 0) + 1;
      if (payloadFormats.has(s.format)) {
        record('format.' + s.format, v => (s.type === 'array' ? v?.items : v)?.format === s.format);
        if (a?.mistVariable) mark('mistVariableAllowed');
      }
      if (s.type === 'array') mark('arrayFormat');
      if (/\bvariables?\b|\{\{/.test(s.description?.toLowerCase() ?? '')) mark('formatVariable');
    }
    if (s.contentMediaType) mark('contentMediaType');
    if (s.type === 'string' && /\.mac$/.test(path) && !s.format && !s.pattern) mark('plainMac');
    if (Array.isArray(s.type) && s.type.includes('null')) mark('nullable');
    if (multipart && path === '$.file') return mark('upload');
    for (const key of keywords) if (Object.hasOwn(s, key)) {
      record(key, v => isDeepStrictEqual(v?.[key], s[key]));
    }
    if (s.uniqueItems) record('uniqueItems', v => v?.uniqueItems);
    for (const name of s.required ?? []) {
      if (resolve(s.properties?.[name]).readOnly) mark('requiredReadOnly', path + '.' + name);
      else if (!(multipart && path === '$' && name === 'file')) record('required', v => v?.required?.includes(name));
    }
    if (s.additionalProperties === false) record('closedObject', v => v?.additionalProperties === false);
    if (typeof s.additionalProperties === 'object') {
      record('typedExtras', v => typeof v?.additionalProperties === 'object');
      visit(s.additionalProperties, path + '.*', a?.additionalProperties, b?.additionalProperties, next);
    }
    if (s.items) {
      record('items', v => !!v?.items);
      visit(s.items, path + '[]', a?.items, b?.items, next);
    }
    for (const [name, child] of Object.entries(s.properties ?? {})) {
      visit(child, path + '.' + name, a?.properties?.[name], b?.properties?.[name], next);
    }
    if (s.discriminator) {
      const { propertyName, mapping } = s.discriminator;
      const verified = s.oneOf?.every(variant => {
        const branch = resolve(variant);
        const tag = resolve(branch.properties?.[propertyName]);
        return !tag.readOnly && branch.required?.includes(propertyName) && tag.enum?.length === 1
          && variant.$ref && mapping?.[tag.enum[0]] === variant.$ref;
      });
      mark(verified ? 'verifiedDiscriminator' : a?.readOnlyDiscriminator ? 'overriddenDiscriminator' : 'reviewDiscriminator');
    }
    for (const key of compositions) if (s[key]) {
      if (path === '$') mark('rootUnion');
      record(key, v => v?.[key]?.length === s[key].length);
      s[key].forEach((child, i) => visit(child, path + '<' + key + i + '>', a?.[key]?.[i], b?.[key]?.[i], next));
    }
  }
  visit(schema, '$', raw, fields);
  return row;
}

export function payloadCoverage(spec, catalog, contracts = compilePayloads(spec, catalog)) {
  const operations = catalog.operations.filter(o => o.hasBody);
  const rows = operations.flatMap(op => {
    const request = resolveSchema(spec, spec.paths[op.path][op.method.toLowerCase()].requestBody);
    return Object.entries(request.content).map(([media, body]) => inspect(spec, op, media, body.schema, contracts[op.id][media]));
  });
  const reviewed = operations.filter(o => o.bodyEditor?.fields.some(f => f.reviewed)).length;
  const keys = group => [...new Set(rows.flatMap(r => Object.keys(r[group])))].sort();
  const sum = (list, fn) => list.reduce((n, r) => n + fn(r), 0);
  const actions = list => new Set(list.map(r => r.operation)).size;
  const matching = key => rows.filter(r => r.evidence[key]);
  const names = key => matching(key).map(r => r.operation).join(', ') || 'none';
  const totals = keys('constraints').map(key => {
    const list = rows.filter(r => r.constraints[key]);
    const total = (column, subset = list) => sum(subset, r => r.constraints[key][column]);
    return { key, actions: actions(list), occurrences: total('occurrences'), raw: total('raw'),
      simplified: total('simplified'), eligible: total('occurrences', list.filter(r => r.simplified)) };
  });
  const count = media => rows.filter(r => r.media === media).length;
  const groups = {
    'Types, required names, enums, bounds and patterns': ['type', 'required', 'enum', 'minimum', 'maximum', 'minLength', 'maxLength', 'pattern'],
    'Array items, length and uniqueness': ['items', 'minItems', 'maxItems', 'uniqueItems'],
    'Closed objects, typed extras and property limits': ['closedObject', 'typedExtras', 'minProperties', 'maxProperties'],
    'Schema composition': compositions,
    'String formats': [...payloadFormats].map(f => 'format.' + f),
  };
  const gaps = Object.entries(groups).map(([group, checks]) => {
    const affected = rows.filter(r => checks.some(key => r.constraints[key]));
    const missing = mode => [...new Set(affected.filter(r => (mode === 'raw' || r.simplified)
      && checks.some(key => r.constraints[key]?.occurrences > r.constraints[key]?.[mode])).map(r => r.operation))];
    return { group, checks, actions: actions(affected), raw: missing('raw'), simplified: missing('simplified') };
  });
  const rules = key => sum(rows, r => r.evidence[key]?.length ?? 0);
  const active = rules('conditionalRequired') + rules('conditionalWarning');
  const report = { gaps, version: catalog.version, operations: operations.length, reviewed, totals, rows };
  const markdown = `# Mist payload validation coverage

Generated by npm run generate from Mist ${catalog.version}. [Per-action evidence](../generated/payload-validation-coverage.json) includes media types, keyword counts and review paths. Structural validation runs before Preview and API Request dispatch.

${operations.length} of ${catalog.operations.length} actions have bodies. ${count('application/json')} accept JSON and ${count('multipart/form-data')} accept multipart, including ${operations.filter(o => o.contentTypes.length > 1).length} with both. ${rows.filter(r => r.simplified).length} contracts support Simplified. Dual-mode uploads use Raw JSON for metadata.

## Current coverage

Both modes validate the resolved wire body against the same generated contract. Simplified also has bounded input checks. Multipart validates metadata separately from file bytes. Counts compare the pinned OAS with shared contracts before runtime. The read-only difference reflects the reviewed updateOrgMultipleUserMacs exception. Its operation description requires a row ID despite the shared read-only annotation.

An action has a gap if at least one check in a group is absent from an applicable validator. Groups overlap. The JSON report lists the affected operations by group and mode.

| Group | Actions with checks | Raw gaps | Simplified gaps |
| --- | ---: | ---: | ---: |
${gaps.map(g => `| ${g.group} | ${g.actions} | ${g.raw.length} | ${g.simplified.length} |`).join('\n')}

Root oneOf requires exactly one match. Simplified also checks that the match agrees with the selected Body Type.

| Check | Actions | OAS occurrences | Raw represented | Simplified represented / eligible |
| --- | ---: | ---: | ---: | ---: |
${totals.map(t => `| ${t.key} | ${t.actions} | ${t.occurrences} | ${t.raw} | ${t.simplified} / ${t.eligible} |`).join('\n')}

Each operation, media type, path and variant counts separately. Required counts writable names. Items and typedExtras count schema traversal, with child checks counted separately. ClosedObject means additionalProperties is false. ReadOnly counts excluded subtrees once. File bytes and file presence are handled by upload controls separately. Paths use [] for items, .* for dictionary values and zero-based branch indexes.

These are static matches against generated validators, including closed roots. A match does not prove complete runtime validation. Read-only fields hidden by the UI receive credit only for explicit schema guards. Depth limits and conflicting documentation still need tests.

## Structural validation

1. Use a bounded wire-body validator across Raw JSON and Simplified after expression and selector resolution. Check types including explicit null, writable required names, enums, numeric bounds, lengths and reviewed safe patterns. Preserve omission, zero, false and empty values. Never insert defaults.
2. Walk arrays and typed dictionaries, enforce size and uniqueness, reject extras only on closed objects, and check property counts. Check multipart metadata before serialization. Keep file handling separate.
3. Evaluate nested allOf, anyOf and oneOf. Preserve sibling constraints. Root unions occur in ${names('rootUnion')}. Verified writable discriminator mappings occur in ${names('verifiedDiscriminator')}.

## Conditional requirements

Of ${rules('conditionalProse')} description candidates, ${active} field paths (${active - rules('conditionalExtended') - rules('conditionalReciprocal') - rules('conditionalOverride')} direct, ${rules('conditionalExtended')} extended, ${rules('conditionalReciprocal')} reciprocal and ${rules('conditionalOverride')} reviewed) across ${actions(rows.filter(r => r.evidence.conditionalRequired || r.evidence.conditionalWarning))} actions are active. POST enforces ${rules('conditionalRequired')} and PUT warns on ${rules('conditionalWarning')} omissions. The remaining ${rules('conditionalProse') - active} are outside this phase. See the [field inventory](conditional-requirements.md). The per-operation JSON separates conditionalRequired and conditionalWarning paths. Extended paths are tagged conditionalExtended. Reviewed paths are tagged conditionalOverride. Each reciprocal pair produces one diagnostic per affected object and two conditionalReciprocal paths. Checks use supplied values and documented absence of alternatives. A conflicting explicit parent mode suppresses an inapplicable driver.

## Format coverage and exception evidence

${actions(rows.filter(r => Object.keys(r.constraints).some(k => k.startsWith('format.'))))} actions declare supported writable formats. The tables count array-level annotations once per schema location. The validator checks each supplied element. Nullable fields still allow null. Email checks use an ASCII dot-atom local part and a dotted domain. URL checks require absolute HTTP(S) syntax. These checks make no network calls.

| Evidence | Actions | Occurrences |
| --- | ---: | ---: |
${keys('evidence').map(key => `| ${key} | ${actions(matching(key))} | ${sum(matching(key), r => r.evidence[key].length)} |`).join('\n')}

| Format annotation | Actions | Occurrences |
| --- | ---: | ---: |
${keys('formats').map(key => `| ${key} | ${actions(rows.filter(r => r.formats[key]))} | ${sum(rows, r => r.formats[key] ?? 0)} |`).join('\n')}

- Reviewed schema policies cover ${names('overriddenDiscriminator')}. The switch profile and site device types are read-only. Simplified can use the selected Body Type to resolve those tags during validation only. Raw JSON must match one writable shape without a read-only tag. For ambiguous changes such as a device name alone, use Simplified. ${matching('reviewDiscriminator').length ? 'Review remaining discriminator mappings for ' + names('reviewDiscriminator') + '.' : 'No root discriminator conflicts remain unresolved.'}
- Validate hyphenated UUIDs, IPv4, unscoped IPv6, email addresses with a dotted domain and absolute HTTP(S) URLs. Reviewed array annotations apply to each mxtunnel_ids, probe_hosts and probe_hostsv6 item. Only documented gateway port IP fields allow whole Mist variable tokens. The required user MAC ID exception adds a UUID check outside the writable OAS totals. Password is sensitive metadata. Double, int32, binary and media annotations do not by themselves define additional business rules.
- The full conditional prose inventory includes active checks and candidates for review. It matches “required if/when/unless/only if”, “mutually exclusive”, “cannot be used with” and “only one of”. Verify against structured branches before adding reusable conditions for more complex dependencies. Counts overlap and repeated schemas can share one policy. Examples never activate a check. Direct descriptions must agree with a writable sibling schema.

## Keep manual or server-side

Leave unformatted strings such as plain MAC fields, opaque values and undocumented combinations permissive. Mist determines ownership, permissions, availability, credential validity and hardware or firmware eligibility. Keep uploaded file contents outside payload validation. Use value-free diagnostics and check compatibility on saved workflows before enabling new blocking rules.
`;
  return { report, markdown };
}

// A form choice can stand in for a read-only tag only when every branch is
// identified by a distinct required literal and the mapping confirms its ref.
function checkRootUnion(spec, op, input, root, policies, used) {
  const schema = resolveSchema(spec, input);
  const variants = schema.oneOf;
  if (!variants.length) throw new Error('Empty root oneOf for ' + op.id);
  const editor = op.bodyEditor;
  if (editor?.split && !schema.discriminator && variants.length === 2 &&
      variants.every(v=>[editor.split.original,editor.split.alternate].includes(v.$ref?.split('/').pop()))) return;
  if (editor && (editor.root !== 'variant' || editor.fields.length !== variants.length ||
      variants.some((v, i) => editor.fields[i].name !== (v.$ref?.split('/').pop() ?? 'variant_' + (i + 1))))) {
    throw new Error('Root oneOf editor mismatch for ' + op.id);
  }
  if (!schema.discriminator) return;
  const { propertyName, mapping } = schema.discriminator;
  const branches = variants.map(v => resolveSchema(spec, v));
  const tags = branches.map(b => resolveSchema(spec, b.properties?.[propertyName]));
  const conflicts = tags.filter(t => t.readOnly);
  if (!conflicts.length) return;
  const name = input.$ref?.split('/').pop();
  const rule = policies[name];
  if (!name || input.$ref !== '#/components/schemas/' + name || rule?.property !== propertyName ||
      !Array.isArray(rule.tags) || Object.keys(rule).length !== 2 ||
      !isDeepStrictEqual([...rule.tags].sort(), conflicts.map(t => t.enum?.[0]).sort()) ||
      new Set(tags.map(t => t.enum?.[0])).size !== tags.length ||
      Object.keys(mapping ?? {}).length !== variants.length ||
      tags.some((tag, i) => tag.type !== 'string' || tag.enum?.length !== 1 || typeof tag.enum[0] !== 'string' ||
        !branches[i].required?.includes(propertyName) || !variants[i].$ref || mapping[tag.enum[0]] !== variants[i].$ref)) {
    throw new Error('Missing or incompatible read-only discriminator policy for ' + op.id);
  }
  used.add(name);
  root.readOnlyDiscriminator = propertyName;
}

export function compilePayloads(spec, catalog, exceptions = {}, policies = {}, formatPolicies = {}, exclusions = {}, combinedObjects = {}, requirements = {}) {
  const conditions = conditionCompiler(spec, exclusions, requirements);
  const combined = new Set();
  function applyObject(input, schema, output, parent) {
    conditions.apply(input, schema, output, parent);
    const name = input.$ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
    if (!name || !Object.hasOwn(combinedObjects, name)) return;
    const refs = combinedObjects[name].map(part => ({ $ref: '#/components/schemas/' + part }));
    const parts = output.allOf;
    if (refs.length < 2 || !isDeepStrictEqual(schema.allOf, refs) ||
        !parts.every(part => part.type === 'object' && part.properties) ||
        !parts.some(part => part.additionalProperties === false)) {
      throw new Error('Incompatible combined object ' + name);
    }
    // A closed component must admit the sibling keys. Their declarations
    // still enforce the complete constraints in the other allOf branches.
    const keys = parts.flatMap(part => Object.keys(part.properties));
    if (new Set(keys).size !== keys.length) throw new Error('Overlapping combined properties ' + name);
    for (const part of parts) if (part.additionalProperties === false) {
      for (const key of keys) if (!Object.hasOwn(part.properties, key)) part.properties[key] = {};
    }
    combined.add(name);
  }
  const formats = formatCompiler(formatPolicies);
  const used = new Set();
  const contracts = {};
  for (const op of catalog.operations.filter(o => o.hasBody)) {
    const request = payloadRequest(spec, spec.paths[op.path][op.method.toLowerCase()], exceptions[op.id]);
    const media = contracts[op.id] = {};
    for (const [type, body] of Object.entries(request.content)) {
      if (!body.schema || !['application/json', 'multipart/form-data'].includes(type)) throw new Error('Unsupported payload contract ' + op.id);
      const root = media[type] = compileBodySchema(spec, body.schema, { nodes: 0, structural: true, applyFormat: formats.apply, applyObject });
      // Match the existing root shape check for schemas declaring properties without a type.
      if (!root.type && root.properties) root.type = "object";
      if (type === 'multipart/form-data') {
        delete root.properties.file;
        if (root.required) root.required = root.required.filter(name => name !== 'file');
      }
      if (root.oneOf) checkRootUnion(spec, op, body.schema, root, policies, used);
    }
  }
  for (const [id, rule] of Object.entries(exceptions)) {
    if (!rule || !Object.hasOwn(contracts, id)) throw new Error('Unused payload exception ' + id);
  }
  for (const name of Object.keys(policies)) {
    if (!used.has(name)) throw new Error('Unused read-only discriminator policy ' + name);
  }
  formats.verify();
  for (const name of Object.keys(combinedObjects)) {
    if (!combined.has(name)) throw new Error('Unused combined object ' + name);
  }
  conditions.verify();
  return contracts;
}
