import { resolveSchema, schemaType } from './oas-schema.mjs';

const query = (op, key) => op.parameters.find(p => p.in === 'query' && p.name === key)?.schema;
const safe = op => op?.method === 'GET' && op.api?.confirm === false &&
  !op.parameters.some(p => p.in !== 'path' && p.required);

export function addReviewedPaths(spec, catalog, definitions, bind, policies = []) {
  const resolve = value => resolveSchema(spec, value ?? {});
  const schema = op => resolve(resolve(spec.paths[op.path].get.responses[200]).content?.['application/json']?.schema);
  const prop = (row, key) => resolve(row.properties?.[key]);
  const readable = (row, key, type = 'string') => !row.writeOnly && !prop(row,key).writeOnly && schemaType(prop(row,key)) === type;
  for (const policy of policies) {
    const { scope, parameter, field, types, wired, observed, siteOwned, map, metricEntity } = policy;
    const root = scope.slice(0,-1) + '_id';
    const prefix = '/api/v1/' + scope + '/{' + root + '}';
    function check(ok) {
      if (!ok) throw new Error('Invalid reviewed path contract for ' + policy.routes.join(', ') + ' / ' + parameter);
    }
    const format = parameter.endsWith('_id') ? 'uuid' : 'mac';
    const actions = new Set();
    for (const route of policy.routes) {
      const match = prefix + '/' + route + '/{' + parameter + '}';
      const targets = catalog.operations.filter(o => o.path === match || o.path.startsWith(match + '/'));
      check(targets.length);
      for (const op of targets) {
        const path = name => op.parameters.find(p => p.in === 'path' && p.name === name && p.required)?.schema;
        const id = path(parameter);
        check(!op.lookups?.[parameter] && path(root)?.format === 'uuid' && id?.type === 'string' &&
          (format === 'uuid' ? id.format === 'uuid' : id.pattern === '^[0-9a-fA-F]{12}$'));
        if (wired) check(query(op,'wired')?.type === 'boolean' && query(op,'wired').default === false);
        if (metricEntity) check(path('metric') && op.description?.match(/^Get (\w+) Insight Metrics/i)?.[1].toLowerCase() === metricEntity &&
          types?.length === 1 && types[0] === metricEntity);
        actions.add(op);
      }
    }
    let detail, bridge;
    if (map || siteOwned) {
      check(root === 'site_id' && !(map && siteOwned));
      detail = prefix + (map ? '/maps/{map_id}' : '');
      const owner = catalog.operations.find(o => o.path === detail && safe(o));
      check(owner?.api.response === 'object' && readable(schema(owner),'id') && readable(schema(owner),map ? 'site_id' : 'org_id'));
      if (map) {
        bridge = owner.lookups?.map_id;
        check(definitions.get(bridge)?.path === prefix + '/maps');
      }
    }
    const sources = [];
    for (const id of policy.sources) {
      const op = catalog.operations.find(o => o.id === id);
      check(safe(op) && op.path.startsWith((siteOwned ? '/api/v1/orgs/{org_id}' : prefix) + '/') &&
        op.parameters.filter(p => p.in === 'path').map(p => p.name).sort().join() ===
          (map ? 'map_id,site_id' : siteOwned ? 'org_id' : root));
      const { response, pagination } = op.api;
      check(['array','results'].includes(response) && [undefined,'page','next'].includes(pagination));
      const body = schema(op);
      const array = response === 'results' ? prop(body,'results') : body;
      const item = resolve(array.items);
      check(!body.oneOf && !body.anyOf && !array.oneOf && !array.anyOf && !body.writeOnly && !array.writeOnly && array.type === 'array' && !item.writeOnly && !item.anyOf);
      const rows = item.oneOf?.map(resolve) ?? [item];
      check(rows.length && rows.every(row => !row.anyOf && !row.oneOf && readable(row,field) && (format !== 'uuid' || prop(row,field).format === 'uuid') &&
        (!map || readable(row,'map_id')) && (!siteOwned || readable(row,'site_id') && readable(row,'org_id') && readable(row,'for_site','boolean'))));
      if (wired) check(query(op,'wired')?.type === 'boolean' && query(op,'wired').default === false);
      const limit = query(op,'limit');
      if (limit) check(limit.type === 'integer');
      const type = query(op,'type');
      for (const value of types ?? [undefined]) {
        const fixed = {};
        let variant;
        if (value) {
          check(type?.type === 'string' && (type.enum ?? type.description?.split(',').map(v => v.trim()))?.includes(value));
          fixed.type = value;
          if (value !== 'all' && !type.enum) {
            check(rows.every(row => readable(row,'type')) && rows.some(row => prop(row,'type').enum?.includes(value)));
            variant = value;
          }
        }
        if (!pagination && limit) fixed.limit = 100;
        sources.push({ operationId:id, path:op.path, response, pagination, fixed, variant,
          label:['name','hostname'].find(k => rows.every(row => readable(row,k))) });
      }
    }
    check(sources.length && actions.size);
    const key = 'reviewed_' + parameter + '_' + policy.routes[0].replaceAll('/','_');
    check(!definitions.has(key));
    for (const op of actions) bind(op,parameter,{ lookupId: key, kind:'reviewedPath', actionOnly:true, parameter, parents:[root],
      operationId:policy.sources.join(' + '), reviewed:{ sources, field, format, wired, observed, siteOwned, detail, bridge, metricEntity } });
  }
}
