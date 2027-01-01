import { addPathChains } from './path-chains.mjs';
import { addInventoryPaths } from './inventory-paths.mjs';
import { numberedSlot } from './numbered-slots.mjs';
import { addReviewedPaths } from './reviewed-paths.mjs';
import { addMetricPaths } from './metric-paths.mjs';
import { pathCollection } from './path-collections.mjs';
import { resolveSchema } from './oas-schema.mjs';

const identityParameter = name => name.endsWith('_id') || ['device_mac', 'guest_mac', 'client_mac', 'site_name', 'id'].includes(name);
const displayFields = ['name', 'ssid', 'subject', 'email', 'hostname', 'mac', 'serial', 'case_number', 'status'];

function properties(spec, schema) {
  const root = resolveSchema(spec, schema ?? {});
  const variants = [root, ...(root.oneOf ?? []).map(v => resolveSchema(spec, v)), ...(root.anyOf ?? []).map(v => resolveSchema(spec, v))];
  return new Set(variants.flatMap(v => Object.keys(v.properties ?? {})));
}

function hasIdentity(spec, schema, name) {
  const root = resolveSchema(spec, schema ?? {});
  const variants = root.oneOf ?? root.anyOf;
  if (variants?.length) return variants.every(variant => hasIdentity(spec, { ...variant, properties: { ...root.properties, ...resolveSchema(spec, variant).properties } }, name));
  return Object.hasOwn(root.properties ?? {}, name);
}

function reference(spec, value) {
  const seen = new Set();
  while (value?.$ref) {
    if (!value.$ref.startsWith('#/') || seen.has(value.$ref)) throw new Error('Invalid lookup response reference');
    seen.add(value.$ref);
    value = value.$ref.slice(2).split('/').reduce((v, key) => v?.[key.replaceAll('~1', '/').replaceAll('~0', '~')], spec);
  }
  return value;
}

/** Build a separate, schema-checked registry for read-only object discovery. */
export function addResourceLookups(spec, catalog, overrides) {
  const definitions = new Map();
  const coverage = new Map();
  const operations = new Map(catalog.operations.map(op => [op.id, op]));
  const byPath = new Map(catalog.operations.filter(op => op.method === 'GET').map(op => [op.path, op]));
  for (const [parameter, fallback] of Object.entries(overrides.fallbacks)) {
    const source = operations.get(fallback.operationId);
    if (!source || source.method !== 'GET' || !source.id.startsWith('list') || !Array.isArray(fallback.parents) || fallback.parents.some(parent => !source.parameters.some(p => p.in === 'path' && p.name === parent))) throw new Error(`Invalid resource lookup fallback: ${parameter}`);
  }
  function collection(source, parameter) {
    if (!source || source.method !== 'GET' || !source.id.startsWith('list')) return { reason: 'No matching list operation' };
    const raw = spec.paths[source.path]?.get;
    const response = reference(spec, raw?.responses?.['200']);
    const schema = resolveSchema(spec, response?.content?.['application/json']?.schema ?? {});
    if (schema.type !== 'array') return { reason: 'Collection uses an object/envelope; needs a reviewed response adapter' };
    if (source.parameters.some(p => p.in === 'query' && p.required)) return { reason: 'Collection requires additional query context' };
    const queryNames = source.parameters.filter(p => p.in === 'query').map(p => p.name);
    if (queryNames.includes('limit') && !queryNames.includes('page')) return { reason: 'Collection limit/cursor semantics need a reviewed pagination adapter' };
    const props = properties(spec, schema.items);
    const identifier = parameter === 'site_name' ? 'name'
      : parameter.endsWith('_mac') ? 'mac'
        : props.has(parameter) ? parameter : 'id';
    if (!props.has(identifier) || !hasIdentity(spec, schema.items, identifier)) return { reason: `Collection schema does not establish identifier field ${identifier} in every variant` };
    const labels = displayFields.filter(field => field !== identifier && props.has(field));
    const key = `lookup_${source.id}_${parameter}`;
    return { definition: {
      lookupId: key, parameter, kind: 'collection', operationId: source.id, path: source.path,
      parents: source.parameters.filter(p => p.in === 'path').map(p => p.name),
      identifier, labels, ...(queryNames.includes('page') && queryNames.includes('limit') ? { pagination: 'page' } : {}),
    } };
  }
  function bind(op, name, definition) {
    definitions.set(definition.lookupId, definition);
    op.lookups ??= {};
    op.lookups[name] = definition.lookupId;
  }
  for (const op of catalog.operations) {
    const paths = op.parameters.filter(p => p.in === 'path');
    const names = new Set(paths.map(p => p.name));
    for (const parameter of paths) {
      const name = parameter.name;
      let entry = coverage.get(name);
      if (!entry) { entry = { parameter: name, total: 0, covered: 0, sources: new Set(), reasons: new Set() }; coverage.set(name, entry); }
      entry.total++;
      const slot = numberedSlot(spec, byPath, op, parameter);
      if (slot) {
        parameter.slot = slot;
        entry.covered++;
        entry.sources.add(slot.detail ? slot.detail.operationId + ' numbered properties' : 'OAS integer bounds');
        continue;
      }
      let definition;
      let reason;
      if (name === 'org_id' || name === 'msp_id') {
        definition = { lookupId: name === 'org_id' ? 'searchOrganizations' : 'searchMsps', parameter: name, kind: name === 'org_id' ? 'organizations' : 'msps', parents: [] };
      } else if (identityParameter(name) && !['integer', 'number', 'boolean'].includes(parameter.schema?.type)) {
        const direct = byPath.get(op.path.split(`{${name}}`)[0].replace(/\/$/, ''));
        const fallback = overrides.fallbacks[name];
        const source = direct?.id.startsWith('list') ? direct
          : name === 'site_id' ? operations.get('listOrgSites')
            : fallback && fallback.parents.every(parent => names.has(parent)) ? operations.get(fallback.operationId) : undefined;
        const candidate = collection(source, name);
        definition = candidate.definition;
        reason = candidate.reason;
        if (definition?.parents.some(parent => parent !== 'org_id' && !names.has(parent))) {
          reason = 'Collection parent is not available in this action'; definition = undefined;
        }
      } else reason = 'Direct value, secret, metric or context-specific parameter';
      definition ??= pathCollection(spec, byPath, op, parameter);
      if (definition) {
        bind(op, name, definition); entry.covered++; entry.sources.add(definition.operationId ?? definition.kind);
      } else entry.reasons.add(reason ?? 'No reviewed collection mapping');
    }
  }
  addBodyCollections(spec, catalog, definitions, overrides.filteredResources ?? {});
  function additional(op, name, definition) {
    bind(op, name, definition);
    const entry = coverage.get(name);
    entry.covered++;
    entry.sources.add(definition.operationId);
    if (entry.covered === entry.total) entry.reasons.clear();
  }
  addReviewedPaths(spec, catalog, definitions, additional, overrides.pathPolicies);
  addInventoryPaths(spec, catalog, definitions, additional, overrides.inventoryPaths);
  addMetricPaths(spec, catalog, definitions, additional);
  addPathChains(spec, catalog, definitions, additional, overrides.pathPolicies);
  catalog.resourceLookups = [...definitions.values()].sort((a, b) => a.lookupId.localeCompare(b.lookupId));
  return [...coverage.values()].sort((a, b) => b.total - a.total || a.parameter.localeCompare(b.parameter)).map(entry => ({ ...entry, sources: [...entry.sources].sort(), reasons: [...entry.reasons].sort() }));
}

