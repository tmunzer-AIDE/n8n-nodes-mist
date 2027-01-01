import { resolveSchema } from './oas-schema.mjs';

// Run after body discovery. Only reuse verified creation-assignment projections,
// never a current PUT value, a guessed field name or a report disposition.
export function addAssignmentPaths(spec, catalog, coverage) {
  const reads = new Map(catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    !o.parameters.some(p => p.required && p.in !== 'path')).map(o => [o.path,o]));
  const resolve = value => resolveSchema(spec, value);
  const schema = path => resolve(spec.paths[path]?.get?.responses?.['200']).content?.['application/json']?.schema;
  const paths = op => op.parameters.filter(p => p.in === 'path');
  const uuid = p => p.required && p.schema.type === 'string' && p.schema.format === 'uuid' && !p.schema.enum;
  const definitions = new Map();
  for (const action of catalog.operations) {
    const params = paths(action);
    if (params.length !== 2 || !params.every(uuid)) continue;
    const target = params.find(p => action.path.endsWith('/{' + p.name + '}'));
    if (!target || !target.name.endsWith('_id') || action.lookups?.[target.name]) continue;
    const name = target.name;
    const owner = params.find(p => p !== target).name;
    const base = action.path.slice(0, action.path.lastIndexOf('/'));
    const namespace = base.slice(0, base.lastIndexOf('/'));
    if (base !== namespace + '/' + name.slice(0,-3) + 's' || !namespace.endsWith('/{' + owner + '}')) continue;
    const list = reads.get(base);
    const detail = reads.get(action.path);
    if (list?.api.response !== 'array' || detail?.api.response !== 'object' || detail.api.pagination ||
        paths(detail).length !== 2 || paths(list).length !== 1 || paths(list)[0].name !== owner ||
        !paths(detail).every(uuid) || !paths(list).every(uuid)) continue;
    const array = resolve(schema(base));
    const item = resolve(array.items);
    if (array.type !== 'array' || array.writeOnly || !array.items?.$ref || array.items.$ref !== schema(action.path)?.$ref ||
        Object.keys(array.items).length !== 1 || Object.keys(schema(action.path)).length !== 1 ||
        item.type !== 'object' || item.writeOnly || item.oneOf || item.anyOf || item.allOf ||
        item.properties?.id || item.properties?.[name]) continue;

    const sources = catalog.resourceLookups.filter(d => {
      if (d.kind !== 'observed' || !d.observed?.assignment || d.observed.inputs.length || d.observed.filters.length || d.identifier !== name || d.parameter !== name ||
          d.parents.length !== 1 || d.parents[0] !== owner || d.path.slice(0,d.path.lastIndexOf('/')) !== namespace) return false;
      const read = reads.get(d.path);
      return read?.id === d.operationId && read.api.response === 'array' && read.api.pagination === 'page' &&
        read.scope === action.scope && paths(read).length === 1 && paths(read).every(uuid);
    }).sort((a,b) => (a.observed.steps?.length ?? 0) - (b.observed.steps?.length ?? 0) || a.lookupId.localeCompare(b.lookupId));
    if (!sources.length) continue;
    const key = 'assignments_' + owner + '_' + name;
    const definition = { lookupId: key, kind: 'assignmentPath', actionOnly: true, parameter: name, parents: [owner],
      operationId: sources.map(s => s.operationId).join(' / '), pagination: 'page', assignmentSources: sources.map(s => s.lookupId) };
    if (definitions.has(key) && JSON.stringify(definitions.get(key)) !== JSON.stringify(definition))
      throw new Error('Ambiguous assignment path ' + key);
    definitions.set(key, definition);
    action.lookups ??= {};
    action.lookups[name] = key;
    const entry = coverage.find(row => row.parameter === name);
    entry.covered++;
    entry.sources = [...new Set([...entry.sources, ...sources.map(s => s.operationId)])].sort();
    if (entry.covered === entry.total) entry.reasons = [];
  }
  catalog.resourceLookups.push(...definitions.values());
}
