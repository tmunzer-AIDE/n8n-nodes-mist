import { resolveSchema } from './oas-schema.mjs';
import { simplifiedEditor } from './body-editors.mjs';

export function savedWorkflows(spec, catalog, policies) {
  const unused = new Set([...Object.keys(policies.splitForms), ...Object.keys(policies.topicRules)]);
  for (const [id, rule] of Object.entries(policies.readAliases)) {
    const target = catalog.operations.find(o => o.id === rule.target);
    if (!target || target.method !== 'GET' || target.api.confirm || target.api.previewOnly ||
        target.resource !== rule.resource || target.path !== rule.path || catalog.operations.some(o => o.id === id) ||
        !rule.queries.every(name => target.parameters.some(p => p.in === 'query' && p.name === name)) ||
        target.parameters.some(p => p.in === 'query' && p.required && !rule.queries.includes(p.name)))
      throw new Error('Invalid saved read mapping for ' + id);
    (target.legacyIds ??= []).push(id);
  }
  for (const op of catalog.operations) {
    if (!op.bodyEditor) continue;
    const request = resolveSchema(spec, spec.paths[op.path][op.method.toLowerCase()].requestBody);
    const schema = request.content?.['application/json']?.schema;
    const key = schema?.$ref?.split('/').pop();
    if (!key) continue;
    const form = policies.splitForms[key];
    if (form) {
      const variants = resolveSchema(spec,schema).oneOf;
      if (variants?.length !== 2 || !op.parameters.some(p => p.in === 'path' && p.name === form.path &&
          p.schema.enum?.includes(form.equals))) throw Error('Invalid form discriminator for ' + key);
      const branch = name => {
        const input = variants.find(v => v.$ref === '#/components/schemas/' + name);
        if (!input) throw Error('Missing saved form branch ' + name);
        return simplifiedEditor(spec,{ content:{ 'application/json':{ schema:input } } },op.id);
      };
      const original = branch(form.original), alternate = branch(form.alternate);
      if (!original || !alternate || alternate.fields.some(f=>f.required)) throw Error('Invalid form branches for ' + key);
      alternate.collection += '_alternate';
      op.bodyEditor = { ...original, split:{ ...form, editor:alternate } };
      unused.delete(key);
    }
    const actions = policies.topicRules[key];
    if (actions) {
      const props = resolveSchema(spec,schema).properties;
      const rules = resolveSchema(spec,props.rules);
      const list = resolveSchema(spec,rules.additionalProperties);
      const row = resolveSchema(spec,list.items);
      const allowed = resolveSchema(spec,row.properties?.action).enum;
      if (rules.type !== 'object' || list.type !== 'array' || !row.required?.includes('action') ||
          !props.default_action?.deprecated || !['permit','block'].every(k => allowed?.includes(actions[k])) ||
          actions.permit === actions.block) throw Error('Invalid legacy topic rule mapping for ' + key);
      op.topicRules = actions;
      unused.delete(key);
    }
  }
  if (unused.size) throw Error('Unused saved form policies ' + [...unused].join(', '));
}
