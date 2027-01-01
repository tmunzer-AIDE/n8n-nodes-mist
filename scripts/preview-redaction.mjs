import { applicationKey } from './get-safety.mjs';
import { resolveSchema, schemaType } from './oas-schema.mjs';
import names from '../lib/sensitive-names.json' with { type:'json' };

const sensitive = new RegExp(names.suffix + '|' + names.exact);

export function evidence(schema, name) {
  if (schema.writeOnly === true) return 'writeOnly';
  if (schema.format === 'password') return 'password format';
  const key = name.replace(/([a-z0-9])([A-Z])/g,'$1_$2').replace(/[^a-zA-Z0-9]+/g,'_').toLowerCase();
  if (!names.settings.includes(key) && sensitive.test(key)) return 'sensitive name';
  if (schemaType(schema) === 'string' && /^(?:claim code|one.time password|secret (?:value|key)|private key|pre.shared key|authentication key|activation code)|\b(?:authorization or claim code|verification token|license claim code|two.factor authentication code)\b/i.test(schema.description ?? ''))
    return 'credential description';
}

function schemaWalker(spec, exceptions, used, add) {
  const resolve = value => resolveSchema(spec,value ?? {});
  function walk(input, path, ancestors = new Set(), name = '') {
    if (!input || typeof input !== 'object') return;
    const ref = input.$ref;
    const schema = resolve(input);
    const reason = evidence(schema,name);
    if (reason) return add(path,reason,schema);
    if (path.length > 32 || (ref && ancestors.has(ref))) return add(path,'recursive boundary');
    const next = ref ? new Set(ancestors).add(ref) : ancestors;
    const component = ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
    for (const [k,v] of Object.entries(schema.properties ?? {})) {
      const child = [...path,k];
      if (component && Object.hasOwn(exceptions,component) && exceptions[component].includes(k)) {
        used.add(component + '.' + k);
        add(child,'reviewed exception');
      } else walk(v,child,next,k);
    }
    for (const variant of [...(schema.oneOf ?? []),...(schema.anyOf ?? []),...(schema.allOf ?? [])]) walk(variant,path,next,name);
    for (const item of [schema.items,schema.additionalProperties]) walk(item,[...path,'*'],next);
  }
  return walk;
}

// Success bodies may be flattened by executeApi. Keep original paths for page
// metadata, and compile paths relative to an emitted record independently.
export function compileOutputRedaction(spec, catalog, exceptions = {}) {
  const contracts = {};
  for (const op of catalog.operations) {
    if (op.api.previewOnly || op.api.response === 'binary') continue;
    const rows = new Map(), metadata = new Map();
    const add = (map, path) => map.set(JSON.stringify(path),path);
    const route = spec.paths[op.path][op.method.toLowerCase()];
    for (const [status,response] of Object.entries(route.responses ?? {})) {
      if (!/^2\d\d$/.test(status)) continue;
      for (const {schema} of Object.values(resolveSchema(spec,response).content ?? {})) {
        const application = op.method === 'GET' && !op.api.confirm && applicationKey(spec,schema);
        const walk = schemaWalker(spec,exceptions,new Set(),(path,reason,field) => {
          // A documented application identifier or constant is a lookup key.
          if (reason==='sensitive name' && path.at(-1)==='key' && !field.format &&
              (application || op.path.startsWith('/api/v1/const/') ||
              /^Stable application key for the site app$/.test(field.description??'') ||
              /\/ap_channels$/.test(op.path))) return;
          const flattened = path[0]==='results' && path[1]==='*' && op.api.response==='results';
          if (path[0]!=='results' && path[0]!=='*' && (op.api.response==='results'||op.api.pagination==='nested'||op.api.series)) add(metadata,path);
          const row = flattened ? path.slice(2) : path[0]==='*' ? path.slice(1) : path;
          add(rows,row);
          if (op.api.pagination==='nested') add(rows,path);
        });
        walk(schema,[]);
        const fields=resolveSchema(spec,schema).properties ?? {};
        if (fields.authorization_url) add(rows,['authorization_url']);
        if (op.api.effect==='registration') {
          for (const key of Object.keys(fields)) {
            if (/(?:^|_)cmd$|^(?:cli_commands|registration_code)$/.test(key)) add(rows,[key]);
          }
        }
      }
    }
    if (rows.size || metadata.size) contracts[op.id]={rows:[...rows.values()],metadata:[...metadata.values()]};
  }
  return contracts;
}

// Union the sensitive paths of all request media and variants. A wildcard
// consumes one array element or dictionary key. No example values are kept.
export function compilePreviewRedaction(spec, catalog, exceptions = {}) {
  const resolve = value => resolveSchema(spec,value ?? {});
  const used = new Set();
  const report = [];
  for (const op of catalog.operations) {
    const rules = new Map();
    const add = (path, reason) => rules.set(JSON.stringify(path), { path, reason });
    const walk = schemaWalker(spec,exceptions,used,add);
    for (const p of op.parameters) {
      if (p.in === 'path' || p.in === 'query') walk({ description:p.description,...p.schema },[p.in,p.name],new Set(),p.name);
    }
    const route = spec.paths[op.path][op.method.toLowerCase()];
    const body = resolve(route.requestBody);
    const success = resolve(route.responses?.['200']);
    const output = resolve(success.content?.['application/json']?.schema);
    const authUrl = resolve(output.properties?.authorization_url);
    if (authUrl.type === 'string' && !authUrl.writeOnly && /authorization URL/i.test(authUrl.description ?? '')) {
      for (const p of op.parameters) {
        if (p.in === 'query' && p.schema.type === 'string' && /redirect/i.test(p.description ?? '') &&
            /authorization_url/i.test(p.description)) add(['query',p.name], 'authorization redirect');
      }
    }
    for (const content of Object.values(body.content ?? {})) walk(content.schema,['body']);
    if (op.api?.previewOnly) {
      for (const p of op.parameters.filter(p=>p.in === 'query')) add(['query',p.name], 'authorization flow');
      if (op.hasBody) add(['body'],'authorization flow');
    }
    if (!rules.size) continue;
    const entries = [...rules.values()].sort((a,b) => JSON.stringify(a.path).localeCompare(JSON.stringify(b.path)));
    op.previewRedactions = entries.map(e => e.path);
    for (const entry of entries) report.push({ operation:op.id,...entry });
  }
  for (const [schema,fields] of Object.entries(exceptions)) {
    if (!Array.isArray(fields) || !fields.length || fields.length !== new Set(fields).size ||
      fields.some(key => !used.has(schema + '.' + key))) throw new Error('Invalid Preview redaction exception for ' + schema);
  }
  const lines = ['# Preview redaction coverage','',
    'Generated from the pinned OAS and reviewed exceptions. Counts refer to schema paths, including variant alternatives and repeated fields. No submitted values are included.','',
    'Scanned ' + catalog.operations.length + ' operations. ' + new Set(report.map(e => e.operation)).size + ' have explicit redaction paths. Runtime safeguards also inspect unknown JSON keys.','',
    '| Location | Paths | Operations |','| --- | ---: | ---: |'];
  for (const location of ['path','query','body']) {
    const group = report.filter(e => e.path[0] === location);
    lines.push('| ' + [location,group.length,new Set(group.map(e => e.operation)).size].join(' | ') + ' |');
  }
  lines.push('', 'See [per-operation evidence](../generated/preview-redaction.json). An asterisk matches an array item or dictionary entry.','');
  return { report, markdown:lines.join('\n') };
}
