import {headerEvidence} from './header-pagination.mjs';
import { getEffect } from './get-safety.mjs';
import { supportsTimeRange } from './time-range.mjs';
import { resolveSchema, schemaType, shape } from './oas-schema.mjs';

function matchingTotal(spec, schema) {
  const total = resolveSchema(spec, schema.properties?.total);
  return total.type === 'integer' && !total.writeOnly && /\b(matching|overall|available)\b/i.test(total.description);
}

function variantPages(spec, variants) {
  if (!variants?.length) return;
  const rows = [];
  let context;
  for (const variant of variants) {
    const branch = shape(spec, variant);
    const field = key => resolveSchema(spec, branch.properties?.[key]);
    if (schemaType(branch) !== 'object' || branch.properties?.next || !matchingTotal(spec, branch) ||
        !['results', 'page', 'limit', 'total'].every(key => branch.required.includes(key) &&
          !field(key).writeOnly && field(key).type === (key === 'results' ? 'array' : 'integer'))) return;
    const row = shape(spec, field('results').items);
    if (schemaType(row) !== 'object' || !row.required.length ||
        row.required.some(key => !row.properties?.[key] || resolveSchema(spec, row.properties[key]).writeOnly)) return;
    rows.push(row.required);
    const keys = branch.required.filter(key => !['results', 'page', 'limit', 'total'].includes(key)).sort();
    if (keys.some(key => !['integer', 'number'].includes(field(key).type) || field(key).writeOnly) ||
        (context && JSON.stringify(keys) !== JSON.stringify(context))) return;
    context = keys;
  }
  if (rows.some(row => rows.some(other => other !== row && other.every(key => row.includes(key))))) return;
  return { pagination: 'nested', rowVariants: rows, pageContext: context };
}

// Only the termination assumption is reviewed. Derive the axis, columns and scalar types.
function alignedSeries(spec, schema) {
  const fields = Object.entries(schema.properties ?? {}).map(([key, raw]) => [key, resolveSchema(spec, raw)]);
  const metadata = ['start','end','interval','page','limit'];
  if (schema.type !== 'object' || schema.oneOf || schema.anyOf || schema.allOf ||
      fields.some(([, field]) => field.writeOnly) ||
      !metadata.every(key => fields.some(([name, field]) => name === key && field.type === 'integer'))) return;
  const arrays = fields.filter(([key]) => !metadata.includes(key));
  if (arrays.some(([key, field]) => !/^[a-z][a-z0-9_]*$/i.test(key) || field.type !== 'array')) return;
  const axes = arrays.filter(([, field]) => resolveSchema(spec, field.items).type === 'string' &&
    /timestamps?|timestamp strings/i.test(field.description));
  if (axes.length !== 1) return;
  const axis = axes[0][0];
  const columns = {};
  for (const [key, field] of arrays) {
    if (key === axis) continue;
    const item = resolveSchema(spec, field.items);
    const choices = (item.oneOf ?? item.anyOf ?? [item]).map(v => resolveSchema(spec, v));
    const aligned = /aligned by position/i.test(field.description) && field.description.includes('`' + axis + '`');
    const bucket = /per interval bucket/i.test(field.description) && /each interval bucket/i.test(axes[0][1].description);
    if ((!aligned && !bucket) || item.writeOnly || !choices.length ||
        choices.some(v => v.writeOnly || !['integer','number', ...(aligned ? ['string'] : [])].includes(v.type))) return;
    columns[key] = choices.map(v => v.type);
  }
  if (!Object.keys(columns).length) return;
  return { axis, columns, required: Object.keys(columns).filter(k => schema.required?.includes(k)) };
}

