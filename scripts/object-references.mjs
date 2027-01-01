import { acceptsCsv, discoverReferences } from './reference-discovery.mjs';

export function addObjectReferences(catalog, overrides, gaps = []) {
  const discovery = discoverReferences(catalog, overrides);
  gaps.push(...discovery.gaps);
  return attachReferences(catalog, discovery.matches);
}

// Validate the final inferred and exceptional mappings through the same checks.
export function attachReferences(catalog, matches) {
  const coverage = [];
  for (const { id, location, path, mapping, origin } of matches) {
    const operation = catalog.operations.find(op => op.id === id);
    if (!operation || (location === 'body' && !operation.bodyEditor)) throw new Error(`Missing reference action: ${id}`);
    const parts = path.split('.');
    const name = parts.pop();
    let fields = location === 'body' ? operation.bodyEditor.fields : operation.parameters.filter(parameter => parameter.in === 'query');
    for (const parent of parts) {
      fields = fields.find(field => field.name === parent)?.children;
      if (!fields) throw new Error(`Missing reference parent: ${id}.${path}`);
    }
    const field = fields.find(field => field.name === name);
    const dictionary = mapping.wire === 'dictionary';
    if (dictionary && (location !== 'body' || !parts.length || field?.encoding !== 'json' ||
        !mapping.resolved?.dictionary || !field.schema?.additionalProperties?.type))
      throw new Error('Invalid dictionary reference: ' + path);
    if (!field?.schema || (field.required && (parts.length || (location === 'query' &&
        (mapping.resolved?.kind !== 'observed' || !mapping.resolved.statistics || mapping.wire !== 'scalar')))) || (location === 'body' && !dictionary && field.encoding !== 'value')) throw new Error(`Object reference needs a compatible ${location} field: ${id}.${path}`);
    if (coverage.some(row => row.operation === id && row.location === location && row.field === path)) throw new Error(`Duplicate object reference: ${id}.${path}`);
    const types = Array.isArray(field.schema.type) ? field.schema.type : [field.schema.type];
    if (location === 'body' && !['scalar', 'array', 'integer', 'dictionary'].includes(mapping.wire)) throw new Error(`Object reference body serialization needs review: ${id}.${name}`);
    if (mapping.singleSelection && (location !== 'body' || mapping.wire !== 'array' || !field.required || parts.length)) {
      throw new Error('Single selection requires a required root ID array: ' + id + '.' + name);
    }
    const multiple = ['array', 'csv'].includes(mapping.wire) && !mapping.singleSelection;
    if (mapping.wire === 'integer' && !mapping.resolved?.observed?.numeric) throw new Error('Unverified numeric observation: ' + id);
    const type = dictionary ? 'object' : mapping.wire === 'integer' ? 'integer' : mapping.wire === 'array' ? 'array' : 'string';
    if (!types.includes(type) || types.some(value => ![type, 'null'].includes(value)) || field.schema.enum || field.schema.oneOf || field.schema.anyOf || field.schema.allOf || (type === 'array' && (field.schema.items?.type !== 'string' || field.schema.items.readOnly || field.schema.items.enum))) throw new Error(`Object reference needs a string or string-array ${location} field: ${id}.${name}`);
    if (location === 'query' && (!['scalar', 'array', 'csv', 'integer'].includes(mapping.wire) || types.includes('null') || ((mapping.wire === 'csv') !== acceptsCsv(field.description)))) throw new Error(`Object reference query serialization needs review: ${id}.${name}`);
    const definition = mapping.resolved ?? catalog.resourceLookups.find(lookup => lookup.operationId === mapping.operationId && lookup.parameter === mapping.parameter);
    if (mapping.context === 'existing' && ['pathId', 'currentScalar'].includes(definition?.kind)) {
      const read = catalog.operations.find(op => op.id === definition.operationId);
      if (location !== 'body' || (definition.assignment ? definition.assignment.fieldPath !== path : parts.length) ||
        multiple || operation.method !== 'PUT' || definition.parameter !== name ||
        (definition.kind === 'pathId' ? !field.required || !operation.parameters.some(p => p.in === 'path' && p.required && p.name === name)
          : read?.method !== 'GET' || read.api?.confirm !== false || read.path !== operation.path || definition.path !== read.path)) {
        throw new Error('Invalid scalar source for ' + id + '.' + name);
      }
    } else if (mapping.context === 'existing') {
      const read = catalog.operations.find(op => op.id === definition?.operationId);
      if (definition?.kind !== 'existing' || read?.method !== 'GET' || read.api?.confirm !== false ||
        read.path !== operation.path || definition.path !== read.path || location !== 'body' ||
        definition.existing.field !== name || definition.existing.multiple !== multiple) {
        throw new Error(`Invalid existing-value reference: ${id}.${path}`);
      }
    } else {
      const sourceParent = mapping.context === 'pathSite' ? 'site_id' : mapping.context === 'pathMsp' ? 'msp_id' : 'org_id';
      if (!definition || (!mapping.resolved && (definition.kind !== 'collection' || !['id', mapping.parameter].includes(definition.identifier))) || definition.parents.length !== 1 || definition.parents[0] !== sourceParent) throw new Error(`Object reference needs a reviewed scoped collection: ${id}.${name}`);
      const parent = mapping.context === 'pathMsp' ? 'msp_id' : mapping.context === 'pathOrganization' ? 'org_id' : ['siteOrganization', 'pathSite'].includes(mapping.context) ? 'site_id' : undefined;
      if (!parent || !operation.parameters.some(parameter => parameter.in === 'path' && parameter.name === parent)) throw new Error(`Object reference parent context is unavailable: ${id}.${name}`);
    }
    if (mapping.context === 'siteOrganization') {
      const siteRead = catalog.operations.find(op => op.id === 'getSiteInfo');
      if (siteRead?.method !== 'GET' || siteRead.path !== '/api/v1/sites/{site_id}' || siteRead.api?.response !== 'object') throw new Error('Site organization discovery needs the reviewed getSiteInfo contract');
    }
    if (mapping.resolved) {
      if (catalog.resourceLookups.some(d => d.lookupId === definition.lookupId)) throw new Error('Duplicate parent lookup ' + definition.lookupId);
      catalog.resourceLookups.push(definition);
    }
    if (location === 'query' && field.required) field.parameter = 'query_' + name;
    const inputName = location === 'query' && field.required ? field.parameter + '_selection' : `${name}_selection`;
    if (fields.some(field => field.name === inputName)) throw new Error(`Object reference input name collides: ${id}.${name}`);
    field.reference = {
      ...(dictionary && { valueLabel: mapping.valueLabel }),
      ...(definition.observed?.variant && { variant: definition.observed.variant }),
      ...(definition.branch && { branch: { field: definition.branch.field, values: Object.keys(definition.branch.cases) } }),
      ...(mapping.condition && { condition: mapping.condition }),
      ...(definition.plan?.bridge && { lookupOnly: true }),
      lookup: definition.lookupId, ...(parts.length && { method: `nested_${definition.lookupId}` }), context: mapping.context, inputName, displayName: mapping.displayName,
      itemName: mapping.itemName ?? mapping.displayName, multiple, nullable: types.includes('null'),
      wire: mapping.wire,
    };
    if (parts.length) {
      const methods = operation.bodyEditor.nestedLookups ??= {};
      const method = field.reference.method;
      if (methods[method] && methods[method].context !== mapping.context) throw new Error(`Ambiguous nested reference context: ${id}.${path}`);
      methods[method] = { lookup: definition.lookupId, context: mapping.context };
    }
    const sourceType = definition.eligibility ? 'Destination candidate' : definition.kind === 'pathId' || definition.plan?.mode === 'selected' ? 'Selected path'
      : definition.kind === 'currentScalar' || definition.existing || definition.existingOnly ? 'Existing value'
      : definition.observed || definition.statistics ? 'Observed value'
      : definition.plan?.mode === 'owner' && !definition.plan.target ? 'Verified owner' : 'Scoped collection';
    coverage.push({ sourceType, ...(dictionary && { resolution: mapping.itemName + ' IDs → ' + mapping.valueLabel }), ...(definition.modelFilter && {
      resolution: 'Action organization, ' + definition.filterType + ' models with ' + definition.modelFilter.capability +
        ' from ' + definition.modelFilter.operationId + (mapping.singleSelection ? ' (single selection)' : '') }), ...(definition.eligibility && { resolution: definition.hint }), ...(definition.kind === 'pathId' && { resolution: 'Reuse path ' + name + ' locally' }),
      ...(definition.kind === 'currentScalar' && { resolution: definition.assignment?.steps.some(step => step.array)
        ? 'Distinct assignments across saved rows of this object' : 'Current ' + name + ' on the selected object only' }), operation: id, location, origin, field: path, lookup: definition.lookupId, source: definition.operationId, ...(mapping.condition && { condition: { field: mapping.condition.field, equals: mapping.condition.equals } }), ...(definition.interfaces && { resolution: definition.hint }), ...(definition.observed && { resolution: 'Observed ' + definition.identifier + ' in up to ' + definition.observed.limit + ' records (partial)' }), ...(definition.dependent && { resolution: 'Selected ' + definition.dependent.parent + (parts.length ? ' in this row' : '') + ' → ' + definition.collection }), ...(definition.plan && { resolution: definition.plan.hint }), ...(definition.existingOnly && { resolution: 'Existing mappings in ' + definition.collection + ' only' }), context: mapping.context, multiple, nullable: types.includes('null'), wire: field.reference.wire });
  }
  return coverage.sort((a, b) => a.location.localeCompare(b.location) || a.operation.localeCompare(b.operation) || a.field.localeCompare(b.field));
}

