import { resolveSchema } from './oas-schema.mjs';

// Last resort for PUT fields, including rows tied to a scope discriminator.
function scalarSource(op, path, request, read, resolve, resourceIds) {
  const parts = path.split('.');
  const field = parts.pop();
  const nested = parts.length > 0;
  if (nested && (!read || !resourceIds.has(field))) return;
  const projection = assignmentPath(request, path, resolve);
  if (!projection) return;
  const { prop, steps, variant, schema } = projection;
  request = schema;
  const params = op.parameters.filter(p => p.in === 'path');
  const same = params.find(p => p.name === field);
  const base = { lookupId: 'current_' + op.id + '_' + path.replaceAll('.', '_'), parameter: field, actionOnly: true };
  if (same && nested) return;
  if (same) {
    if (same.required && request.required?.includes(field) && same.schema?.type === 'string' &&
      same.schema.format === prop.format && !same.schema.enum && same.schema.pattern === prop.pattern &&
      prop.examples?.some(v => typeof v === 'string' && v.trim() && same.schema.examples?.includes(v))) {
      return { ...base, kind: 'pathId', parents: [field], operationId: 'Selected path' };
    }
    return;
  }
  if (!read || !params.length || params.length > 2) return;
  if (prop.format !== 'uuid' && (prop.format || !resourceIds.has(field) ||
      !/\b(id|identifier)\b/i.test(prop.description ?? ''))) return;
  const parents = [...op.path.matchAll(/\{([^}]+)\}/g)].map(match => match[1]);
  if (parents.length !== params.length) return;
  const detail = op.path.endsWith('{' + parents.at(-1) + '}');
  if (!detail && (!nested || parents.length !== 1)) return;
  for (const name of parents) {
    const identity = resolve(request.properties?.[detail && name === parents.at(-1) ? 'id' : name]);
    if (identity.type !== 'string' || identity.format !== 'uuid' || !identity.readOnly || identity.writeOnly ||
      ![op, read].every(action => action.parameters.some(p => p.in === 'path' && p.name === name &&
        p.required && p.schema?.type === 'string' && p.schema.format === 'uuid'))) return;
  }
  return { ...base, kind: 'currentScalar', parents, operationId: read.id, path: read.path,
    ...(nested && { assignment: { fieldPath: path, steps, detail, ...(variant && { variant }) } }) };
}

// A field-name match alone cannot establish that a GET returns the same resource.
export function existingValueResolver(spec, catalog) {
  const reads = new Map(catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    o.api.response === 'object' && !o.api.pagination && !o.parameters.some(p => p.required && p.in !== 'path'))
    .map(o => [o.path, o]));
  const resourceIds = new Set();
  for (const read of reads.values()) {
    const name = read.path.match(/\/\{(\w+_id)\}$/)?.[1];
    if (name && read.parameters.some(p => p.in === 'path' && p.required && p.name !== name &&
        p.schema.type === 'string' && p.schema.format === 'uuid') &&
        read.path.endsWith('/' + name.slice(0, -3) + 's/{' + name + '}') &&
        read.parameters.some(p => p.in === 'path' && p.name === name && p.required &&
          p.schema.type === 'string' && p.schema.format === 'uuid')) resourceIds.add(name);
  }
  const resolve = value => resolveSchema(spec, value);
  return (op, path, wire) => {
    const read = reads.get(op.path);
    if (op.method !== 'PUT') return;
    const route = spec.paths[op.path];
    const request = resolve(route.put.requestBody).content?.['application/json']?.schema;
    const response = resolve(route.get?.responses?.['200']).content?.['application/json']?.schema;
    const matching = request?.$ref && request.$ref === response?.$ref &&
      Object.keys(request).length === 1 && Object.keys(response).length === 1;
    if (wire === 'scalar' && (matching || !path.includes('.'))) {
      const branch = op.bodyEditor?.split && resolve(request).oneOf.find(v=>v.$ref === '#/components/schemas/' + op.bodyEditor.split.original);
      const scalar = scalarSource(op, path, resolve(branch || request), !branch && matching && read, resolve, resourceIds);
      if (scalar) return scalar;
    }
    if (!read || path.split('.').length !== 2) return;
    const parents = read.parameters.filter(p => p.in === 'path').map(p => p.name);
    if (parents.some(name => !op.parameters.some(p => p.in === 'path' && p.name === name))) return;
    if (!request?.$ref || request.$ref !== response?.$ref) return;
    const [collection, field] = path.split('.');
    const scope = field.replace(/_ids?$/, '');
    const shape = wire === 'array' ? 'array' : 'string';
    for (const root of [request, response]) {
      const rows = resolve(resolve(root).properties?.[collection]);
      const row = resolve(rows.items);
      const tag = resolve(row.properties?.scope);
      const prop = resolve(row.properties?.[field]);
      if (rows.type !== 'array' || row.type !== 'object' || !row.required?.includes('scope') ||
        !tag.enum?.includes(scope) || !prop.description?.includes('`scope`==`' + scope + '`') ||
        prop.type !== shape || prop.writeOnly || rows.writeOnly || row.writeOnly ||
        (shape === 'array' && resolve(prop.items).type !== 'string')) return;
    }
    const row = resolve(resolve(resolve(response).properties[collection]).items);
    const labels = ['name', scope + '_name'].filter(key => {
      const label = resolve(row.properties[key]);
      return !label.writeOnly && [label.type].flat().includes('string');
    });
    return { lookupId: 'existing_' + op.id + '_' + collection + '_' + field, kind: 'existing', parents,
      operationId: read.id, path: read.path, parameter: scope + '_id', labels,
      existing: { collection, field, scope, multiple: wire === 'array' } };
  };
}

export function assignmentPath(request, path, resolve) {
  const parts = path.split('.');
  const field = parts.pop();
  // A variant is an editor group. Its discriminator, not the group name,
  // identifies the corresponding object on the wire.
  let variant;
  if (request.readOnly || request.writeOnly) return;
  if (request.oneOf) {
    const group = parts.shift();
    const matches = request.oneOf.filter(v => v.$ref?.split('/').at(-1) === group);
    const key = request.discriminator?.propertyName;
    if (!key || matches.length !== 1) return;
    const entries = Object.entries(request.discriminator.mapping ?? {}).filter(([, ref]) => ref === matches[0].$ref);
    if (entries.length !== 1) return;
    const value = entries[0][0];
    request = resolve(matches[0]);
    const tag = resolve(request.properties?.[key]);
    if (tag.writeOnly || tag.type !== 'string' || !(tag.const === value || tag.enum?.length === 1 && tag.enum[0] === value)) return;
    variant = { key, value };
  }
  const steps = [];
  let node = request;
  const usable = x => x.type === 'object' && !x.readOnly && !x.writeOnly && !x.oneOf && !x.anyOf && !x.allOf;
  if (!usable(node)) return;
  for (const key of parts) {
    const child = resolve(node.properties?.[key]);
    const array = child.type === 'array';
    if (child.readOnly || child.writeOnly || child.oneOf || child.anyOf || child.allOf) return;
    node = array ? resolve(child.items) : child;
    if (!usable(node)) return;
    steps.push({ key, array });
  }
  const prop = resolve(node.properties?.[field]);
  const types = [prop.type].flat();
  if (!field.endsWith('_id') || !types.includes('string') || types.some(t => !['string', 'null'].includes(t)) ||
    prop.readOnly || prop.writeOnly || prop.enum || prop.const !== undefined || prop.oneOf || prop.anyOf || prop.allOf) return;
  return { schema: request, prop, steps, variant };
}