export function apiContract(spec, method, operation, parameters, body, override = {}, policies = {}, used = new Set(), path = '') {
  const id = operation.operationId;
  if (!['get', 'put', 'post', 'delete'].includes(method) ||
      parameters.some(p => !['query', 'path'].includes(p.in)) ||
      (body && (method === 'get' || !Object.keys(body.content ?? {}).some(t => ['application/json', 'multipart/form-data'].includes(t))))) {
    throw new Error(`Unsupported request contract for ${id}`);
  }
  const security = operation.security ?? spec.security;
  const previewOnly = security && !security.some(s => Object.hasOwn(s,'apiToken') && Object.keys(s).length === 1)
    && (security.length > 0 || override.previewOnly === true);
  if (override.previewOnly !== undefined && (!previewOnly || override.previewOnly !== true)) throw new Error('Invalid preview policy for ' + id);
  const success = Object.entries(operation.responses ?? {}).find(([code]) => /^2\d\d$/.test(code));
  const content = resolveSchema(spec, success?.[1]).content;
  const raw = content?.['application/json']?.schema;
  const schema = resolveSchema(spec, raw);
  const name = raw?.$ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
  const reviewed = method === 'get' && name && Object.hasOwn(policies, name);
  const variants = schema.oneOf ?? schema.anyOf;
  const type = schemaType(schema) ?? (variants?.length && variants.every(v => schemaType(resolveSchema(spec, v)) === 'object') ? 'object' : 'auto');
  const collection = resolveSchema(spec, schema.properties?.results);
  const results = schemaType(collection) === 'array';
  const item = resolveSchema(spec, (results ? collection : schema).items);
  const query = name => parameters.some(p => p.in === 'query' && !p.required && p.name === name);
  const timeRange = method === 'get' && !override.confirm && supportsTimeRange(parameters);
  if (Object.keys(override).some(key => !['confirm', 'response', 'searchEnvelope', 'termination', 'emptyArrayMinimum', 'timeRange', 'previewOnly', 'savedQuery', 'lookupFirstPage', 'emptyResponse', 'derivedArray', 'integrationTest', 'numericDictionary', 'metricWindow'].includes(key)) ||
      ('timeRange' in override && (!timeRange || override.timeRange !== false)) ||
      ('confirm' in override && (override.confirm !== true || method !== 'get')) ||
      ('response' in override && (override.response !== 'binary' || type !== 'string' || method !== 'get'))) {
    throw new Error(`Invalid API override for ${id}`);
  }
  if ('integrationTest' in override && (method !== 'get' || !name || override.integrationTest !== name))
    throw Error('Invalid integration test schema for ' + id);
  const effect = method === 'get' && getEffect(spec, path, operation, schema, override.integrationTest);
  if (effect && (success?.[0] !== '200' || previewOnly || override.confirm || override.response))
    throw Error('Incompatible guarded GET for ' + id);
  const confirm = method !== 'get' || override.confirm === true || !!effect;
  const response = override.response ?? (results ? 'results' : type);
  let paging = {};
  if (!confirm && query('limit')) {
    const integer = name => parameters.some(p => p.in === 'query' && !p.required && p.name === name && p.schema?.type === 'integer');
    if (response === 'array' && query('page')) paging = { pagination: 'page' };
    else if (results && schema.properties.next) paging = { pagination: 'next' };
    else if (results && query('page') && schema.properties.total) paging = { pagination: 'total' };
    else if (response === 'object' && integer('limit') && integer('page')) {
      paging = variantPages(spec, variants) ?? {};
    } else if (results && integer('limit') && !query('page') && matchingTotal(spec, schema) &&
               schemaType(item) === 'object' && !collection.writeOnly) {
      const cursors = parameters.filter(p => {
        const field = resolveSchema(spec, schema.properties[p.name]);
        return p.in === 'query' && !p.required && /^[a-z][a-z0-9_]*$/i.test(p.name) &&
          p.schema?.type === 'string' && field.type === 'string' && !field.writeOnly &&
          /cursor/i.test(p.description) && /cursor.*next page/i.test(field.description);
      });
      if (cursors.length === 1) {
        const pageContext = ['start', 'end', 'interval'].filter(key => {
          const field = resolveSchema(spec, schema.properties[key]);
          return !field.writeOnly && ['integer', 'number'].includes(field.type);
        });
        paging = { pagination: 'cursor', cursorKey: cursors[0].name, pageContext };
      }
    }
    if (!paging.pagination) paging.singlePage = results && matchingTotal(spec, schema) ? 'matchingTotal' : 'bounded';
  }
  if ('searchEnvelope' in override) {
    const policy=override.searchEnvelope;
    const field=resolveSchema(spec,item.properties?.[policy?.identity]);
    if (confirm || previewOnly || reviewed || operation.deprecated || success?.[0]!=='200' ||
        !name || policy?.schema!==name || paging.pagination!=='page' || !path.endsWith('/search') ||
        !headerEvidence(spec,operation,parameters).compatible || !item.properties ||
        !/^[a-z][a-z0-9_]*$/.test(policy.identity) || field.type!=='string' || field.format!=='uuid' ||
        !field.readOnly || field.writeOnly || override.termination || override.emptyResponse)
      throw Error('Incompatible search envelope '+id);
    paging.searchEnvelope=policy.identity;
  }
  if ('emptyArrayMinimum' in override && override.termination !== 'emptyArrayPage')
    throw Error('Invalid standalone empty array minimum for ' + id);
  if (override.termination === 'emptyArrayPage') {
    const evidence = headerEvidence(spec, operation, parameters);
    const exception = override.emptyArrayMinimum;
    const validMinimum = exception && name && exception.schema === name && exception.minimum === 1 &&
      schema.minItems === 1 && !schema.contains && typeof exception.reason === 'string' && exception.reason.trim() &&
      evidence.blockers.length === 1 && evidence.blockers[0] === 'empty array not established';
    if (reviewed || confirm || previewOnly || operation.deprecated || success?.[0] !== '200' ||
        paging.pagination !== 'page' || override.emptyResponse ||
        ('emptyArrayMinimum' in override ? !validMinimum : !evidence.compatible))
      throw Error('Invalid API override for ' + id + ': incompatible emptyArrayPage termination');
    paging.termination = override.termination;
  } else if (reviewed || 'termination' in override) {
    const numbered = ['page', 'limit'].every(key => {
      const input = parameters.find(p => p.in === 'query' && p.name === key && !p.required);
      const output = resolveSchema(spec, schema.properties?.[key]);
      return input?.schema?.type === 'integer' && (key !== 'page' || input.schema.default === 1) &&
        output.type === 'integer' && !output.writeOnly;
    });
    const policy = reviewed ? policies[name] : override;
    const series = reviewed && alignedSeries(spec, schema);
    const compatible = reviewed
      ? series && Object.keys(override).every(key => key === 'timeRange') && Object.keys(policy).length === 1
      : response === 'results' && !variants && !collection.writeOnly && schemaType(item) === 'object' &&
        !item.writeOnly && Object.keys(schema.properties).every(key => ['page', 'limit', 'results'].includes(key));
    if (policy?.termination !== 'emptyPage' || confirm || paging.pagination || !numbered || !compatible) {
      throw new Error(`Invalid API override for ${id}: incompatible emptyPage termination`);
    }
    if (reviewed) used.add(name);
    paging = series ? { pagination: 'aligned', termination: policy.termination, series } : { pagination: 'emptyPage' };
  }
  // The original v1 picker used apiFilters for header, next-link and total paging.
  // Other GETs stored the full query together and dispatched a single request.
  if ('lookupFirstPage' in override) {
    if (override.lookupFirstPage !== true || paging.pagination !== 'total') throw Error('Invalid lookup limit for ' + id);
    paging.lookupFirstPage = true;
  }
  if ('savedQuery' in override && (override.savedQuery !== true || paging.pagination !== 'total')) throw Error('Invalid saved query policy for ' + id);
  if (!confirm && (override.savedQuery || ['nested', 'cursor', 'aligned', 'emptyPage'].includes(paging.pagination))) {
    paging.savedQuery = {
      response, singlePage: results && matchingTotal(spec, schema) ? 'matchingTotal' : 'bounded',
      ...(results && schemaType(item) !== 'object' && { allowValues: true }),
      controls: ['page', 'limit', paging.cursorKey].filter(key => key && query(key)),
    };
  }
  if ('metricWindow' in override) {
    const policy = override.metricWindow;
    const axis = policy?.axis;
    const integer = key => {
      const field = resolveSchema(spec, schema.properties?.[key]);
      return field.type === 'integer' && !field.writeOnly;
    };
    const metric = parameters.find(p => p.in === 'path' && p.name === 'metric' && p.required);
    if (confirm || previewOnly || success?.[0] !== '200' || !name || policy?.schema !== name ||
        Object.keys(policy).some(k => !['schema','axis'].includes(k)) || override.emptyResponse ||
        response !== 'results' || paging.pagination || paging.singlePage || schema.writeOnly ||
        variants || collection.writeOnly || item.writeOnly || !path.endsWith('/{metric}') ||
        metric?.schema?.type !== 'string' || !['start','end'].every(k => integer(k) && schema.required?.includes(k)) ||
        !integer('limit') || (axis !== undefined && (axis !== 'rt' || !integer('interval') ||
          !schema.required.includes('interval') || schema.required.includes('results'))))
      throw Error('Invalid API override for ' + id + ': incompatible metric window');
    paging.metricWindow = axis ? 'series' : 'window';
  }
  if ('numericDictionary' in override) {
    if (confirm || previewOnly || success?.[0] !== '200' || !name || name !== override.numericDictionary ||
        response !== 'array' || paging.pagination || paging.singlePage || override.emptyResponse ||
        variants || schema.writeOnly || schema.minItems || schemaType(item) !== 'object' ||
        item.writeOnly || item.additionalProperties !== true || item.properties || item.required?.length ||
        item.oneOf || item.anyOf || item.allOf)
      throw Error('Invalid API override for ' + id + ': incompatible numeric dictionary');
    paging.numericDictionary = true;
  }
  if ('derivedArray' in override) {
    const resource = path.match(/^\/api\/v1\/sites\/\{site_id\}\/([a-z0-9_]+)\/derived$/)?.[1];
    const matchingList = prefix => {
      const list = spec.paths?.[prefix + '/' + resource]?.get;
      const source = resolveSchema(spec, list?.responses?.['200']).content?.['application/json'];
      const rows = resolveSchema(spec, source?.schema);
      return rows.type === 'array' && !rows.writeOnly && !rows.items?.writeOnly && rows.items?.$ref === raw?.$ref;
    };
    const description = operation.description ?? '';
    const evidence = (/\blist of\b/i.test(description) && matchingList('/api/v1/orgs/{org_id}')) ||
      (/\bboth site\b.*\band org\b/i.test(description) && matchingList('/api/v1/sites/{site_id}'));
    const readableUuid = key => {
      const field = resolveSchema(spec, schema.properties?.[key]);
      return field.type === 'string' && field.format === 'uuid' && !field.writeOnly;
    };
    if (!resource || confirm || previewOnly || success?.[0] !== '200' || !name || name !== override.derivedArray ||
        !evidence || response !== 'object' || variants || schema.writeOnly ||
        paging.pagination || override.emptyResponse || !['id','org_id'].every(readableUuid)) {
      throw Error('Invalid API override for ' + id + ': incompatible derived array');
    }
    paging.derivedArray = true;
  }
  if ('emptyResponse' in override) {
    const policy = override.emptyResponse;
    const invalid = () => { throw Error('Invalid API override for ' + id + ': incompatible empty response'); };
    if (confirm || previewOnly || success?.[0] !== '200' || !name || policy?.schema !== name ||
        schema.writeOnly || Object.keys(policy).some(k => !['kind', 'schema', ...(policy.kind === 'identityRows' ? ['omit'] : [])].includes(k))) invalid();
    const { kind, omit } = policy;
    if (kind === 'identityRows') {
      if (paging.pagination !== 'nested' || variants.length < 2 || !paging.pageContext.includes(omit) ||
          !query(omit) || ['start', 'end'].some(k => k === omit || !paging.pageContext.includes(k))) invalid();
      const rows = variants.map(v => shape(spec, resolveSchema(spec, shape(spec, v).properties.results).items));
      const shared = rows[0].required.filter(key => rows.every(r => r.required.includes(key)));
      if (shared.length !== 1 || !rows.every(r => {
        const field = resolveSchema(spec, r.properties[shared[0]]);
        return field.type === 'string' && field.format === 'uuid' && !field.writeOnly;
      })) invalid();
      paging.emptyResponse = { kind, omit, identity: shared[0] };
    } else if (kind === 'emptyArray' && response === 'object' && !paging.pagination && !variants &&
        !schema.required?.length && Object.keys(schema.properties ?? {}).length) {
      paging.emptyResponse = { kind };
    } else if (kind === 'zeroBytes' && response === 'array' && (!paging.pagination || paging.pagination === 'page') &&
        !schema.minItems && schemaType(item) === 'object' && !item.writeOnly) {
      paging.emptyResponse = { kind };
    } else invalid();
  }
  const limitSchema = parameters.find(p=>p.in==='query' && p.name==='limit' && !p.required)?.schema;
  if (paging.pagination && !confirm && !previewOnly && limitSchema?.type==='integer' &&
      Number.isSafeInteger(limitSchema.maximum) && limitSchema.maximum>100 &&
      !limitSchema.enum && (limitSchema.minimum??0)<=100 && !limitSchema.multipleOf) {
    paging.maxPageSize = Math.min(1000,limitSchema.maximum);
  }
  const form = body?.content?.['multipart/form-data'];
  const upload = form && resolveSchema(spec, form.schema);
  if (upload && !upload.properties?.file) throw new Error(`Unsupported multipart schema for ${id}`);
  return {
    operationId: id, ...(previewOnly && { previewOnly:true }), response: paging.series ? 'object' : response, confirm,
    ...paging, ...(effect && { effect }),
    ...(timeRange && override.timeRange !== false && { timeRange: true }),
    ...(!paging.series && paging.termination !== 'emptyArrayPage' && (results || type === 'array') && schemaType(item) !== 'object' && { allowValues: true }),
    ...(upload && { formFields: Object.keys(upload.properties), formRequired: upload.required ?? [] }),
  };
}