export function objectReferenceMarkdown(coverage, gaps) {
  const context = { existing: 'Existing assignments in matching scope', pathMsp: 'Action MSP', pathOrganization: 'Action organization / credential default', siteOrganization: 'Organization resolved from selected site', pathSite: 'Action site' };
  return '# Generated body/query object-reference coverage\n\nGenerated from the pinned OAS, [resource aliases and exceptions](../oas/object-references.json) and schema-checked resource lookup registry. Do not hand-edit.\n\n' +
    `${coverage.filter(entry => entry.location === 'body').length} body-field occurrences (including ${coverage.filter(entry => entry.field.includes('.')).length} nested) and ${coverage.filter(entry => entry.location === 'query').length} query-field occurrences have searchable references. Entries support From List, By ID and expressions. JSON bodies retain their original values. Other foreign keys remain unmapped; this is generated coverage, not live Mist verification.\n\n` +
    `${coverage.filter(row => row.origin === 'inferred').length} selectors inferred. ${coverage.filter(row => row.origin === 'alias').length} use resource aliases and ${coverage.filter(row => row.origin === 'exception').length} use explicit exceptions. The [gap report](object-reference-gaps.md) lists ${gaps.length} unbound ID-like fields, including non-resource IDs.\n\n` +
    '## What the selectors offer\n\n| Source type | Fields | Choices |\n| --- | ---: | --- |\n' +
    Object.entries({
      'Destination candidate': 'Managed membership or verified grants. Mist checks the license and quantity.',
      'Scoped collection': 'Objects in the resolved scope. Eligibility for the action may require further checks.',
      'Selected path': 'Only the ID already entered on this action.',
      'Verified owner': 'Only the owner returned for the selected object.',
      'Existing value': 'Only saved assignments. Use By ID for a different value.',
      'Observed value': 'Partial results from assignments, searches or statistics. Missing IDs can still be valid.',
    }).map(([type, help]) => `| ${type} | ${coverage.filter(row => row.sourceType === type).length} | ${help} |`).join('\n') +
    '\n\n## Selectors by field\n\n| Location | Operation | Field | Source type | Lookup source | Parent context | Wire value | Nullable | Origin |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n' +
    coverage.map(entry => `| ${entry.location} | ${entry.operation} | ${entry.field} | ${entry.sourceType} | ${entry.source} | ${entry.resolution ?? context[entry.context]}${entry.condition ? ' when ' + entry.condition.field + ' = ' + [entry.condition.equals].flat().join(', ') + ' (manual otherwise)' : ''} | ${entry.wire} | ${entry.nullable ? 'Yes' : 'No'} | ${entry.origin} |`).join('\n') + '\n\n' +
    'Searchable controls have separate form names so original raw-ID inputs survive n8n save/load. Choose one input per property; simultaneous raw and searchable values fail. Omitting both omits an optional property. Required fields default to raw IDs. Enable the list switch to search. An explicitly empty body array sends `[]`; a CSV query selection requires at least one ID. Nullable body references accept a null expression or JSON null. Changing the parent refreshes choices, but native n8n may retain selected IDs: review them after scope changes. Preview construction performs no lookups or membership validation.\n';
}

