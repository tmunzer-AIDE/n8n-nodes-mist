import { resolveSchema } from './oas-schema.mjs';

const pathParam = (op, name) => op.parameters.find(p => p.in === 'path' && p.name === name && p.required && p.schema.type === 'string');
const safe = op => op?.method === 'GET' && op.api?.confirm === false && !op.parameters.some(p => p.required && p.in !== 'path');
const simple = schema => !schema.writeOnly && !schema.oneOf && !schema.anyOf && !schema.allOf;
const string = schema => simple(schema) && schema.type === 'string';

// Parse the documented discriminator once per path family. A narrowed operation
// may inherit only the cases permitted by its own enum and identifier type.
function scopeRules(ops, prefix) {
  const rules = new Map();
  for (const op of ops.filter(o => o.path.startsWith(prefix + '/'))) {
    const field = pathParam(op, 'scope_id');
    if (!field?.description) continue;
    const cases = pathParam(op, 'scope')?.schema.enum;
    if (!cases) return;
    const found = new Set();
    for (const line of field.description.split('\n')) {
      const match = /^\* (\w+) if (.+)$/.exec(line);
      if (!match) return;
      for (const branch of match[2].split(/, | or /)) {
        const scope = /^\x60scope\x60==\x60(\w+)\x60$/.exec(branch)?.[1];
        if (!scope || !cases.includes(scope) || found.has(scope) ||
            (rules.has(scope) && rules.get(scope) !== match[1])) return;
        rules.set(scope, match[1]);
        found.add(scope);
      }
    }
    if (found.size !== cases.length) return;
  }
  return rules;
}