export function coverageMarkdown(coverage, catalog) {
  const types = coverage.filter(entry => entry.covered > 0).length;
  const fields = coverage.reduce((sum, entry) => sum + entry.covered, 0);
  const actions = catalog.operations.filter(op => op.lookups || op.parameters.some(p => p.slot)).length;
  return `# Generated resource-selector coverage\n\nGenerated from the pinned OAS and [lookup overrides](../oas/resource-lookups.json). Do not hand-edit.\n\n${types} parameter types, ${fields} path-field occurrences and ${actions} actions have searchable selectors or numbered choices. Lookup availability is independent of action execution support. This measures generated coverage, not live Mist compatibility.\n\n| Parameter | Covered / occurrences | Lookup sources | Remaining reason |\n| --- | --- | --- | --- |\n` + coverage.map(entry => `| ${entry.parameter} | ${entry.covered} / ${entry.total} | ${entry.sources.join(', ') || '—'} | ${entry.reasons.join('; ') || '—'} |`).join('\n') + '\n';
}

// Use a variant's own type constraint. The constants discriminator in the
// pinned OAS maps gateway and switch to each other's schema.
function typedVariant(spec, item, type) {
  const variants = (item.oneOf ?? [item]).map(v => resolveSchema(spec, v)).filter(v => {
    const tag = resolveSchema(spec, v.properties?.type);
    return !v.writeOnly && !tag.writeOnly && (tag.const === type || (tag.enum?.length === 1 && tag.enum[0] === type));
  });
  if (variants.length === 1) return variants[0];
}

function modelContract(spec, sources, filter, item, parent) {
  const { source, capability } = filter.modelFilter;
  const read = sources.find(o => o.id === source);
  if (!read || read.parameters.length || read.api.response !== 'array' || read.api.pagination) return;
  const resolve = value => resolveSchema(spec, value);
  const schema = resolve(resolve(spec.paths[read.path].get.responses?.['200']).content?.['application/json']?.schema);
  const models = resolve(schema.items);
  if (schema.type !== 'array' || schema.writeOnly || models.writeOnly) return;
  const variant = typedVariant(spec, models, filter.type);
  if (variant?.type !== 'object' || item.type !== 'object') return;
  const readable = (row, key, type, format) => {
    const prop = resolve(row.properties?.[key]);
    return !prop.writeOnly && prop.type === type && (!format || prop.format === format);
  };
  if (!readable(variant, capability, 'boolean') || !readable(variant, 'model', 'string') ||
      !readable(item, 'model', 'string') || !readable(item, 'id', 'string', 'uuid') ||
      !readable(item, parent, 'string', 'uuid')) return;
  return { operationId: read.id, path: read.path, capability };
}

