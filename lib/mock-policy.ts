import { hasControlCharacters } from './control-characters';
import type { ApiPlan } from './api';

type Row = Record<string, unknown>;
type Policy =
  | { kind: 'deviceMac'; index: number }
  | { kind: 'recording'; index?: number; owner?: number; types?: string[]; maxDuration: number }
  | { kind: 'automation'; devices?: boolean }
  | { kind: 'assignment'; source: string; target: string }
  | { kind: 'batch' }
  | { kind: 'pins'; keys: string[] }
  | { kind: 'network' | 'labels'; formats: Record<string, string> }
  | { kind: 'feedback'; choices: string[] }
  | { kind: 'tickets'; timestamp: string }
  | { kind: 'privileges'; scope: string; key: string; index: number }
  | { kind: 'profiles'; local: string[]; index: number };

const object = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v);
export const isMac = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{12}$/i.test(v);
const uuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(v);
const bounded = (v: unknown): v is unknown[] => Array.isArray(v) && v.length <= 100;

// Stable fixture identity only. Never include a raw body or credentials in the seed.
export function createId(seed: string) {
  let hash = 0;
  for (const ch of seed) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
  return hash.toString(16).padStart(8, '0') + '-0000-4000-8000-000000000001';
}

function valid(format: string, value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 253) return false;
  const labels = value.split('.');
  if (format === 'address') {
    if (value.includes(':') && /^[0-9a-f:.]+$/i.test(value)) {
      try { return !!new URL('https://[' + value + ']/').hostname; } catch { return false; }
    }
    return labels.length === 4 && labels.every(v => /^(0|[1-9]\d{0,2})$/.test(v) && Number(v) <= 255);
  }
  if (!labels.every(v => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(v))) return false;
  if (format === 'bucket') return value.length >= 3 && value.length <= 63 && value === value.toLowerCase() &&
    !/^\d+\.\d+\.\d+\.\d+$/.test(value) && !value.startsWith('xn--');
  return format === 'hostname' && labels.length > 1 && /[a-z]/i.test(labels.at(-1)!);
}

function identifiers(value: unknown, macs: boolean): string[] | undefined {
  if (!bounded(value) || !value.every(macs ? isMac : uuid)) return;
  return [...new Set(value.map(v => v.toLowerCase()))];
}

function recording(row: Row, rule: Extract<Policy, { kind: 'recording' }>, body: Row, segment: (i: number) => string) {
  if (rule.index !== undefined && segment(rule.index)) row.id = segment(rule.index);
  const submitted = rule.types && typeof body.type === 'string' && rule.types.includes(body.type);
  if (submitted) {
    row.type = body.type;
    if (typeof body.name === 'string' && body.name.length <= 128 && !hasControlCharacters(body.name)) row.name = body.name;
  }
  const seconds = submitted && typeof body.duration === 'number' && Number.isSafeInteger(body.duration) && body.duration > 0
    ? Math.min(body.duration, rule.maxDuration) : rule.maxDuration;
  row.duration = seconds;
  row.start_time = 1735689600;
  row.end_time = 1735689600 + seconds;
  if (row.type === 'sdkclient') {
    delete row.mac;
    if (submitted && uuid(body.sdkclient_id)) row.sdkclient_id = body.sdkclient_id;
  } else {
    delete row.sdkclient_id;
    delete row.sdkclient_name;
    delete row.sdkclient_uuid;
    if (submitted && isMac(body.mac)) row.mac = body.mac;
  }
  if (row.type !== 'client') delete row.client_name;
  if (row.type !== 'asset') {
    delete row.asset_id;
    delete row.asset_name;
  }
  if (rule.owner !== undefined)
    row.id = createId(JSON.stringify([segment(rule.owner), row.name, row.type, seconds, row.mac, row.sdkclient_id]));
  return [row];
}

function tickets(rows: Row[], timestamp: string, query: Row) {
  const epoch = (v: unknown) => typeof v === 'string' && /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? Number(v) : undefined;
  let start = epoch(query.start), end = epoch(query.end);
  const duration = typeof query.duration === 'string' && /^(\d{1,8})([smhdw])$/.exec(query.duration);
  if (duration && Number(duration[1]) > 0) {
    const seconds = Number(duration[1]) * ({ s: 1, m: 60, h: 3600, d: 86400, w: 604800 } as Record<string, number>)[duration[2]];
    if (start === undefined) {
      end ??= Math.max(...rows.map(row => Number(row[timestamp])));
      start = end - seconds;
    } else end ??= start + seconds;
  }
  return rows.filter(row => (start === undefined || Number(row[timestamp]) >= start) &&
    (end === undefined || Number(row[timestamp]) <= end));
}

// The compiler verifies both wire shapes. Only a fresh fixture is modified.
// Rebuild input collections from primitive leaves rather than copying records.
export function applyPolicy(fixture: unknown, compiled: unknown, plan: ApiPlan): unknown {
  const rule = compiled as Policy;
  const segments = new URL(plan.url).pathname.split('/');
  const segment = (index: number) => decodeURIComponent(segments[index] ?? '');
  const body = object(plan.body) ? plan.body : {};
  if (Array.isArray(fixture)) {
    switch (rule.kind) {
      case 'recording': return recording(fixture[0], rule, body, segment);
      case 'tickets': return tickets(fixture, rule.timestamp, plan.query);
      case 'privileges':
        for (const row of fixture) for (const grant of row.privileges)
          if (grant.scope === rule.scope) grant[rule.key] = segment(rule.index);
        return fixture;
      case 'profiles':
        for (const row of fixture) {
          if (rule.local.includes(row.type)) row.site_id = segment(rule.index);
          else delete row.site_id;
        }
        return fixture;
    }
  }
  if (!object(fixture)) throw Error('Invalid mock policy fixture');
  switch (rule.kind) {
    case 'deviceMac': {
      const mac = segment(rule.index);
      if (isMac(mac)) fixture.mac = mac;
      break;
    }
    case 'automation': {
      fixture.started = body.dryrun !== true;
      const keys = rule.devices && identifiers(body.macs, true);
      if (keys && keys.length) fixture.devices = Object.fromEntries(keys.map(k => [k, { valid: true }]));
      break;
    }
    case 'assignment': {
      const ids = identifiers(body[rule.source], rule.source === 'macs');
      const selection = body[rule.source];
      // Only an empty or omitted map selection denotes all pending maps.
      if (ids?.length || rule.source === 'macs' || (selection !== undefined && !ids))
        fixture[rule.target] = ids ?? [];
      if (rule.target === 'moved') fixture.locked = [];
      break;
    }
    case 'batch':
      if (bounded(plan.body)) fixture.updated = identifiers(plan.body.map(v => object(v) ? v.id : undefined), false) ?? [];
      break;
    case 'pins':
      return Object.fromEntries(rule.keys.filter(key => Object.hasOwn(body, key) && (body[key] === 0 || body[key] === 1))
        .map(key => [key, body[key]]));
    case 'labels':
      for (const [key, format] of Object.entries(rule.formats)) if (valid(format, body[key])) fixture[key] = body[key];
      break;
    case 'network':
      for (const [key, format] of Object.entries(rule.formats)) {
        const entries = body[key];
        if (bounded(entries)) fixture[key] = entries.flatMap(v => object(v) && valid(format, v.value) ? [{ value: v.value }] : []);
      }
      break;
    case 'feedback':
      if (typeof body.type === 'string' && rule.choices.includes(body.type)) fixture.feedback_type = body.type;
      break;
    default: throw Error('Unexpected mock policy');
  }
  return fixture;
}
