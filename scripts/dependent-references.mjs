import { resolveSchema } from './oas-schema.mjs';

// The exception specifies how to project an ID. The OAS supplies the parent,
// applicable interface, scoped read, collection and default discriminator.
export function dependentResolver(spec, catalog) {
  const resolve = value => resolveSchema(spec, value);
  const property = (schema, name) => resolve(schema.properties?.[name]);
  const readable = (schema, key, type) => {
    const field = property(schema, key);
    return field.type === type && !field.writeOnly;
  };
  return (op, prefix, field, fields, mapping) => {
    const request = resolve(spec.paths[op.path][op.method.toLowerCase()].requestBody);
    let form = resolve(request.content?.['application/json']?.schema);
    for (const key of prefix.split('.').filter(Boolean)) {
      form = property(form, key);
      if (form.type === 'array') form = resolve(form.items);
      if (form.type !== 'object') return;
    }
    const target = property(form, field.name);
    const match = target.description?.match(/^When `(\w+)`=`(\w+)`,/);
    if (!match || !property(form, match[1]).enum?.includes(match[2])) return;
    const [, driver, value] = match;
    const parent = value + '_id';
    if (!fields.some(f => f.name === driver && f.encoding === 'value') ||
        !fields.some(f => f.name === parent && !f.required && f.encoding === 'value') ||
        !property(form, parent).description?.startsWith(match[0]) ||
        ![property(form, parent).type].flat().includes('string') ||
        ![target.type].flat().includes('string') || field.name !== value + '_' + mapping.otherwise) return;

    const root = op.parameters.find(p => p.in === 'path')?.name;
    const context = { org_id: 'pathOrganization', site_id: 'pathSite', msp_id: 'pathMsp' }[root];
    if (!context) return;
    const lists = catalog.resourceLookups.filter(d => d.kind === 'collection' && !d.actionOnly && !d.statistics &&
      d.parameter === parent && d.identifier === 'id' && d.parents.length === 1 && d.parents[0] === root);
    if (lists.length !== 1) return;
    const path = lists[0].path + '/{' + parent + '}';
    const read = catalog.operations.find(o => o.path === path && o.method === 'GET');
    if (!read || read.api?.confirm !== false || read.api.response !== 'object' || read.api.pagination ||
        read.lookups?.[parent] !== lists[0].lookupId || read.parameters.some(p => p.required && p.in !== 'path')) return;
    const response = resolve(spec.paths[path].get.responses?.['200']);
    const detail = resolve(response.content?.['application/json']?.schema);
    if (detail.type !== 'object' || !readable(detail, 'id', 'string') || !readable(detail, root, 'string') ||
        (mapping.excludeParentWhen && !readable(detail, mapping.excludeParentWhen, 'boolean'))) return;
    const arrays = Object.entries(detail.properties).filter(([, schema]) => {
      const array = resolve(schema);
      const item = resolve(array.items);
      return array.type === 'array' && !array.writeOnly && item.type === 'object' && !item.writeOnly &&
        readable(item, mapping.when, 'boolean') && readable(item, mapping.then, 'string') &&
        readable(item, mapping.otherwise, 'string') && mapping.then !== mapping.otherwise &&
        property(item, mapping.then).description?.split(/\W+/).includes(field.name);
    });
    if (arrays.length !== 1) return;
    const [collection, array] = arrays[0];
    const fallback = property(resolve(resolve(array).items), mapping.when).default;
    if (typeof fallback !== 'boolean') return;
    return { context, resolved: { lookupId: 'dependent_' + op.id + '_' + (prefix + field.name).replaceAll('.', '_'),
      kind: 'dependent', actionOnly: true, parameter: field.name, parents: [root], operationId: read.id, path,
      collection, dependent: { parent, driver, value, ...(!prefix && { container: op.bodyEditor.collection }),
        when: mapping.when, then: mapping.then, otherwise: mapping.otherwise, fallback,
        excludeParentWhen: mapping.excludeParentWhen } } };
  };
}