// Discover collections absent from path pickers, without changing path lookups.
function addBodyCollections(spec, catalog, definitions, filters) {
  // Some subtypes are referenced through an explicit field alias.
  const targets = new Set(Object.keys(filters));
  function visit(fields) {
    for (const field of fields) {
      if (field.children) visit(field.children);
      if (field.encoding === 'value' && field.name.endsWith('_ids')) targets.add(field.name.slice(0, -1));
    }
  }
  for (const op of catalog.operations) visit(op.bodyEditor?.fields ?? []);
  const pending = new Set(Object.keys(filters));
  const stats = new Set(Object.values(filters).map(f => f.statisticsSource).filter(Boolean));
  const sources = catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    !o.parameters.some(p => p.in !== 'path' && p.required));
  for (const parameter of targets) {
    const filter = filters[parameter];
    const collection = filter?.collection ?? parameter.slice(0, -3) + 's';
    for (const parent of ['org_id', 'site_id', 'msp_id']) {
      if ([...definitions.values()].some(d => !d.actionOnly && d.parameter === parameter && d.parents.length === 1 && d.parents[0] === parent)) continue;
      const base = '/api/v1/' + parent.slice(0, -3) + 's/{' + parent + '}/';
      const source = sources.find(o => o.path === base + collection && o.id.startsWith('list'))
        ?? sources.find(o => o.path === base + collection + '/search' && o.id.startsWith('search'));
      const statistics = sources.find(o => o.id === filter?.statisticsSource && o.path === base + 'stats/' + collection);
      // A regular collection without a verified ID cannot substitute for a reviewed subtype source.
      if (filter?.modelFilter && !statistics) continue;
      const op = statistics ?? source;
      if (!op) continue;
      const { response, pagination } = op.api;
      const raw = reference(spec, spec.paths[op.path].get.responses?.['200']);
      const schema = resolveSchema(spec, raw?.content?.['application/json']?.schema);
      const array = response === 'results' ? resolveSchema(spec, schema.properties?.results) : schema;
      if (array.type !== 'array' || !['results', 'array'].includes(response)) continue;
      const query = op.parameters.filter(p => p.in === 'query');
      if (pagination === 'page' && !['page', 'limit'].every(key => query.some(p => p.name === key))) continue;
      if (response === 'results') {
        if (schema.type !== 'object' || pagination !== 'next' || resolveSchema(spec, schema.properties?.next).type !== 'string') continue;
      } else if (pagination !== 'page' && (pagination || query.some(p => ['page', 'limit', 'cursor'].includes(p.name)))) continue;
      let item = resolveSchema(spec, array.items);
      if (filter) {
        const type = query.find(p => p.name === 'type')?.schema;
        if (type?.type !== 'string' || (type.enum && !type.enum.includes(filter.type))) continue;
        item = typedVariant(spec, item, filter.type);
        if (!item) continue;
      }
      if (item.oneOf || item.anyOf || item.allOf || resolveSchema(spec, item.properties?.id).type !== 'string') continue;
      let modelFilter;
      if (filter?.modelFilter) {
        if (response !== 'array' || pagination !== 'page' || array.writeOnly ||
            !query.find(p => p.name === 'type')?.schema.enum?.includes(filter.type) ||
            !['page', 'limit'].every(key => query.find(p => p.name === key)?.schema.type === 'integer') ||
            !op.parameters.some(p => p.in === 'path' && p.required && p.name === parent)) continue;
        modelFilter = modelContract(spec, sources, filter, item, parent);
        if (!modelFilter) continue;
      }
      const labels = modelFilter ? ['name', 'model', 'mac', 'serial'].filter(key => {
        const prop = resolveSchema(spec, item.properties[key]);
        return prop.type === 'string' && !prop.writeOnly;
      }) : ['name', 'hostname', 'mac', 'type', 'severity', 'status', 'serial'].filter(k => Object.hasOwn(item.properties, k));
      const key = 'lookup_' + op.id + '_' + parameter;
      definitions.set(key, { lookupId: key, parameter, kind: 'collection', bodyOnly: true, operationId: op.id,
        path: op.path, parents: [parent], identifier: 'id', labels, response, pagination,
        ...(modelFilter && { modelFilter }), ...(filter && { filterType: filter.type }), ...(statistics && { statistics: true }) });
      pending.delete(parameter);
      stats.delete(op.id);
    }
  }
  if (pending.size || stats.size) throw new Error('Unverified filtered lookup: ' + [...pending, ...stats].join(', '));
}
