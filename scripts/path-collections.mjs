import { resolveSchema } from './oas-schema.mjs';

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const readable = s => !s.writeOnly && !s.oneOf && !s.anyOf && !s.allOf && !s.not;
const uuidField = s => readable(s) && s.type === 'string' && (s.format === 'uuid' ||
  (!s.format && s.readOnly === true && s.examples?.length && s.examples.every(value => uuid.test(value))));

// Only a collection on the exact resource path, its search, or an enclosing
// detail with an explicitly named child array can supply a path identifier.
export function pathCollection(spec, reads, action, param) {
  const name = param.name;
  const mac = name.endsWith('_mac') && param.schema.pattern === '^[0-9a-fA-F]{12}$';
  if (!param.required || param.schema.type !== 'string' ||
      !(mac || (param.schema.format === 'uuid' && (name === 'id' || name.endsWith('_id'))))) return;
  const base = action.path.split('/{' + name + '}')[0];
  if (base === action.path || base.includes('/stats/')) return;
  const noun = base.split('/').at(-1);
  const scope = base.slice(0, -noun.length - 1);
  const resolve = value => resolveSchema(spec, value);
  const matches = [];
  for (const path of [base, base + '/search', scope]) {
    const source = reads.get(path);
    const detail = path === scope;
    if (!source || source.path !== path || source.method !== 'GET' || source.api?.confirm !== false ||
        source.parameters.some(p => p.required && p.in !== 'path')) continue;
    const parents = source.parameters.filter(p => p.in === 'path').map(p => p.name);
    if (!parents.length || !['org_id','site_id','msp_id'].includes(parents[0]) || parents.some(key => !action.parameters.some(p => p.in === 'path' && p.name === key && p.required))) continue;
    const { response, pagination, singlePage } = source.api;
    const query = source.parameters.filter(p => p.in === 'query');
    const has = (key, type) => query.some(p => p.name === key && p.schema.type === type);
    if (pagination && !['page','next'].includes(pagination)) continue;
    if (pagination && !has('limit','integer')) continue;
    if (pagination === 'page' && !has('page','integer')) continue;
    if (!pagination && query.some(p => ['page','limit','cursor','search_after'].includes(p.name)) && !singlePage) continue;
    const raw = spec.paths[path]?.get;
    const root = resolve(resolve(raw?.responses?.['200']).content?.['application/json']?.schema);
    if (!readable(root)) continue;
    const next = resolve(root.properties?.next);
    if (pagination === 'next' && (response !== 'results' || !readable(next) || next.type !== 'string')) continue;
    let row, owner, steps = [], nested = false;
    if (detail) {
      // A child collection can live inside an array on the selected object.
      const parent = parents.at(-1);
      if (response !== 'object' || pagination || !scope.endsWith('/{' + parent + '}') ||
          !uuidField(resolve(root.properties?.id)) || name === 'id' || !name.endsWith('_id') ||
          noun !== name.slice(0,-3) + 's') continue;
      function walk(obj, route) {
        if (route.length > 3 || !readable(obj) || obj.type !== 'object') return;
        for (const [key, prop] of Object.entries(obj.properties ?? {})) {
          const array = resolve(prop);
          if (!readable(array) || array.type !== 'array') continue;
          const item = resolve(array.items);
          if (!readable(item)) continue;
          const next = [...route, key];
          if (key === noun && uuidField(resolve(item.properties?.id))) steps.push({ arrays: next, field: 'id' });
          else if (key === name + 's' && uuidField(item)) steps.push({ arrays: next });
          else walk(item, next);
        }
      }
      walk(root, []);
      if (!steps.length || new Set(steps.map(s => s.arrays.slice(0,-1).join('.'))).size !== 1) continue;
      owner = parent;
    } else {
      let array;
      if (response === 'array') array = root;
      else if (response === 'results' && root.type === 'object') array = resolve(root.properties?.results);
      else if (response === 'object' && root.type === 'object' && !pagination) array = resolve(root.properties?.[noun]);
      if (!array || !readable(array) || array.type !== 'array') continue;
      row = resolve(array.items);
      if (row.type === 'array' && readable(row) && source.api.allowValues && response === 'array') {
        nested = true;
        row = resolve(row.items);
      }
      if (!readable(row) || row.type !== 'object') continue;
      const field = mac ? 'mac' : Object.hasOwn(row.properties ?? {}, name) ? name : 'id';
      const id = resolve(row.properties?.[field]);
      // Generic id is safe only when the resource noun matches the path
      // parameter, or the action itself uses the literal parameter id.
      if (field === 'id' && name !== 'id' && !noun.split('_').some((_, i, words) =>
          words.slice(i).join('') === name.slice(0, -3).replaceAll('_', '') + 's')) continue;
      if (mac ? !readable(id) || id.type !== 'string' || name.slice(0,-4) + 's' !== noun.split('_').at(-1)
        : !uuidField(id)) continue;
      steps = [{ arrays: response === 'object' ? [noun] : [], field }];
    }
    const labels = ['name','hostname','type','severity','status'].filter(key => {
      const prop = resolve(row?.properties?.[key]);
      return prop.type === 'string' && readable(prop);
    });
    const fixed = { ...(has('detail','boolean') && { detail: false }),
      ...(!pagination && has('limit','integer') && { limit: 100 }) };
    matches.push({ lookupId: 'path_' + source.id + '_' + name, parameter: name, kind: 'pathCollection', actionOnly: true,
      operationId: source.id, path, parents, labels, response, pagination,
      projection: { steps, owner, nested, format: mac ? 'mac' : 'uuid', fixed,
        observed: path.endsWith('/search') || Boolean(source.api.timeRange) || Boolean(singlePage) } });
  }
  if (matches.length === 1) return matches[0];
}
