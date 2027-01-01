import { resolveSchema } from './oas-schema.mjs';

const maxChoices = 20;
const readableString = field => !field.writeOnly && (field.type === 'string' ||
  (Array.isArray(field.type) && field.type.includes('string') && field.type.every(t => t === 'string' || t === 'null')));

// Small closed ranges are authoritative. Numbered response properties are
// suggestions only and never alter the path's integer validation contract.
export function numberedSlot(spec, reads, op, parameter) {
  const { name, schema } = parameter;
  if (parameter.in !== 'path' || !parameter.required || schema.type !== 'integer' ||
      ['enum','const','multipleOf','exclusiveMinimum','exclusiveMaximum','oneOf','anyOf','allOf','not'].some(k => k in schema)) return;
  const { minimum, maximum } = schema;
  if (minimum !== undefined || maximum !== undefined) {
    if (!Number.isSafeInteger(minimum) || !Number.isSafeInteger(maximum) || minimum < 0 ||
        maximum <= minimum || maximum - minimum >= maxChoices) return;
    return { origin:'bounds', values:Array.from({ length:maximum-minimum+1 }, (_,i) => minimum+i) };
  }

  const stem = name.match(/^([a-z][a-z_]*)_number$/)?.[1];
  const suffix = '/' + stem + '/{' + name + '}';
  if (!stem || !op.path.endsWith(suffix)) return;
  const path = op.path.slice(0,-suffix.length);
  const owner = reads.get(path);
  if (!owner || owner.method !== 'GET' || owner.api?.confirm !== false || owner.api.response !== 'object' ||
      owner.api.pagination || owner.parameters.some(p => p.required && p.in !== 'path')) return;
  const parents = [...path.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
  if (!parents.length || !path.endsWith('/{' + parents.at(-1) + '}') ||
      !parents.every(key => [op,owner].every(action => action.parameters.some(p =>
        p.in === 'path' && p.required && p.name === key && p.schema.type === 'string' && p.schema.format === 'uuid')))) return;
  const resolve = x => resolveSchema(spec,x);
  const response = resolve(spec.paths[path]?.get?.responses?.[200]);
  const body = resolve(response.content?.['application/json']?.schema);
  if (body.writeOnly || body.anyOf || body.allOf) return;
  const rows = body.oneOf?.map(resolve) ?? [body];
  const pattern = new RegExp('^' + stem + '([1-9][0-9]*)_url$');
  let fields;
  for (const row of rows) {
    if (row.type !== 'object' || row.writeOnly || row.oneOf || row.anyOf || row.allOf) return;
    const prop = key => resolve(row.properties?.[key]);
    if (![...parents.slice(0,-1),'id'].every(key => readableString(prop(key)) && prop(key).format === 'uuid')) return;
    const numbered = Object.keys(row.properties ?? {}).filter(key => pattern.test(key))
      .sort((a,b) => Number(a.match(pattern)[1]) - Number(b.match(pattern)[1]));
    if (numbered.length < 2 || numbered.length > maxChoices || (fields && fields.length !== numbered.length) ||
        !numbered.every((key,i) => key === stem + (i+1) + '_url' && readableString(prop(key)))) return;
    fields = numbered;
  }
  if (fields) return { origin:'properties', values:fields.map((_,i) => i+1),
    detail:{ operationId:owner.id, path, parents, fields } };
}
