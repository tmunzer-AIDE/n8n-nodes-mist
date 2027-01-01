import { resolveSchema } from './oas-schema.mjs';

const pathId = (op, key) => op.parameters.find(p => p.in === 'path' && p.required && p.name === key);
const optional = (op, key) => op.parameters.find(p => p.in === 'query' && !p.required && p.name === key);
const simple = s => !s.writeOnly && !s.oneOf && !s.anyOf && !s.allOf;

// Inventory lives under the owning scope even when the action is namespaced
// for an installer. A method family can share a projection and selection guard.
export function addInventoryPaths(spec, catalog, definitions, bind, policies = {}) {
  const resolve = value => resolveSchema(spec,value ?? {});
  for (const [parameter,rule] of Object.entries(policies)) {
    const { route, type, includeMembers, membership, roleField, standalone, existing } = rule;
    function check(ok) {
      if (!ok) throw new Error('Invalid inventory path mapping for ' + parameter);
    }
    const path = '/api/v1/' + route;
    const actions = catalog.operations.filter(o => o.path === path);
    const owners = [...route.matchAll(/(?:^|\/)(\w+)s\/\{(\w+_id)\}/g)];
    check(actions.length && owners.length === 1 && parameter.endsWith('_mac'));
    const [, scope, root] = owners[0];
    check(root === scope + '_id');
    const reads = catalog.operations.filter(o => o.method === 'GET' && o.path === '/api/v1/' + scope + 's/{' + root + '}/inventory');
    check(reads.length === 1);
    const [source] = reads;
    check(source.api?.confirm === false && source.api.response === 'array' && source.api.pagination === 'page' &&
      pathId(source,root)?.schema.format === 'uuid' && source.parameters.every(p => !p.required || p.name === root && p.in === 'path'));
    const filter = optional(source,'type');
    check(filter?.schema.type === 'string' && (filter.schema.enum ?? filter.description?.match(/\x60\w+\x60/g)?.map(s => s.slice(1,-1)))?.includes(type));
    const members = optional(source,includeMembers);
    check(members?.schema.type === 'boolean' && /virtual chassis members/i.test(members.description) &&
      ['page','limit'].every(key => optional(source,key)?.schema.type === 'integer'));
    const read = spec.paths[source.path]?.get;
    const array = resolve(resolve(read?.responses?.[200]).content?.['application/json']?.schema);
    const row = resolve(array.items);
    const prop = key => resolve(row.properties?.[key]);
    const string = key => simple(prop(key)) && prop(key).type === 'string';
    check(simple(array) && array.type === 'array' && simple(row) && row.type === 'object' &&
      [root,'type',membership,roleField,standalone.field,standalone.require,...standalone.exclude].every(string));
    check(prop(root).format === 'uuid' && prop(root).readOnly && prop(standalone.require).format === 'uuid' &&
      prop('type').enum?.includes(type) && /device MAC address/i.test(prop(standalone.field).description));
    const role = parameter.slice(0,-4).toUpperCase();
    check(prop(membership).description?.includes(type) && /part of a Virtual Chassis/i.test(prop(membership).description) &&
      /Virtual Chassis only/i.test(prop(roleField).description) && prop(roleField).description?.includes(role) && /MAC address/i.test(prop(roleField).description));
    // The pinned inventory documentation identifies the cloud virtual prefix.
    const prefix = read.description?.match(/virtual device.{0,50}MAC starting with `([a-f0-9]{6})`/i)?.[1];
    check(prefix && new Set([roleField,membership,standalone.field]).size === 3);
    const methods = [...standalone.methods,...existing.methods];
    check(new Set(methods).size === methods.length && methods.every(method => actions.some(a => a.method === method)));
    for (const action of actions) {
      const mac = pathId(action,parameter);
      check(!action.lookups?.[parameter] && methods.includes(action.method) && pathId(action,root)?.schema.format === 'uuid' &&
        mac?.schema.type === 'string' && mac.description?.includes(role) && mac.schema.examples?.length &&
        mac.schema.examples.every(v => typeof v === 'string' && /^[a-f0-9]{12}$/i.test(v)));
      const create = standalone.methods.includes(action.method);
      const field = create ? standalone.field : roleField;
      const key = 'inventory_' + parameter + '_' + field;
      const inventory = { prefix:prefix.toLowerCase(), roleField, membership,
        ...(create && { require:standalone.require, exclude:[membership,roleField,...standalone.exclude] }) };
      const projection = { operationId:source.id, path:source.path, response:source.api.response, pagination:source.api.pagination,
        variant:type, fixed:{ type,[includeMembers]:true }, label:string('name') ? 'name' : undefined };
      const definition = { lookupId: key, kind:'reviewedPath', actionOnly:true, parameter, parents:[root], operationId:source.id,
        reviewed:{ field, format:'mac', inventory, sources:[projection] } };
      check(!definitions.has(key) || JSON.stringify(definitions.get(key)) === JSON.stringify(definition));
      bind(action,parameter,definition);
    }
  }
}