export function referenceGapMarkdown(gaps) {
  const groups = {
    existing: 'OAS assignment discovery to investigate',
    override: 'Sources needing a reviewed override',
    editor: 'Additional editor controls needed',
    review: 'Unclassified fields needing review',
    manual: 'Intentionally manual identifiers',
    restricted: 'OAS restrictions',
    external: 'External service and identity provider identifiers',
    value: 'Configuration, protocol and transient values',
  };
  const actionable = gaps.filter(row => ['existing', 'override', 'editor', 'review'].includes(row.disposition)).length;
  const lines = ['# Object-reference gaps', '',
    'Generated alongside [selector coverage](object-reference-coverage.md). Do not hand-edit.', '',
    `The [full report](../generated/object-reference-gaps.json) lists ${gaps.length} unbound ID-like field occurrences in generated body controls and query parameters. JSON-only interiors are outside this scan. Categories guide review and never enable lookups.`, '',
    `**${actionable} fields have follow-up work.** The other ${gaps.length - actionable} are intentionally manual, restricted, external or ordinary configuration values. The JSON report retains the original category and blocker alongside the review disposition.`, '',
    '| Group | Root body | Nested body | Query | Total |', '| --- | ---: | ---: | ---: | ---: |'];
  const sections = [];
  for (const [key, title] of Object.entries(groups)) {
    const rows = gaps.filter(row => row.disposition === key);
    if (!rows.length) continue;
    const nested = rows.filter(row => row.location === 'body' && row.field.includes('.')).length;
    const query = rows.filter(row => row.location === 'query').length;
    lines.push(`| ${title} | ${rows.length - nested - query} | ${nested} | ${query} | ${rows.length} |`);
    sections.push('', '## ' + title, '', '| Field | Count | Example | Reason or next check |', '| --- | ---: | --- | --- |');
    const families = new Map();
    const detailed = ['existing', 'override', 'editor', 'review', 'manual'].includes(key);
    for (const row of rows) {
      const field = row.field.split('.').at(-1);
      const id = detailed ? row.operation + ':' + row.field : field + ':' + row.reason;
      if (!families.has(id)) families.set(id, { field, row, count: 0 });
      families.get(id).count++;
    }
    for (const { field, row, count } of [...families.values()].sort((a, b) => b.count - a.count || a.field.localeCompare(b.field, 'en'))) {
      sections.push(`| \`${field}\` | ${count} | ${row.operation} (${row.location}, \`${row.field}\`) | ${row.reason} |`);
    }
  }
  return [...lines, ...sections, ''].join('\n');
}
