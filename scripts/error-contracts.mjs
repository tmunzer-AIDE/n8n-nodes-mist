import { resolveSchema, schemaType } from './oas-schema.mjs';

// Restrict reusable explanations to short, static sentences in the pinned specification.
// Never turn an arbitrary runtime detail string into a workflow output.
const sentence = v => typeof v === 'string' && /^[a-zA-Z][a-zA-Z0-9 ,.'()_:-]{1,149}$/.test(v)
  && !/https?:|@|[a-z0-9]{24}|\d{7}/i.test(v);

function jsonObjectError(spec, response) {
  const media = Object.entries(response.content ?? {});
  return media.length > 0 && media.every(([type, value]) => {
    const schema = resolveSchema(spec, value.schema);
    return /^application\/(?:[a-z0-9._-]+\+)?json$/i.test(type) &&
      schemaType(schema) === 'object' && !schema.writeOnly;
  });
}

export function compileErrors(spec, catalog, exceptions = {}, html404Exclusions = {}, ambiguous400Exclusions = {}) {
  const operations = {};
  const profiles = [];
  const indexes = new Map();
  const used = new Set();
  const counts = {};
  const lines = [];
  const unused = new Set(Object.keys(html404Exclusions));
  const unused400 = new Set(Object.keys(ambiguous400Exclusions));
  let ambiguousCount = 0;
  let htmlCount = 0;
  for (const op of catalog.operations) {
    const route = spec.paths[op.path][op.method.toLowerCase()];
    const statuses = {};
    let html404Path;
    let badRequest;
    const fields = new Set(op.parameters.map(p => p.name));
    function visit(items, prefix = '') {
      for (const field of items ?? []) {
        const path = prefix + field.name;
        if (!/^[a-zA-Z][a-zA-Z0-9_.-]{0,119}$/.test(path)) continue;
        fields.add(path);
        visit(field.children, path + '.');
      }
    }
    visit(op.bodyEditor?.fields);
    for (const [status, response] of Object.entries(route.responses ?? {})) {
      if (!/^[45]\d\d$/.test(status)) continue;
      const resolved = resolveSchema(spec, response);
      if (status === '404' && op.method === 'GET' && op.api?.confirm === false && !op.api.previewOnly && jsonObjectError(spec, resolved)) {
        if (unused.has(op.id)) {
          const reason = html404Exclusions[op.id];
          if (typeof reason !== 'string' || !reason.trim()) throw Error('Missing HTML 404 exclusion reason for ' + op.id);
          unused.delete(op.id);
        } else {
          html404Path = op.requestPath ?? op.path;
          htmlCount++;
        }
      }
      const media = resolved.content?.['application/json'] ?? resolved.content?.['application/vnd.api+json'];
      const schema = resolveSchema(spec, media?.schema);
      const ref = media?.schema?.$ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
      const prop = key => resolveSchema(spec, schema.properties?.[key]);
      const profile = { kind: 'status' };
      if (ref && Object.hasOwn(exceptions, ref)) {
        const rule = exceptions[ref];
        if (status !== '400' || rule !== 'inventoryCounts' || schemaType(schema) !== 'object' ||
            !['added','duplicated','error'].every(k => {
              const list = prop(k);
              const item = resolveSchema(spec, list.items);
              return list.type === 'array' && !list.writeOnly && item.type === 'string' && !item.writeOnly;
            })) throw new Error('Incompatible error policy for ' + ref);
        profile.kind = rule;
        used.add(ref);
      } else if (schema.type === 'string' && !schema.writeOnly) {
        profile.kind = 'text';
      } else if (schemaType(schema) === 'object' && !schema.writeOnly) {
        const keys = ['detail','reason','error','error_description','message'].filter(k =>
          prop(k).type === 'string' && !prop(k).writeOnly);
        if (keys.length) Object.assign(profile, { kind: 'message', keys });
      }
      if (profile.kind === 'message' || profile.kind === 'text') {
        const examples = Object.values(media.examples ?? {}).map(v => resolveSchema(spec, v).value);
        const phrases = {};
        for (const key of profile.keys ?? ['text']) {
          const values = [...examples, media.example].map(v => profile.kind === 'text' ? v : v?.[key]);
          const safe = [...new Set(values.filter(sentence))];
          if (safe.length) phrases[key] = safe;
        }
        if (Object.keys(phrases).length) profile.phrases = phrases;
      } else if (!media && sentence(resolved.description) && resolved.description !== 'Unsuccessful') {
        profile.hint = resolved.description;
      }
      if (status === '400' && !op.api?.previewOnly && profile.kind === 'message' && jsonObjectError(spec, resolved)) {
        if (unused400.has(op.id)) {
          const reason = ambiguous400Exclusions[op.id];
          if (typeof reason !== 'string' || !reason.trim()) throw Error('Missing ambiguous 400 exclusion reason for ' + op.id);
          unused400.delete(op.id);
        } else {
          const query = op.parameters.filter(p => p.in === 'query' && /^[a-z][a-z0-9_]{0,39}$/i.test(p.name));
          badRequest = {
            method: op.method, path: op.requestPath ?? op.path, query: query.map(p => p.name),
            ...(op.hasBody && { body: true }),
            ...(query.some(p => p.name === 'distinct' && p.schema?.enum?.length) && { grouping: true }),
          };
          ambiguousCount++;
        }
      }
      const signature = JSON.stringify(profile);
      if (!indexes.has(signature)) indexes.set(signature, profiles.push(profile) - 1);
      statuses[status] = indexes.get(signature);
      counts[profile.kind] = (counts[profile.kind] ?? 0) + 1;
    }
    operations[op.id] = { statuses, fields: [...fields], ...(html404Path && { html404Path }), ...(badRequest && { badRequest }) };
    lines.push('| ' + op.id + ' | ' + Object.entries(statuses).map(([code, index]) =>
      code + ' ' + profiles[index].kind + (code === '404' && html404Path ? ' + HTML guidance' :
        code === '400' && badRequest ? ' + ambiguous guidance' : '')).join(', ') + ' |');
  }
  for (const name of Object.keys(exceptions)) if (!used.has(name)) throw new Error('Unused error policy for ' + name);
  if (unused.size) throw Error('Unused HTML 404 exclusion: ' + [...unused].join(', '));
  if (unused400.size) throw Error('Unused ambiguous 400 exclusion: ' + [...unused400].join(', '));
  const markdown = ['# Mist error coverage', '', 'Generated from the pinned OAS and reviewed error policies.',
    '', catalog.operations.length + ' operations and ' + Object.values(counts).reduce((a,b) => a+b, 0) + ' documented error responses.',
    '', ...Object.entries(counts).map(([kind,n]) => '- ' + kind + ' — ' + n), '',
    'Message and text contracts match safe documented phrases. Inventory counts exclude claim codes. Status-only responses and unknown formats use safe guidance.',
    '', htmlCount + ' safe GETs document JSON-only 404 responses and offer routing guidance when HTML is returned. This does not establish endpoint availability.',
    '', ambiguousCount + ' operations offer request-specific guidance if a documented JSON 400 message provides no safe field or explanation. No request values are included.',
    '', '| Operation | HTTP status and handling |', '| --- | --- |', ...lines, ''].join('\n');
  return { contracts: { profiles, operations }, markdown };
}