export function addMetricPaths(spec, catalog, definitions, bind) {
  const ops = catalog.operations;
  const reads = new Map(ops.filter(safe).map(o => [o.path, o]));
  const resolve = value => resolveSchema(spec, value);
  const schema = op => resolve(resolve(spec.paths[op.path]?.get?.responses?.['200']).content?.['application/json']?.schema);
  const strings = value => {
    const array = resolve(value);
    return simple(array) && array.type === 'array' && string(resolve(array.items));
  };
  const declared = (op, source) => pathParam(op,'metric')?.description?.match(/(?:Values from \x60|#operations\/)(\w+)/)?.[1] === source.id;
  const families = new Map();
  function family(prefix) {
    const rules = scopeRules(ops, prefix);
    if (!rules?.size) return;
    const root = prefix.split('/sle/')[0];
    const devices = reads.get(root + '/devices');
    const device = devices && resolve(schema(devices).items);
    const type = devices?.parameters.find(p => p.name === 'type' && p.in === 'query')?.schema;
    const clients = [...definitions.values()].filter(d => d.kind === 'pathCollection' &&
      d.parameter === 'client_mac' && d.projection.format === 'mac' && d.pagination === 'next' &&
      [root + '/clients/search', root + '/wired_clients/search'].includes(d.path) && reads.has(d.path));
    const branches = new Map();
    for (const [scope, field] of rules) {
      if (field === 'site_id' && scope === 'site') branches.set(scope, { kind:'parent' });
      if (field === 'mac' && scope === 'client' && clients.length === 2)
        branches.set(scope, { kind:'clients', sources:clients.map(d => d.lookupId) });
      if (field !== 'device_id' || !device || devices.api.pagination !== 'page' ||
          devices.api.response !== 'array' || schema(devices).writeOnly || device.writeOnly ||
          device.discriminator?.propertyName !== 'type' || type?.type !== 'string' ||
          !(type.enum ?? type.description?.split('.')[0].split(', '))?.includes(scope)) continue;
      const variants = device.oneOf?.map(resolve).filter(v => {
        const tag = resolve(v.properties?.type);
        return simple(v) && string(tag) && tag.enum?.length === 1 && tag.enum[0] === scope;
      });
      if (variants?.length !== 1 || !['id','site_id'].every(key => {
        const prop = resolve(variants[0].properties?.[key]);
        return string(prop) && prop.format === 'uuid';
      })) continue;
      branches.set(scope, { kind:'devices', path:devices.path, source:devices.id });
    }
    return branches;
  }
  for (const op of ops) {
    const metric = pathParam(op, 'metric');
    const scope = pathParam(op, 'scope');
    const target = pathParam(op, 'scope_id');
    function add(parameter, parents, source, plan, suffix) {
      if (op.lookups?.[parameter]) return;
      const key = 'metrics_' + plan.kind + '_' + parameter + '_' + suffix;
      const definition = { lookupId: key, kind:'metricPath', actionOnly:true, parameter, parents,
        operationId:source?.id ?? 'Selected scope', path:source?.path, metricPlan:plan };
      if (definitions.has(key) && JSON.stringify(definitions.get(key)) !== JSON.stringify(definition))
        throw new Error('Conflicting metric lookup ' + key);
      bind(op, parameter, definition);
    }
    if (scope && target && op.path.includes('/sle/{scope}/{scope_id}/')) {
      const prefix = op.path.split('/{scope_id}/')[0] + '/{scope_id}';
      if (pathParam(op,'site_id')?.schema.format !== 'uuid' || !scope.schema.enum?.length) continue;
      if (!families.has(prefix)) families.set(prefix, family(prefix));
      const allowed = scope.schema.enum;
      const rules = families.get(prefix);
      if (!allowed.every(value => rules?.has(value) && (!target.schema.format ||
          (target.schema.format === 'uuid' && rules.get(value).kind !== 'clients')))) continue;
      const suffix = allowed.join('_');
      const branches = Object.fromEntries(allowed.map(k => [k,rules.get(k)]));
      add('scope_id', ['site_id','scope'], undefined, { kind:'scope', branches }, suffix);
      const metrics = reads.get(prefix + '/metrics');
      const accepts = source => source && !source.api.pagination && allowed.every(v =>
        pathParam(source,'scope')?.schema.enum?.includes(v)) && pathParam(source,'scope_id') && pathParam(source,'site_id');
      if (!metric || !accepts(metrics) || !declared(op,metrics) || metrics.api.response !== 'object') continue;
      const root = schema(metrics);
      if (!simple(root) || root.type !== 'object' || !['supported','enabled'].every(k =>
        root.required?.includes(k) && strings(root.properties?.[k]))) continue;
      add('metric', ['site_id','scope','scope_id'], metrics, {kind:'supported', allowed}, suffix);
      const classifiers = reads.get(prefix + '/metric/{metric}/classifiers');
      if (pathParam(op,'classifier') && op.path.startsWith(prefix + '/metric/{metric}/classifier/{classifier}/') &&
          accepts(classifiers) && declared(classifiers, metrics) && classifiers.api.response === 'array' &&
          strings(schema(classifiers))) add('classifier', ['site_id','scope','scope_id','metric'], classifiers, {kind:'strings', allowed}, suffix);
    } else if (metric && op.path.endsWith('/{metric}')) {
      const source = [...reads.values()].find(o => declared(op,o));
      if (!source || source.parameters.length || source.api.response !== 'object' || source.api.pagination) continue;
      const dictionary = schema(source);
      const entry = resolve(dictionary.additionalProperties);
      const scopes = resolve(entry.properties?.scopes);
      const values = resolve(scopes.items).enum;
      if (!simple(dictionary) || dictionary.type !== 'object' || !/key is the metric name/i.test(dictionary.description) ||
          !simple(entry) || entry.type !== 'object' || !strings(scopes) || !values?.length) continue;
      const parts = op.path.split('/');
      const reviewed = definitions.get(op.lookups?.[parts.at(-2).slice(1,-1)])?.reviewed?.metricEntity;
      const entity = reviewed ?? (parts.at(-2).endsWith('_mac}') ? parts.at(-3) : parts[3].replace(/s$/, ''));
      if (!values.includes(entity)) continue;
      // Do not assume a generic device scope when the operation explicitly names a subtype.
      const described = op.description?.match(/^Get (\w+) Insight Metrics/i)?.[1].toLowerCase();
      if (described && described !== entity) continue;
      const parents = op.parameters.filter(p => p.in === 'path' && p.name !== 'metric').map(p => p.name);
      add('metric', parents, source, { kind:'dictionary', entity, ...(reviewed && { reviewed:true }) }, entity);
    }
  }
}
