// Compile the same scoped inputs used by list discovery. Only project parent
// scalars, never fingerprint entire user-supplied forms or query collections.
export function selectionGuards(catalog, properties) {
  const definitions = new Map(catalog.resourceLookups.map(d => [d.lookupId, d]));
  const operations = new Map(catalog.operations.map(op => [op.id, op]));
  const seen = new Map();
  function visit(field, path, ids) {
    if (field.type === 'collection') {
      for (const child of field.options) visit(child, [...path, child.name], ids);
    } else if (field.type === 'fixedCollection') {
      for (const group of field.options) for (const child of group.values)
        visit(child, [...path, group.name, child.name], ids);
    } else if (field.type === 'resourceLocator') {
      const method = field.modes.find(m => m.name === 'list').typeOptions.searchListMethod;
      const d = definitions.get(method.replace(/^parent_/, '').replace(/^nested_/, ''));
      const inputs = new Set();
      for (const key of field.typeOptions.loadOptionsDependsOn) {
        if (key.startsWith('path_') || key.startsWith('bodyField_') || key === 'lookupOrgId' || key === 'lookupMapId' || key.startsWith('lookupChain_') || key.startsWith('&')) inputs.add(key);
      }
      const query = new Set();
      if (d?.reviewed?.wired) inputs.add('queryParameters.wired');
      if (d?.branch) query.add(d.branch.field);
      if (d?.observed?.inputs.length) {
        for (const key of d.observed.local ?? []) query.add(key);
        if (d.observed.pair) query.add(d.observed.pair.key);
        if (d.observed.variant) query.add(d.observed.variant.key);
      }
      if (d?.dependent?.container) {
        const { container, parent, driver } = d.dependent;
        for (const key of [parent, parent + '_selection', driver]) inputs.add(container + '.' + key);
      }
      if (d?.interfaces?.controls) {
        for (const key of d.interfaces.mode === 'ospf' ? ['node','vrf','neighbor'] : ['node'])
          inputs.add(d.interfaces.controls[0] + '.' + key);
      }
      if (d?.plan?.mode === 'sibling') {
        for (const key of [d.plan.parent, ...(d.plan.byName ? ['site_name'] : [])]) {
          const container = d.plan.inputs[0];
          if (container === 'queryParameters') query.add(key);
          else for (const suffix of ['', '_selection']) inputs.add(container + '.' + key + suffix);
        }
      }
      for (const key of query) {
        inputs.add('queryParameters.' + key);
        inputs.add('queryParameters.' + key + '_selection');
      }
      if (!inputs.size) return;
      const target = [path[0] === 'apiFilters' ? 'queryParameters' : path[0], ...path.slice(1)];
      for (const id of ids) {
        const op = operations.get(id);
        const guards = op.selectionGuards ??= [];
        const key = JSON.stringify([id, method]);
        const parents = [...inputs];
        if (seen.has(key) && seen.get(key) !== JSON.stringify(parents)) throw new Error('Ambiguous selector parents for ' + key);
        seen.set(key, JSON.stringify(parents));
        if (!guards.some(g => g.path.join('.') === target.join('.'))) guards.push({ path: target, method, parents });
      }
    }
  }
  for (const field of properties) {
    const ids = field.displayOptions?.show?.operation;
    if (ids) visit(field, [field.name], ids);
  }
  return catalog.operations.reduce((total, op) => total + (op.selectionGuards?.length ?? 0), 0);
}
