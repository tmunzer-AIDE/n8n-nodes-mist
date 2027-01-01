import { hasControlCharacters } from './control-characters';
import { applyPolicy, createId, isMac } from './mock-policy';
import samples from '../nodes/Mist/generated/mocks.json';
import type { ApiContract, ApiPlan, ApiResult } from './api';

type Row = Record<string, unknown>;
interface Field {
  path: string[];
  type: string;
  nullable?: boolean;
  choices?: unknown[];
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
}
interface QueryBinding {
  name: string;
  path: string[];
  kind: string;
  choices?: string[];
}
interface Bindings {
  query?: QueryBinding[];
  detail?: { array?: string };
  macs?: { key: string; nested: boolean; min: number; max: number; unique: boolean };
  path?: { name: string; index: number; key: string; format?: string; array?: string }[];
  body?: Field[];
  create?: boolean;
  related?: string;
  filters?: string[];
  distinct?: string[];
  metadata?: string[];
  window?: string[];
}
interface Sample {
  statusCode: number;
  body?: unknown;
  bindings?: Bindings;
  policy?: unknown;
  file?: { fileName: string; mimeType: string };
}
const fixtures: Record<string, Sample> = samples;
const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v);

function allowed(value: unknown, field: Field) {
  if (value === null) return field.nullable;
  if (field.choices && !field.choices.includes(value)) return false;
  if (field.type === 'string') return typeof value === 'string' && value.length <= Math.min(field.maxLength ?? 256, 256)
    && value.length >= (field.minLength ?? 0) && !hasControlCharacters(value);
  if (field.type === 'boolean') return typeof value === 'boolean';
  return typeof value === 'number' && Number.isFinite(value) && (field.type !== 'integer' || Number.isInteger(value))
    && value >= (field.minimum ?? -Infinity) && value <= (field.maximum ?? Infinity);
}

const isLabel = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9][a-z0-9 ._-]{0,127}$/i.test(v);

function projectMacs(row: Row, rule: NonNullable<Bindings['macs']>, body: unknown) {
  const values = object(body) && body[rule.key];
  if (!Array.isArray(values) || values.length < rule.min || values.length > rule.max) return;
  const macs = values.map(v => rule.nested && object(v) ? v.mac : rule.nested ? undefined : v);
  if (!macs.every(isMac) || (rule.unique && new Set(macs.map(m => m.toLowerCase())).size !== macs.length)) return;
  row[rule.key] = rule.nested ? macs.map(mac => ({ mac })) : macs;
}

function queryValue(value: unknown, rule: QueryBinding) {
  if (rule.kind === 'label') return isLabel(value) ? value : undefined;
  if (rule.kind === 'enum') return typeof value === 'string' && rule.choices?.includes(value) ? value : undefined;
  if (rule.kind === 'positive') return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : undefined;
  if (typeof value !== 'string' && typeof value !== 'number') return;
  if (rule.kind === 'decimal') return /^\d+(?:\.\d+)?$/.test(String(value)) && Number.isFinite(Number(value)) ? Number(value) : undefined;
  if (rule.kind === 'epoch') return /^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value)) ? Number(value) : undefined;
  const match = /^(\d+)(m|h|d)$/.exec(String(value));
  if (rule.kind === 'interval' && match) {
    const seconds = Number(match[1]) * (match[2] === 'd' ? 86400 : match[2] === 'h' ? 3600 : 60);
    if (Number.isSafeInteger(seconds) && seconds > 0) return seconds;
  }
}

function projectQuery(row: Row, bindings: Bindings, query: Row) {
  for (const rule of bindings.query ?? []) {
    const value = queryValue(query[rule.name], rule);
    const parent = rule.path.slice(0, -1).reduce<unknown>((v, key) => object(v) ? v[key] : undefined, row);
    if (object(parent) && value !== undefined) parent[rule.path.at(-1)!] = value;
  }
  if (bindings.detail && query.detail !== true) {
    const targets = bindings.detail.array ? row[bindings.detail.array] : [row];
    if (Array.isArray(targets)) for (const target of targets) if (object(target)) delete target.details;
  }
}

function project(row: Row, bindings: Bindings, plan: ApiPlan, path: Row) {
  const values = new Map<string, unknown>();
  for (const field of bindings.body ?? []) {
    const value = field.path.reduce<unknown>((v, k) => object(v) && Object.hasOwn(v, k) ? v[k] : undefined, plan.body);
    if (!allowed(value, field)) continue;
    let target = row;
    for (const key of field.path.slice(0, -1)) {
      if (!object(target[key])) target[key] = {};
      target = target[key] as Row;
    }
    target[field.path.at(-1)!] = value;
    values.set(field.path.join('.'), value);
  }
  if (bindings.create && values.size) row.id = createId(JSON.stringify([path, [...values]]));
  if (bindings.macs) projectMacs(row, bindings.macs, plan.body);
  projectQuery(row, bindings, plan.query);
  Object.assign(row, path);
}

