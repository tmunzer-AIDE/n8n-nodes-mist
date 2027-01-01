import { resolveSchema, shape } from './oas-schema.mjs';

// Compare literal segments only. Scope, path placeholders and segment order must agree.
function spellingPair(left, right) {
  const a = left.split('/'), b = right.split('/');
  const changes = a.filter((v, i) => v !== b[i]);
  return a.length === b.length && changes.length === 1 &&
    a.every((v, i) => v === b[i] || (/^[a-z][a-z0-9_]*$/.test(v) && (v + 's' === b[i] || b[i] + 's' === v)));
}

function compatible(spec, count, search) {
  const safe = op => op.api.response === 'results' && !op.api.confirm && !op.api.previewOnly && !op.hasBody && !op.deprecated;
  if (!safe(count) || !safe(search) || count.scope !== search.scope || count.resource !== search.resource) return false;
  const query = count.parameters.filter(p => p.in === 'query');
  const distinct = query.find(p => p.name === 'distinct');
  if (distinct?.schema.type !== 'string' || !distinct.schema.enum?.length || !query.some(p => p.name === 'limit')) return false;
  const matches = (a,b) => a.in === b.in && a.name === b.name && a.required === b.required &&
    a.schema.type === b.schema.type && a.schema.format === b.schema.format;
  if (!count.parameters.every(p => (p === distinct || search.parameters.some(q => matches(p,q)))) ||
      !search.parameters.every(p => (!p.required && p.in === 'query') || count.parameters.some(q => matches(p,q)))) return false;
  const envelope = op => {
    const response = resolveSchema(spec, spec.paths[op.path].get.responses?.[200]);
    return shape(spec, response.content?.['application/json']?.schema);
  };
  const summary = envelope(count);
  const grouping = resolveSchema(spec, summary.properties.distinct);
  if (grouping.type !== 'string' || grouping.writeOnly || !summary.required.includes('distinct')) return false;
  return [summary, envelope(search)].every(schema => {
    const results = resolveSchema(spec, schema.properties.results);
    const item = shape(spec, results.items);
    return !schema.writeOnly && results.type === 'array' && !results.writeOnly && !item.writeOnly &&
      Object.keys(item.properties ?? {}).length > 0;
  });
}

export function compileCountPaths(spec, operations, policies = []) {
  const gets = operations.filter(o => o.method === 'GET');
  const searches = gets.filter(o => o.path.endsWith('/search'));
  const pending = new Map();
  for (const rule of policies) {
    if (Object.keys(rule).some(k => !['count','search','reason','scopes'].includes(k)) ||
        !rule.reason?.trim() || !Array.isArray(rule.scopes) || !rule.scopes.length || !spellingPair(rule.count, rule.search) ||
        ![rule.count,rule.search].every(s => /^[a-z][a-z0-9_]*(\/[a-z][a-z0-9_]*)*$/.test(s))) {
      throw Error('Invalid count/search path policy');
    }
    for (const scope of rule.scopes) {
      const key = scope + '/' + rule.count;
      if (pending.has(key)) throw Error('Duplicate count/search path policy: ' + key);
      pending.set(key, rule.search);
    }
  }
  const report = [];
  for (const count of gets.filter(o => o.path.endsWith('/count'))) {
    const base = count.path.slice(0, -6);
    const exact = searches.find(o => o.path === base + '/search');
    const candidates = exact ? [exact] : searches.filter(o => spellingPair(base, o.path.slice(0, -7)));
    const entry = { operation:count.id, path:count.path, searches:candidates.map(o=>o.id),
      status:exact ? 'exact' : candidates.length ? 'review' : 'unpaired' };
    report.push(entry);
    const match = base.match(/^\/api\/v1\/([a-z0-9_]+)\/\{([a-z0-9_]+)\}\/(.+)$/);
    if (!match) continue;
    const [, scope, owner, suffix] = match;
    const key = scope + '/' + suffix;
    if (!pending.has(key)) continue;
    const search = candidates[0];
    const requestPath = search?.path.replace(/\/search$/, '/count');
    if (exact || candidates.length !== 1 || scope !== count.scope ||
        !count.parameters.some(p => p.in === 'path' && p.required && p.name === owner && p.schema.format === 'uuid') ||
        search.path !== '/api/v1/' + scope + '/{' + owner + '}/' + pending.get(key) + '/search' ||
        spec.paths[requestPath] || operations.some(o=>o.requestPath === requestPath) || !compatible(spec,count,search)) {
      throw Error('Incompatible count/search path policy: ' + key);
    }
    pending.delete(key);
    count.requestPath = requestPath;
    entry.requestPath = requestPath;
    entry.status = 'corrected';
  }
  if (pending.size) throw Error('Unused count/search path policy: ' + [...pending.keys()].join(', '));
  return report;
}
