import { resolveSchema } from './oas-schema.mjs';

// A plural property may be a list or a map. Require explicit key evidence
// before treating an additionalProperties schema as an ID-keyed editor.
export function dictionaryResolver(spec, catalog, policies = {}) {
  const resolve = value => resolveSchema(spec, value);
  return (op, field, parameter, scoped) => {
    const value = field.schema.additionalProperties;
    const evidence = field.description?.match(/property key is the `(\w+_id)`/i);
    if (evidence?.[1] !== parameter || field.name !== parameter + 's' || field.schema.readOnly ||
        !['integer', 'number', 'string', 'boolean'].includes(value.type) ||
        value.readOnly || value.oneOf || value.anyOf || value.allOf || value.const !== undefined) return;
    const policy = policies[parameter];
    // Qualifiers on a resource key require a reviewed eligibility rule.
    if (!policy && field.description.trim() !== evidence[0]) return;
    const base = catalog.resourceLookups.find(d => d.operationId === scoped.operationId &&
      d.parameter === parameter && d.kind === 'collection' && !d.actionOnly);
    const read = catalog.operations.find(o => o.id === scoped.operationId);
    if (!base || !read || read.method !== 'GET' || read.api?.confirm !== false ||
        read.api.response !== 'array' || read.api.pagination !== 'page' || read.scope !== op.scope ||
        base.parents.length !== 1 || read.parameters.some(p => p.required && p.in !== 'path')) return;
    const response = resolve(spec.paths[read.path].get.responses['200']);
    const list = resolve(response.content?.['application/json']?.schema);
    const row = resolve(list.items);
    const prop = key => resolve(row.properties?.[key]);
    if (list.type !== 'array' || list.writeOnly || row.type !== 'object' || row.writeOnly ||
        [base.identifier, base.parents[0]].some(k => prop(k).type !== 'string' || prop(k).writeOnly)) return;
    if (policy && (!field.description.includes(policy.evidence) || !Object.keys(policy.where).length ||
        Object.entries(policy.where).some(([k, expected]) => prop(k).type !== 'string' ||
          prop(k).writeOnly || !prop(k).enum?.includes(expected)))) throw new Error('Invalid dictionary eligibility: ' + parameter);
    const itemName = policy?.keyLabel ?? parameter;
    const valueLabel = policy?.valueLabel ?? 'Value';
    return { parameter, wire: 'dictionary', context: scoped.context, itemName, valueLabel,
      displayName: itemName + ' — ' + valueLabel,
      resolved: { ...base, lookupId: 'dictionary_' + op.id + '_' + parameter, actionOnly: true, dictionary: true,
        labels: base.labels.filter(key => key === 'name'), where: policy?.where } };
  };
}