function matches(row: unknown, keys: string[], query: Row) {
  return keys.every(key => {
    const filter = query[key];
    if (filter === undefined || filter === '' || (key === 'type' && filter === 'all')) return true;
    if (!object(row)) return false;
    const terms = String(filter).split(',').map(s => s.trim().toLowerCase());
    return terms.includes(String(row[key]).toLowerCase());
  });
}

export function mockResult(operation: string, api: ApiContract, plan?: ApiPlan): ApiResult {
  if (!Object.hasOwn(fixtures, operation)) throw new Error('Missing Preview mock response');
  const { statusCode, body: fixture, file, bindings, policy } = fixtures[operation];
  const headers: Record<string, string> = {};
  if (file) headers['content-type'] = file.mimeType;
  else if (fixture !== undefined) headers['content-type'] = 'application/json';
  let body = structuredClone(fixture);
  if (policy && plan) body = applyPolicy(body, policy, plan);
  const envelope = api.response === 'results' && object(body) ? body : undefined;
  let content = envelope ? envelope.results : body;
  let total = Array.isArray(content) ? content.length : 1;
  let limit = total, page = 1;
  if (bindings && plan) {
    // The preview builder already resolved locators and defaults and encoded each segment.
    const segments = new URL(plan.url).pathname.split('/');
    const path: Row = {};
    for (const { key, index, array, format } of bindings.path ?? []) {
      if (!segments[index]) continue;
      const value = decodeURIComponent(segments[index]);
      if ((format === 'mac' && !isMac(value)) || (format === 'label' && !isLabel(value))) continue;
      if (array) {
        const children = object(content) && content[array];
        if (Array.isArray(children)) for (const child of children) if (object(child)) child[key] = value;
      } else path[key] = value;
    }
    if (Array.isArray(content)) {
      const query = plan.query;
      for (const row of content) if (object(row)) Object.assign(row, path);
      const filtered = content.filter(row => matches(row, bindings.filters ?? [], query));
      total = filtered.length;
      const positive = (key: string) => bindings.window?.includes(key) && Number.isSafeInteger(query[key]) && Number(query[key]) > 0;
      if (positive('limit')) limit = Number(query.limit);
      if (positive('page')) page = Number(query.page);
      content = filtered.slice((page - 1) * limit, page * limit);
      if (envelope) {
        const distinct = query.distinct;
        if (typeof distinct === 'string' && bindings.distinct?.includes(distinct) && distinct !== envelope.distinct) {
          envelope.distinct = distinct;
          content = (content as Row[]).map((row, i) => ({ count: row.count, [distinct]: 'sample-' + (i + 1) }));
        }
        envelope.results = content;
        if ('total' in envelope) envelope.total = total;
        if ('page' in envelope) envelope.page = page;
        if ('limit' in envelope && positive('limit')) envelope.limit = limit;
        for (const key of bindings.metadata ?? []) {
          const value = query[key];
          if (/^\d+$/.test(String(value)) && Number.isSafeInteger(Number(value))) envelope[key] = Number(value);
        }
      } else body = content;
    } else if (object(content)) {
      const rows = bindings.related && fixtures[bindings.related].body;
      const linked = Array.isArray(rows) && rows.find(row => object(row) &&
        (path.id !== undefined ? row.id === path.id : path.mac !== undefined && row.mac === path.mac));
      const row = linked ? structuredClone(linked) : content;
      project(row, bindings, plan, path);
      // A paged analytics object stays one item even if its nested page is empty.
      if (api.series) {
        const { axis, columns } = api.series;
        total = (row[axis] as unknown[]).length;
        page = Number(row.page);
        limit = Number(row.limit);
        const offset = (page - 1) * limit;
        for (const key of [axis, ...Object.keys(columns)]) {
          const values = (row[key] as unknown[]).slice(offset, offset + limit);
          row[key] = key === axis ? values.map((value, i) => {
            const time = new Date((Number(row.start) + (offset + i) * Number(row.interval)) * 1000);
            return Number.isFinite(time.getTime()) ? time.toISOString() : value;
          }) : values;
        }
      } else if (Array.isArray(row.results) && typeof row.page === 'number' && typeof row.limit === 'number' &&
          bindings.query?.some(rule => rule.kind === 'positive')) {
        total = row.results.length;
        limit = row.limit;
        page = row.page;
        row.results = row.results.slice((page - 1) * limit, page * limit);
      }
      body = content = row;
    }
  }
  const values = content === undefined ? [{ statusCode, ...(file && { file }) }] :
    Array.isArray(content) ? content : [content];
  const records = values.map(value => object(value) ? value : { value });
  if (api.pagination === 'page') {
    headers['x-page-total'] = String(total);
    headers['x-page-limit'] = String(limit);
    headers['x-page-page'] = String(page);
  }
  return { records, complete: page * limit >= total, pages: [{ statusCode, headers, body }] };
}
