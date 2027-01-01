import { resolveSchema } from './oas-schema.mjs';

// Discover scoped resources below a shared API namespace or inside a same-path GET.
export function scopedResolver(spec, catalog) {
  const reads = new Map(catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    !o.parameters.some(p => p.required && p.in !== 'path')).map(o => [o.path, o]));
  const resolve = value => resolveSchema(spec, value);
  function response(read) {
    return resolve(resolve(spec.paths[read.path].get.responses?.['200']).content?.['application/json']?.schema);
  }
  function bodyCondition(op, field, media) {
    const schema = resolve(resolve(media.schema).properties?.[field.name]);
    const matches = [...(schema.description ?? field.input?.description ?? '').matchAll(/`(\w+)`==`(\w+)`/g)];
    const driver = op.bodyEditor.fields.find(f => f.required && f.name === matches[0]?.[1] &&
      f.encoding === 'value' && f.schema.type === 'string' && Array.isArray(f.schema.enum));
    if (!driver || matches.some(m => m[1] !== driver.name)) return;
    const allowed = new Set(matches.map(m => m[2]));
    // Examples can document additional actions for the same wire property.
    const examples = Object.values(media.examples ?? {}).map(v => resolve(v).value);
    for (const example of [media.example, ...examples]) {
      if (!example || !Object.hasOwn(example, field.name)) continue;
      if (typeof example[field.name] !== 'string' || !example[field.name]) return;
      allowed.add(example[driver.name]);
    }
    const values = driver.schema.enum.filter(value => allowed.has(value));
    if (values.length !== allowed.size) return;
    return { field: driver.name, parameter: driver.parameter, equals: values.length === 1 ? values[0] : values };
  }

  return (op, location, field, wire, prefix = '', statisticsSource, eligibility) => {
    if (wire !== 'scalar') return;
    const parents = op.parameters.filter(p => p.in === 'path');
    const root = parents[0]?.name;
    const context = { org_id: 'pathOrganization', msp_id: 'pathMsp', site_id: 'pathSite' }[root];
    if (!context) return;
    const parameter = field.name;
    const stem = parameter.replace(/_id$/, '');
    const base = { lookupId: 'scoped_' + op.id + '_' + parameter, parameter, parents: [root], actionOnly: true };
    if (eligibility) {
      if (location !== 'body' || prefix || field.required || field.encoding !== 'value' || parents.length !== 1 ||
          !parents[0].required || !['PUT', 'POST'].includes(op.method) || !parameter.startsWith('dst_')) return;
      const target = parameter.slice(4);
      const media = resolve(spec.paths[op.path][op.method.toLowerCase()].requestBody).content?.['application/json'];
      if (!media) return;
      const condition = bodyCondition(op, field, media);
      const input = resolve(resolve(media.schema).properties?.[parameter]);
      const uuid = prop => prop.type === 'string' && prop.format === 'uuid' && !prop.writeOnly;
      const examples = [media.example, ...Object.values(media.examples ?? {}).map(v => resolve(v).value)];
      if (!uuid(input) || input.readOnly || typeof condition?.equals !== 'string' ||
          !examples.some(v => v?.[parameter] && v[condition.field] === condition.equals)) return;
      const read = catalog.operations.find(o => o.id === eligibility.source);
      if (!read || reads.get(read.path) !== read || read.api.pagination) return;
      const schema = response(read);
      const source = { ...base, kind: 'destination', operationId: read.id, path: read.path, response: read.api.response };
      if (eligibility.mode === 'managed') {
        const list = catalog.resourceLookups.find(d => d.operationId === read.id && d.kind === 'collection' &&
          d.parameter === target && d.identifier === 'id' && d.parents.length === 1 && d.parents[0] === root);
        if (!list || read.scope !== op.scope || read.api.response !== 'array' || schema.type !== 'array' ||
            schema.writeOnly || read.path !== op.path.slice(0, op.path.lastIndexOf('/')) + '/' + target.slice(0, -3) + 's') return;
        const row = resolve(schema.items);
        if (row.type !== 'object' || row.writeOnly || !uuid(resolve(row.properties?.id)) ||
            !uuid(resolve(row.properties?.[root]))) return;
        return { context, condition, resolved: { ...source, identifier: 'id', labels: list.labels.filter(k => k === 'name'),
          eligibility: { mode: eligibility.mode }, hint: 'Managed organizations of the selected MSP' } };
      }
      if (eligibility.mode !== 'privileges' || read.api.response !== 'object' || read.parameters.length ||
          schema.type !== 'object' || root !== target || target !== eligibility.scope + '_id') return;
      const grants = resolve(schema.properties?.privileges);
      const row = resolve(grants.items);
      const identifier = resolve(row.properties?.[target]);
      if (grants.type !== 'array' || grants.writeOnly || row.type !== 'object' || row.writeOnly ||
          !uuid(identifier) || !identifier.description?.includes('`scope`==`' + eligibility.scope + '`')) return;
      for (const key of ['scope', 'role']) {
        const prop = resolve(row.properties?.[key]);
        if (!row.required?.includes(key) || prop.writeOnly || prop.type !== 'string' || !prop.enum?.includes(eligibility[key])) return;
      }
      const labels = ['name', eligibility.scope + '_name'].filter(k => {
        const prop = resolve(row.properties[k]);
        return prop.type === 'string' && !prop.writeOnly;
      });
      return { context, condition, resolved: { ...source, identifier: target, labels, collection: 'privileges',
        eligibility: { mode: eligibility.mode, scope: eligibility.scope, role: eligibility.role },
        hint: 'Other organizations with explicit ' + eligibility.role + ' access on both source and destination' } };
    }
    if (statisticsSource) {
      // Only the statistics operation is reviewed manually. Derive and verify
      // the missing parent from its registered path selector and detail GET.
      if (location !== 'body' || prefix || field.required || !['POST', 'PUT'].includes(op.method)) return;
      const read = catalog.operations.find(o => o.id === statisticsSource);
      if (!read || reads.get(read.path) !== read || read.api.response !== 'array' || read.api.pagination) return;
      const path = read.parameters.filter(p => p.in === 'path');
      if (path.length !== 2 || path[0].name !== root || parents.some(p => p.name === path[1].name)) return;
      const parent = path[1].name;
      const bridge = catalog.resourceLookups.find(d => d.lookupId === read.lookups?.[parent]);
      if (!bridge || bridge.kind !== 'collection' || bridge.statistics || bridge.actionOnly || bridge.identifier !== 'id' ||
          bridge.parameter !== parent || bridge.parents.length !== 1 || bridge.parents[0] !== root) return;
      const detail = reads.get(bridge.path + '/{' + parent + '}');
      if (!detail || detail.api.response !== 'object' || detail.api.pagination || detail.lookups?.[parent] !== bridge.lookupId) return;
      const basePath = bridge.path.slice(0, bridge.path.lastIndexOf('/'));
      const segment = bridge.path.split('/').at(-1);
      if (read.path !== basePath + '/stats/' + segment + '/{' + parent + '}/' + stem + 's') return;
      const owner = response(detail);
      if (owner.type !== 'object' || ![root, 'id'].every(key => {
        const prop = resolve(owner.properties?.[key]);
        return prop.type === 'string' && !prop.writeOnly;
      })) return;
      const media = resolve(spec.paths[op.path][op.method.toLowerCase()].requestBody).content?.['application/json'];
      if (!media) return;
      const condition = bodyCondition(op, field, media);
      const input = resolve(resolve(media.schema).properties?.[parameter]);
      if (condition?.equals !== stem || input.type !== 'string' || input.readOnly) return;
      const array = response(read);
      const item = resolve(array.items);
      const id = resolve(item.properties?.id);
      const ownerId = resolve(item.properties?.[parent]);
      if (array.type !== 'array' || array.writeOnly || item.type !== 'object' || item.writeOnly ||
          id.type !== 'string' || id.writeOnly || !input.format || input.format !== id.format ||
          ![ownerId.type].flat().includes('string') || ownerId.writeOnly || ownerId.format !== path[1].schema.format) return;
      const label = parent.replace(/_id$/, '').replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
      const name = resolve(item.properties?.name);
      return { context, condition, resolved: { ...base, kind: 'statistics', statistics: true, operationId: read.id,
        path: read.path, identifier: 'id', labels: name.type === 'string' && !name.writeOnly ? ['name'] : [],
        plan: { mode: 'lookup', parent, bridge: bridge.lookupId, read: detail.path, label,
          hint: 'Choose a lookup ' + label.toLowerCase() + ' to see observed clients. Statistics may be incomplete. Use By ID for other clients.' } } };
    }
    if (prefix) {
      // default_<resource>_id can suggest existing sibling <resource>s[].id.
      const match = /^default_(\w+)_id$/.exec(parameter);
      if (!match || location !== 'body' || op.method !== 'PUT' || parents.length !== 1) return;
      const read = reads.get(op.path);
      if (!read || read.api.response !== 'object' || read.api.pagination) return;
      const request = resolve(spec.paths[op.path].put.requestBody);
      let input = resolve(request.content?.['application/json']?.schema);
      let output = response(read);
      for (const key of prefix.slice(0, -1).split('.')) {
        input = resolve(input.properties?.[key]);
        output = resolve(output.properties?.[key]);
        if (input.type !== 'object' || input.readOnly || output.type !== 'object' || output.writeOnly) return;
      }
      const collection = match[1] + 's';
      const target = resolve(input.properties?.[parameter]);
      const sibling = input.properties?.[collection];
      if (target.type !== 'string' || target.readOnly || !sibling?.$ref ||
          sibling.$ref !== output.properties?.[collection]?.$ref) return;
      const array = resolve(output.properties[collection]);
      const item = resolve(array.items);
      const id = resolve(item.properties?.id);
      if (array.type !== 'array' || array.writeOnly || item.type !== 'object' || item.writeOnly ||
          id.type !== 'string' || id.writeOnly || (target.format && target.format !== id.format) ||
          !target.description?.toLowerCase().split(/\W+/).includes(match[1])) return;
      const labels = ['name', 'user_realms'].filter(key => {
        const label = resolve(item.properties[key]);
        return !label.writeOnly && (label.type === 'string' || (label.type === 'array' && resolve(label.items).type === 'string'));
      });
      return { context, resolved: { ...base, lookupId: base.lookupId + '_' + prefix.slice(0, -1).replaceAll('.', '_'),
        kind: 'collection', operationId: read.id, path: read.path, response: 'object', identifier: 'id',
        collection: prefix + collection, labels, existingOnly: true } };
    }
    if (location === 'query') {
      const driver = op.parameters.find(p => p.in === 'query' && p.name === stem && p.schema.type === 'string');
      const [test, choices] = (field.description ?? '').split(',');
      if (driver?.schema.enum && choices && test.startsWith('If `' + stem + '`==')) {
        const cases = {};
        for (const token of test.split('==')[1].split('/')) {
          const value = token.slice(1, -1);
          if (token !== '`' + value + '`' || !driver.schema.enum.includes(value)) return;
          const matches = catalog.resourceLookups.filter(d => d.kind === 'collection' && !d.actionOnly &&
            d.parents.length === 1 && d.parents[0] === root && d.parameter === value + '_id' &&
            d.identifier === 'id' && !/Stats$/.test(d.operationId) && reads.has(d.path));
          if (matches.length !== 1) return;
          cases[value] = matches[0].lookupId;
        }
        const inputs = ['queryParameters', ...(op.api.pagination ? ['apiFilters'] : [])];
        const names = Object.values(cases).map(key => catalog.resourceLookups.find(d => d.lookupId === key).operationId);
        return { context, resolved: { ...base, kind: 'conditional', operationId: names.join(' / '),
          branch: { field: driver.name, cases, inputs } } };
      }
    }
    if (parents.length !== 1) return;
    let read, array, collection, condition, identifier = 'id';
    if (location === 'query' && op.path.endsWith('/search')) {
      const prefix = op.path.split('/').slice(0, -2).join('/');
      if (!prefix.endsWith('{' + root + '}')) {
        read = reads.get(prefix + '/' + stem + '/search');
        if (!read || read === op || read.api.response !== 'results' || read.api.pagination !== 'next') return;
        const schema = response(read);
        if (schema.type !== 'object' || resolve(schema.properties?.next).type !== 'string') return;
        array = resolve(schema.properties?.results);
      }
    } else if (location === 'body' && op.method === 'PUT') {
      read = reads.get(op.path);
      if (!read || read.api.response !== 'object' || read.api.pagination) return;
      const schema = response(read);
      if (schema.type !== 'object') return;
      const media = resolve(spec.paths[op.path].put.requestBody).content?.['application/json'];
      if (!media || field.required) return;
      condition = bodyCondition(op, field, media);
      if (!condition) return;
      const exact = Object.entries(schema.properties ?? {}).filter(([, value]) => {
        const rows = resolve(value);
        const item = resolve(rows.items);
        return rows.type === 'array' && Object.hasOwn(item.properties ?? {}, parameter) &&
          rows.description?.toLowerCase().split(/\W+/).includes(stem + 's') &&
          item.description?.toLowerCase().split(/\W+/).includes(stem);
      });
      if (exact.length > 1) return;
      collection = exact[0]?.[0] ?? stem + 's';
      array = resolve(schema.properties?.[collection]);
      if (exact.length) identifier = parameter;
    }
    if (array?.type !== 'array' || array.writeOnly) return;
    const item = resolve(array.items);
    const id = resolve(item.properties?.[identifier]);
    if (item.type !== 'object' || item.writeOnly || id.type !== 'string' || id.writeOnly ||
      !id.description?.toLowerCase().split(/\W+/).includes(stem)) return;
    const labels = ['title', 'name', 'type'].filter(k => {
      const label = resolve(item.properties[k]);
      return label.type === 'string' && !label.writeOnly;
    });
    if (identifier === parameter) labels.unshift(identifier);
    return { context, condition, resolved: { ...base, kind: 'collection', operationId: read.id,
      path: read.path, identifier, labels, response: read.api.response,
      ...(collection ? { collection } : { pagination: read.api.pagination }) } };
  };
}
