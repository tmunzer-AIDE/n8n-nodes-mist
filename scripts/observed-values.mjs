import { assignmentPath } from './existing-values.mjs';
import { resolveSchema } from './oas-schema.mjs';

// Observations belong to one result set. Never promote them to inventory lookups.
export function observedResolver(spec, catalog) {
  const reads = new Map(catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    o.api.response === 'results' && !o.parameters.some(p => p.required && p.in !== 'path')).map(o => [o.path, o]));
  // Compare the meaning separately from each operation's wire serialization.
  const meaning = p => p.description?.replace(/\. Accepts multiple comma-separated values\.$/i, '');
  const contract = schema => JSON.stringify(schema, (key, value) => key === 'examples' ? undefined : value);
  const resolve = value => resolveSchema(spec, value);
  const query = (op, name) => op.parameters.find(p => p.in === 'query' && p.name === name);
  // The approval concerns reuse only. Derive and validate the read contract from
  // the same collection that accepts the POST, independently of operation names.
  function assignment(op, field, reviewed, path) {
    const read = catalog.operations.find(o => reviewed ? o.id === reviewed : o.method === 'GET' && o.path === op.path);
    if (!read || read.method !== 'GET' || read.api?.confirm !== false || read.api.response !== 'array' ||
        read.api.pagination !== 'page' || read.path !== op.path || read.scope !== op.scope || read.resource !== op.resource ||
        read.parameters.some(p => p.required && p.in !== 'path') || field.required || field.encoding !== 'value') return;
    const paths = op.parameters.filter(p => p.in === 'path');
    const root = paths[0]?.name;
    const context = { org_id: 'pathOrganization', site_id: 'pathSite', msp_id: 'pathMsp' }[root];
    const page = query(read, 'page')?.schema;
    const limit = query(read, 'limit')?.schema;
    if (!context || ![op, read].every(action => {
      const keys = action.parameters.filter(p => p.in === 'path');
      return keys.length === 1 && keys[0].name === root && keys[0].required &&
        keys[0].schema.type === 'string' && keys[0].schema.format === 'uuid';
    }) || page?.type !== 'integer' || page.default !== 1 || limit?.type !== 'integer' ||
        !Number.isInteger(limit.default) || limit.default < 1) return;
    const route = spec.paths[read.path];
    const request = resolve(route.post?.requestBody).content?.['application/json']?.schema;
    const list = resolve(resolve(route.get?.responses?.['200']).content?.['application/json']?.schema);
    if (list.type !== 'array' || list.writeOnly || !request?.$ref || request.$ref !== list.items?.$ref ||
        Object.keys(request).length !== 1 || Object.keys(list.items).length !== 1) return;
    const projection = assignmentPath(resolve(list.items), path, resolve);
    if (!projection) return;
    const { schema: item, prop: id, steps, variant } = projection;
    const parameter = field.name;
    const owner = resolve(item.properties?.[root]);
    if (path.split('.').at(-1) !== parameter || owner.type !== 'string' || owner.format !== 'uuid' ||
        !owner.readOnly || owner.writeOnly) return;
    // Unreviewed reuse requires a foreign resource in this exact namespace.
    const detailPath = op.path.slice(0, op.path.lastIndexOf('/')) + '/' + parameter.slice(0, -3) + 's/{' + parameter + '}';
    if (!reviewed && !catalog.operations.some(o => o.path === detailPath && o.method === 'GET' &&
        o.api?.confirm === false && o.api.response === 'object' && !o.api.pagination &&
        !o.parameters.some(p => p.required && p.in !== 'path') &&
        [root, parameter].every(key => o.parameters.some(p => p.in === 'path' && p.name === key &&
          p.required && p.schema.type === 'string' && p.schema.format === 'uuid')))) return;
    if (id.format !== 'uuid' && (reviewed || id.format || !/\b(id|identifier)\b/i.test(id.description ?? ''))) return;
    if (variant && !query(read, variant.key)?.schema.enum?.includes(variant.value)) return;
    const name = resolve(item.properties.name);
    const labels = name.type === 'string' && !name.writeOnly ? ['name'] : [];
    return { context, resolved: { lookupId: 'observed_' + op.id + '_' + path.replaceAll('.', '_'), kind: 'observed', actionOnly: true,
      operationId: read.id, path: read.path, parents: [root], parameter, identifier: parameter, labels,
      response: read.api.response, pagination: read.api.pagination,
      observed: { assignment: true, ...(steps.length && { steps }), ...(variant && { variant }), inputs: [], filters: [], firstPage: true, limit: 500 } } };
  }
  // Reviewed statistics can supply observed integer values for optional body filters.
  function numericStatistics(op, field, source) {
    const read = catalog.operations.find(o => o.id === source);
    const parents = read?.parameters.filter(p => p.in === 'path');
    if (!read || read.method !== 'GET' || read.api?.confirm !== false || read.api.response !== 'array' ||
        read.api.pagination !== 'page' || parents.length !== 1 || read.scope !== op.scope ||
        read.parameters.some(p => p.in !== 'path' && p.required) || field.required || field.encoding !== 'value') return;
    const root = parents[0].name;
    const context = { org_id: 'pathOrganization', site_id: 'pathSite' }[root];
    const prefix = '/api/v1/' + op.scope + '/{' + root + '}/';
    const page = query(read, 'page')?.schema;
    const limit = query(read, 'limit')?.schema;
    if (!context || !op.path.startsWith(prefix) || !read.path.startsWith(prefix + 'stats/') ||
        ![op, read].every(o => o.parameters.some(p => p.in === 'path' && p.required && p.name === root &&
          p.schema.type === 'string' && p.schema.format === 'uuid')) ||
        page?.type !== 'integer' || page.default !== 1 || limit?.type !== 'integer' ||
        !Number.isInteger(limit.default) || limit.default < 1) return;
    const request = resolve(spec.paths[op.path][op.method.toLowerCase()].requestBody);
    const body = resolve(request.content?.['application/json']?.schema);
    const response = resolve(spec.paths[read.path].get.responses?.['200']);
    const list = resolve(response.content?.['application/json']?.schema);
    const item = resolve(list.items);
    const parameter = field.name;
    const input = resolve(body.properties?.[parameter]);
    const output = resolve(item.properties?.[parameter]);
    if (body.type !== 'object' || list.type !== 'array' || list.writeOnly || item.type !== 'object' ||
        item.writeOnly || input.readOnly || input.writeOnly || output.writeOnly ||
        [field.schema, input, output].some(v => v.type !== 'integer' || v.format || v.enum || v.const !== undefined ||
          v.oneOf || v.anyOf || v.allOf) ||
        !input.examples?.some(v => Number.isSafeInteger(v) && output.examples?.includes(v))) return;
    return { context, resolved: { lookupId: 'observed_' + op.id + '_' + parameter, kind: 'observed', actionOnly: true,
      operationId: read.id, path: read.path, parents: [root], parameter, identifier: parameter, labels: [],
      response: 'array', pagination: 'page', statistics: true,
      observed: { numeric: true, inputs: [], filters: [], firstPage: true, limit: 500 } } };
  }
  return (op, field, wire, reviewed, path = field.name, alias) => {
    if (reviewed && wire === 'integer' && ['POST', 'PUT'].includes(op.method)) return numericStatistics(op, field, reviewed);
    if (op.method === 'POST' && wire === 'scalar') return assignment(op, field, reviewed, path);
    if (!['scalar', 'csv', 'integer'].includes(wire) || op.method !== 'GET' || op.api?.confirm !== false) return;
    const paths = op.parameters.filter(p => p.in === 'path');
    const root = paths[0]?.name;
    const context = { org_id: 'pathOrganization', site_id: 'pathSite', msp_id: 'pathMsp' }[root];
    if (!context) return;
    const parents = [root];
    const direct = reads.get(op.path.replace(/\/count$/, '/search'));
    const read = reviewed && op.path.includes('/stats/') ? [...reads.values()].find(o => o.id === reviewed) : direct;
    if (!read || !paths[0].required || !read.parameters.some(p => p.in === 'path' && p.required && p.name === root) ||
        read.resource !== op.resource || read.scope !== op.scope ||
        !read.path.endsWith('/search') && !read.id.startsWith('list')) return;
    const statistics = read.path.includes('/stats/');
    if (statistics && reviewed !== read.id) return;
    const sibling = read !== direct;
    const parameter = field.name;
    const filter = query(read, parameter);
    const stem = parameter.replace(/_ids?$/, '');
    const describes = (property, word) => property.description?.toLowerCase().split(/\W+/).includes(word);
    const matchesTerms = property => stem.split('_').every(term => describes(property, term) ||
      (term === 'port' && describes(property, 'interface')));
    if (!matchesTerms(field) || field.schema.type !== (wire === 'integer' ? 'integer' : 'string')) return;
    if (alias) {
      if (statistics || sibling || filter || paths.length !== 1 || !op.path.endsWith('/count') ||
          field.required || wire !== 'scalar' || alias.wire !== wire || alias.type !== 'integer' ||
          alias.result !== stem || read.api.pagination !== 'next') return;
    } else if (sibling) {
      // A reviewed sibling may report an ID without accepting it as a filter.
      // Require matching response evidence on the action and a common resource path.
      const prefix = read.path.slice(0, -'search'.length);
      if (!statistics || read.api.pagination !== 'next' || !read.path.endsWith('/search') ||
          !op.path.startsWith(prefix) || wire !== 'scalar' || filter ||
          read.parameters.filter(p => p.in === 'path').length !== 1 ||
          !prefix.includes('{' + root + '}')) return;
      const result = resolve(spec.paths[op.path].get.responses?.['200']);
      const schema = resolve(result.content?.['application/json']?.schema);
      const reported = resolve(schema.properties?.[parameter]);
      if (schema.type !== 'object' || reported.type !== 'string' || reported.writeOnly || !describes(reported, stem)) return;
    } else if (paths.length !== 1 || field.required || !filter || filter.schema.type !== field.schema.type ||
        filter.required || !matchesTerms(filter) || filter.schema.enum || filter.schema.format !== field.schema.format ||
        (statistics && meaning(filter) !== meaning(field))) return;
    const response = resolve(spec.paths[read.path].get.responses?.['200']);
    const envelope = resolve(response.content?.['application/json']?.schema);
    const results = resolve(envelope.properties?.results);
    let item = resolve(results.items);
    const projection = {};
    if (envelope.type !== 'object' || results.type !== 'array' || results.writeOnly || item.writeOnly) return;
    // Some searches omit the discriminator on the default variant.
    if (alias && item.oneOf) return;
    if (item.oneOf && !statistics) {
      const conditions = [...filter.description.matchAll(/`(\w+)`==`(\w+)`/g)];
      const [, key, value] = conditions[0] ?? [];
      const driver = query(read, key)?.schema;
      const active = query(op, key)?.schema;
      const variants = item.oneOf.map(resolve).filter(v => Object.hasOwn(v.properties ?? {}, parameter));
      if (conditions.length !== 1 || driver?.type !== 'string' || driver.default !== value ||
          !driver.enum?.includes(value) || variants.length !== 1 ||
          (active && (active.default !== value || !active.enum?.includes(value)))) return;
      item = variants[0];
      const tag = resolve(item.properties[key]);
      if (tag.writeOnly || (tag.enum && !tag.enum.includes(value)) || (tag.const && tag.const !== value)) return;
      projection.variant = { key, value };
    }
    const resultKey = alias ? alias.result : parameter;
    const identifier = resolve(item.properties?.[resultKey]);
    const evidence = alias ? { description: identifier.description?.replace(/\bmost recent\b/i, 'last') } : identifier;
    if (item.type !== 'object' || item.writeOnly || identifier.writeOnly || !matchesTerms(evidence) ||
        (alias && identifier.type !== alias.type)) return;
    const value = identifier.type === 'array' ? resolve(identifier.items) : identifier;
    const directSearch = !statistics && read.path.endsWith('/search') && !field.schema.format &&
      !identifier.format && !value.format && !value.enum && !value.writeOnly && !value.oneOf && !value.anyOf && !value.allOf;
    if (identifier.type === 'array') {
      if (!directSearch) return;
      projection.flatten = true;
      // Multiple devices on a single client are correlated only by paired rows.
      for (const [collection, schema] of Object.entries(item.properties)) {
        const list = resolve(schema);
        const row = resolve(list.items);
        if (list.type !== 'array' || list.writeOnly || row.type !== 'object' || row.writeOnly) continue;
        const port = resolve(row.properties?.[parameter]);
        if (port.type !== 'string' || port.writeOnly || !matchesTerms(port)) continue;
        for (const key of Object.keys(row.properties)) {
          if (!key.endsWith('_mac') || query(op, key)?.schema.type !== 'string' || query(read, key)?.schema.type !== 'string') continue;
          const mac = resolve(row.properties[key]);
          if (mac.type !== 'string' || mac.writeOnly || projection.pair) return;
          projection.pair = { key, collection };
        }
      }
    }
    // Without a verified pairing, a multi-device result cannot safely be
    // narrowed to the ports belonging to a selected device.
    if (projection.flatten && query(op, 'device_mac') && !projection.pair) return;
    if (value.type === 'integer' && directSearch) {
      if (!alias && wire !== 'integer' && !(wire === 'scalar' && field.schema.examples?.some(v => typeof v === 'string' && /^\d+$/.test(v)))) return;
      projection.numeric = true;
    } else if (value.type !== 'string' || wire === 'integer') return;
    // A documented UUID or matching UUID examples distinguish device IDs from
    // external names that happen to share the query's string type.
    // Reviewed statistics can expose interface names rather than UUIDs.
    const namedValue = statistics && read.api.pagination === 'next' && !identifier.format &&
      !field.schema.format && !filter?.schema.format && !identifier.enum &&
      (sibling ? field.schema : identifier).examples?.some(v => typeof v === 'string' && v.trim() && !v.includes(','));
    const describedValue = directSearch && (projection.numeric || projection.flatten || projection.variant ||
      value.examples?.some(v => typeof v === 'string' && v.trim()) || /\b(e\.g\.|example)/i.test(identifier.description));
    if (!describedValue && !namedValue && identifier.format !== 'uuid' && !(filter?.schema.format === 'uuid' &&
        identifier.examples?.some(v => filter.schema.examples?.includes(v) &&
          /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(v)))) return;
    const limit = query(read, 'limit')?.schema;
    if (limit?.type !== 'integer' || !Number.isInteger(limit.default) || limit.default < 1) return;
    const page = query(read, 'page')?.schema;
    // Empty-page termination is an action policy. Keep suggestions to one bounded read.
    const pagination = (read.api.pagination === 'emptyPage' || read.api.lookupFirstPage) ? undefined : read.api.pagination;
    if (pagination === 'next') {
      const cursor = query(read, 'search_after');
      const next = resolve(envelope.properties.next);
      if (page || cursor?.schema.type !== 'string' || next.type !== 'string' || next.writeOnly) return;
    } else if (pagination && (pagination !== 'total' || page?.type !== 'integer' ||
        !['page', 'total'].every(k => resolve(envelope.properties[k]).type === 'integer'))) return;
    if (page && (page.type !== 'integer' || page.default !== 1)) return;
    const pathFilters = [];
    for (const path of paths.slice(1)) {
      // For example, /client/{client_mac} maps to the client MAC in each result.
      const parts = path.name.split('_');
      const [role, key] = parts;
      const input = query(read, key);
      const result = resolve(item.properties?.[key]);
      if (!sibling || parts.length !== 2 || !op.path.includes('/' + role + '/{' + path.name + '}/') ||
          !path.required || path.schema.type !== 'string' || !path.schema.pattern ||
          input?.schema.type !== 'string' || !describes(input, key) ||
          result.type !== 'string' || result.writeOnly || !describes(result, role) || !describes(result, key)) return;
      pathFilters.push({ input: 'path_' + path.name, key, pattern: path.schema.pattern });
    }
    const filters = [...(alias ? ['auth_type', 'nacrule_matched', 'mdm_provider'] : []), 'app', 'start', 'end', 'duration', 'type', 'hostname', 'wifi_mac', 'ssid', 'cert_provider', 'created_time', 'expire_time',
      'device_type', 'auth_state', 'full_duplex', 'neighbor_mac', 'poe_disabled', 'poe_mode', 'poe_on', 'speed', 'stp_state', 'stp_role', 'up']
      .filter(k => k !== parameter && ['string', 'integer', 'boolean'].includes(query(read, k)?.schema.type) &&
        contract(query(read, k).schema) === contract(query(op, k)?.schema));
    // A count can accept a filter that its sibling search only reports on rows.
    const local = pathFilters.map(f => f.key);
    for (const key of ['mac', 'site_id']) {
      const from = query(op, key);
      const to = query(read, key);
      const reported = resolve(item.properties[key]);
      if (local.includes(key) || !from || key === parameter || from.schema.type !== 'string' || reported.type !== 'string' || reported.writeOnly) continue;
      if (to && to.schema.type === 'string' && from.description === to.description) filters.push(key);
      if (!to || key === 'mac') local.push(key);
    }
    if (describedValue) {
      // A partial MAC must not be rechecked as an exact match.
      if (/prefix\*/i.test(query(read, 'mac')?.description ?? '')) projection.partialMac = true;
      for (const key of ['mac', 'peer_mac', 'site_id', projection.pair?.key]) {
        if (!key || key === root || query(op, key)?.schema.type !== 'string' || query(read, key)?.schema.type !== 'string') continue;
        if (!filters.includes(key)) filters.push(key);
        const result = resolve(item.properties[key]);
        if (result.type === 'string' && !result.writeOnly && !local.includes(key)) local.push(key);
      }
    }
    const hostname = resolve(item.properties.hostname);
    const labels = !describedValue && hostname.type === 'string' && !hostname.writeOnly ? ['hostname'] : [];
    const inputs = ['queryParameters', ...(op.api.pagination ? ['apiFilters'] : [])];
    return { context, resolved: { lookupId: 'observed_' + op.id + '_' + parameter, kind: 'observed', actionOnly: true,
      operationId: read.id, path: read.path, parents, parameter, identifier: resultKey, labels,
      response: 'results', pagination, statistics, observed: { ...projection, inputs, filters,
        ...(op.api.timeRange && read.api.timeRange && ['start','end','duration'].every(key => filters.includes(key)) && { timeRange: true }), ...(pathFilters.length && { pathFilters }), ...(local.length && { local }), firstPage: Boolean(page),
        limit: pagination ? 500 : Math.min(limit.default, 100) } } };
  };
}
