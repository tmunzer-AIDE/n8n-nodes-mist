import { resolveSchema } from './oas-schema.mjs';

// Compile bounded, action-specific joins. Never guess a parent from another privilege row.
export function parentResolver(spec, catalog) {
  const reads = new Map(catalog.operations.filter(o => o.method === 'GET' && o.api?.confirm === false &&
    !o.parameters.some(p => p.required && p.in !== 'path')).map(o => [o.path, o]));
  function verified(path, shape, keys) {
    const read = reads.get(path);
    if (!read || read.api.response !== shape || read.api.pagination) return;
    const response = resolveSchema(spec, spec.paths[path].get.responses?.['200']);
    const schema = resolveSchema(spec, response.content?.['application/json']?.schema);
    const item = shape === 'array' ? resolveSchema(spec, schema.items) : schema;
    if (schema.type === shape && keys.every(k => resolveSchema(spec, item.properties?.[k]).type === 'string')) return read;
  }
  return (op, location, path, parameter, wire) => {
    const paths = op.parameters.filter(p => p.in === 'path').map(p => p.name);
    const root = paths[0];
    if (!['org_id', 'msp_id'].includes(root)) return;
    const privilege = path.startsWith('privileges.') && location === 'body' &&
      op.bodyEditor.fields.find(f => f.name === 'privileges')?.children?.some(f => f.name === 'scope');
    const nested = path.includes('.') && !privilege;
    const owning = location === 'body' && path === root && /^Owning /i.test(op.bodyEditor.fields.find(f => f.name === path)?.input.description);
    // A targeting block can suggest the path owner without setting it by default.
    let applicationOwner = false;
    const parts = path.split('.');
    if (location === 'body' && nested && parts.length === 2 && parameter === root && parts[1] === root) {
      const request = resolveSchema(spec, spec.paths[op.path][op.method.toLowerCase()].requestBody);
      const schema = resolveSchema(spec, request.content?.['application/json']?.schema);
      const owner = resolveSchema(spec, schema.properties?.[root]);
      const group = resolveSchema(spec, schema.properties?.[parts[0]]);
      const target = resolveSchema(spec, group.properties?.[root]);
      applicationOwner = owner.readOnly === true && /that owns/i.test(owner.description) &&
        group.type === 'object' && !group.readOnly && /targeted by/i.test(group.description) &&
        target.type === 'string' && !target.readOnly && owner.type === target.type && owner.format === 'uuid' &&
        target.format === owner.format && /included in .*application scope/i.test(target.description);
    }
    const direct = (privilege || owning || applicationOwner) && wire === 'scalar' && ['org_id','msp_id'].includes(parameter);
    if (!direct && paths.includes(parameter)) return;
    const targets = catalog.resourceLookups.filter(d => d.kind === 'collection' && !d.actionOnly && d.parameter === parameter &&
      d.parents.length === 1 && d.identifier === 'id' && !/Stats$/.test(d.operationId));
    if (!direct && targets.length !== 1) return;
    const target = direct ? undefined : targets[0];
    const parent = target?.parents[0] ?? parameter;
    let plan;
    if (direct && root === parent) {
      plan = { mode: 'selected', hint: 'Use the selected ' + (root === 'org_id' ? 'organization' : 'MSP') + '.' };
    } else if (root === 'org_id' && parent === 'msp_id') {
      const read = verified('/api/v1/orgs/{org_id}', 'object', ['id', parent]);
      if (read) plan = { mode: 'owner', read: read.path, hint: 'Uses the selected organization’s owning MSP.' };
    } else if (root === 'org_id' && parent === 'site_id' && !privilege) {
      const siblings = location === 'body' ? op.bodyEditor.fields : op.parameters.filter(p => p.in === 'query');
      const sibling = siblings.find(f => f.name === parent && !f.required && [f.schema?.type].flat().includes('string'));
      const installer = op.path.startsWith('/api/v1/installer/');
      const sites = installer && verified('/api/v1/installer/orgs/{org_id}/sites', 'array', ['id', 'name']);
      if (sibling && (installer ? sites : verified('/api/v1/sites/{site_id}', 'object', ['id', root]))) {
        const inputs = location === 'body' ? [op.bodyEditor.collection] : ['queryParameters', ...(op.api.pagination ? ['apiFilters'] : [])];
        plan = { mode: 'sibling', inputs, read: sites?.path ?? '/api/v1/sites/{site_id}',
          byName: Boolean(sites && siblings.some(f => f.name === 'site_name')),
          hint: 'Choose a site in the same form before loading this list.' };
      } else if (sites && paths.includes('site_name')) {
        plan = { mode: 'name', inputs: ['path_site_name'], read: sites.path, hint: 'Uses the unique installer site with the selected name.' };
      } else if (op.method === 'PUT' && paths.length === 2 && op.path.endsWith('{' + paths[1] + '}')) {
        const read = verified(op.path, 'object', ['id', root, parent]);
        if (read) plan = { mode: 'detail', inputs: ['path_' + paths[1]], read: read.path, hint: 'Uses the existing object’s site.' };
      }
    }
    // A single intermediate collection can supply a missing scope without adding a wire field.
    if (!plan && target && parent !== root) {
      const bridges = catalog.resourceLookups.filter(d => d.kind === 'collection' && !d.actionOnly && d.parameter === parent &&
        d.parents.length === 1 && d.parents[0] === root && d.identifier === 'id' && !d.filterType &&
        !/Stats$/.test(d.operationId) && reads.has(d.path));
      if (bridges.length === 1) {
        const bridge = bridges[0];
        const candidates = [bridge.path + '/{' + parent + '}', '/api/v1/' + parent.slice(0, -3) + 's/{' + parent + '}'];
        const detail = candidates.map(path => verified(path, 'object', ['id', root])).find(Boolean);
        if (detail) {
          const label = parent === 'org_id' ? 'Organization' : parent === 'site_id' ? 'Site' : undefined;
          if (label) plan = { mode: 'lookup', bridge: bridge.lookupId, read: detail.path, label,
            hint: 'Choose a lookup ' + label.toLowerCase() + ' to browse this list, or enter IDs directly.' };
        }
      }
    }
    if (!plan || (nested && !applicationOwner && plan.mode !== 'lookup')) return;
    const key = 'resolved_' + op.id + '_' + location + '_' + parameter;
    return { lookupId: key, kind: 'resolved', parameter, parents: [root], operationId: target?.operationId ?? (plan.read ? reads.get(plan.read).id : 'Selected path'),
      plan: { ...plan, parent, target: target?.lookupId } };
  };
}
