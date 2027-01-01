import { compilePolicy, policyRegistry } from './mock-policies.mjs';
import { mockBindings, sensitive } from './mock-bindings.mjs';
import { resolveSchema, schemaType } from './oas-schema.mjs';

const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const priority = ['results', 'id', 'name', 'type', 'org_id', 'site_id', 'device_id', 'mac', 'model', 'serial', 'ssid',
  'status', 'ip', 'hostname', 'timezone', 'country_code', 'timestamp', 'rssi', 'channel', 'port_id', 'vlan_id', 'enabled'];
const names = ['Paris Office', 'Lyon Office', 'Lille Office'];
const uuid = (key, n) => {
  let hash = 0;
  for (const ch of key) hash = (Math.imul(hash, 31) + ch.charCodeAt(0)) >>> 0;
  return hash.toString(16).padStart(8, '0') + '-0000-4000-8000-' + String(n).padStart(12, '0');
};

// Use example structure and safe typed hints. Never copy free text, URLs,
// identifiers, dynamic dictionary keys or opaque blobs from the specification.
function scalar(s, type, key, n, hint, family, variant) {
  const values = s.enum?.filter(v => v !== null);
  if (s.const !== undefined) return s.const;
  if (values?.length) return values.includes(hint) ? hint : values.includes(s.default) ? s.default : values[0];
  if (type === 'boolean') return typeof hint === 'boolean' ? hint : true;
  if (type === 'integer' || type === 'number') {
    const typical = { start: 1735689600, end: 1735693200, timestamp: 1735693000, created_time: 1735689600,
      modified_time: 1735693200, last_seen: 1735693100, rssi: -58 - n, channel: 36, vlan_id: 10 * n,
      count: 8 + n, page: 1, limit: 100, lat: 48.8566, lng: 2.3522, uptime: 3600 * n };
    const number = typical[key] ?? (Number.isFinite(hint) && Math.abs(hint) < 1e9 ? hint : n);
    const step = s.multipleOf || (type === 'integer' ? 1 : 0.01);
    const min = s.minimum ?? (typeof s.exclusiveMinimum === 'number' ? s.exclusiveMinimum + step : -Infinity);
    const max = s.maximum ?? (typeof s.exclusiveMaximum === 'number' ? s.exclusiveMaximum - step : Infinity);
    return Math.max(min, Math.min(max, s.multipleOf ? Math.round(number / step) * step : type === 'integer' ? Math.round(number) : number));
  }
  if (type === 'null') return null;
  let text = 'sample-' + n;
  if (s.format === 'uuid' || /(^id|_id|session)$/.test(key)) text = uuid(key === 'id' ? family : key, key === 'org_id' || (key === 'site_id' && /device|stats_|wlan/.test(family)) ? 1 : n);
  if (key === 'name') text = /site$/.test(family) ? names[(n-1)%3] : /device|stats_(ap|switch|gateway)/.test(family) ? 'Office-' + (variant ?? 'device') + '-' + n : 'Example ' + family.replaceAll('_', ' ') + ' ' + n;
  if (/^(.*_)?mac$/.test(key)) text = '02000000' + String(n).padStart(4, '0');
  if (key === 'model') text = ({ switch: 'EX4400', gateway: 'SRX345', ap: 'AP45' })[variant] ?? 'AP45';
  if (/^(.*_)?ip$/.test(key) || s.format === 'ipv4') text = '192.0.2.' + (10 + n);
  if (s.format === 'ipv6') text = '2001:db8::' + n;
  if (/email/.test(key) || s.format === 'email') text = 'user' + n + '@example.test';
  if (/url$/.test(key) || s.format === 'uri') text = (String(hint).startsWith('wss:') ? 'wss' : 'https') + '://mock.example.test/sample/' + n;
  if (s.format === 'date-time') text = '2025-01-01T01:00:00Z';
  if (s.format === 'date') text = '2025-01-01';
  text = ({ ssid: ['Staff', 'Guest', 'Lab'][(n-1)%3], port_id: 'ge-0/0/' + n, vlan_id: String(10*n),
    timezone: 'Europe/Paris', country_code: 'FR', serial: 'SYNTHETIC00' + n, hostname: 'office-' + n,
    status: 'connected', distinct: 'type', address: n + ' Example Street', band: '5' })[key] ?? text;
  return text.padEnd(Math.min(s.minLength ?? 0, 100), '0').slice(0, Math.min(s.maxLength ?? 160, 160));
}

function sample(spec, schema, example, op) {
  const preferred = new Set(priority);
  for (const p of op.parameters ?? []) {
    if (p.in === 'query' && p.name === 'wlan_id' && /filter by WLAN/i.test(p.description)) preferred.add(p.name);
    if (p.in === 'query' && p.name === 'detail' && p.schema.type === 'boolean') preferred.add('details');
  }
  const resolve = v => resolveSchema(spec, v);
  function visit(raw, hint, key, n, depth, budget, family, variant) {
    let s = resolve(raw);
    if (s.writeOnly || ++budget.nodes > 240 || depth > 6) return;
    if (s.properties || s.oneOf || s.anyOf) family = raw?.$ref?.split('/').pop() ?? family;
    hint ??= s.examples?.[0] ?? s.example ?? s.default;
    const variants = s.oneOf ?? s.anyOf;
    if (variants?.length) {
      const options = variants.filter(v => schemaType(resolve(v)) !== 'null');
      const tag = s.discriminator?.propertyName;
      const match = tag && s.discriminator.mapping?.[hint?.[tag]];
      const best = object(hint) && options.map(v => ({ v, score: Object.keys(resolve(v).properties ?? {}).filter(k => Object.hasOwn(hint, k)).length }))
        .sort((a, b) => b.score - a.score)[0];
      const choice = options.find(v => match && v.$ref === match) ?? (best?.score ? best.v : options[(n-1) % options.length]);
      if (!choice) return null;
      return visit(choice, hint, key, n, depth + 1, budget, family, variant);
    }
    for (const component of s.allOf ?? []) {
      const part = resolve(component);
      s = { ...part, ...s, properties: { ...part.properties, ...s.properties },
        required: [...new Set([...(part.required ?? []), ...(s.required ?? [])])] };
    }
    const type = schemaType(s) ?? (Array.isArray(hint) ? 'array' : object(hint) ? 'object' : typeof hint);
    if (type === 'array') {
      const top = depth === 0 || key === 'results' || (depth === 1 && op.api.series);
      const size = Math.min(s.maxItems ?? 3, top ? 3 : 1);
      const rows = [];
      for (let i = 0; i < size; i++) {
        const value = visit(s.items, Array.isArray(hint) ? hint[i] ?? hint[0] : undefined, 'item',
          top ? i + 1 : n, depth + 1, top ? { nodes: 0 } : budget, family, variant);
        if (value !== undefined) rows.push(value);
      }
      return rows;
    }
    if (type !== 'object') return scalar(s, type, key, n, hint, family, variant);
    const result = {};
    const props = s.properties ?? {};
    const shape = object(hint) ? hint : {};
    const required = s.required ?? [];
    const candidates = new Set([...preferred, ...required, ...Object.keys(shape), ...Object.keys(props)]);
    variant = resolve(props.type).enum?.[0] ?? variant;
    for (const name of candidates) {
      if (!Object.hasOwn(props, name) || ['__proto__', 'constructor', 'prototype', 'next'].includes(name)) continue;
      const child = resolve(props[name]);
      if (child.writeOnly) continue;
      if (sensitive.test(name) && schemaType(child) === 'string') {
        if (required.includes(name) || Object.hasOwn(shape, name) || Object.keys(props).length === 1) result[name] = '[REDACTED]';
        continue;
      }
      if (!required.includes(name) && !preferred.has(name) && !Object.hasOwn(shape, name) &&
          (Object.keys(result).length >= 8 || (Object.keys(result).length && ['array','object'].includes(schemaType(child))))) continue;
      if (Object.keys(result).length >= 32 && !required.includes(name)) continue;
      const value = visit(props[name], shape[name], name, n, depth + 1, budget, family, variant);
      if (value !== undefined) result[name] = value;
    }
    if (family === 'count_result') result.type = ['wired','wireless','guest'][n-1];
    if (!Object.keys(props).length && s.additionalProperties) {
      const entry = visit(s.additionalProperties, Object.values(shape)[0], 'value', n, depth + 1, budget, family, variant);
      if (entry !== undefined) result['example-' + n] = entry;
    }
    if (Array.isArray(result.results)) {
      if (props.total) result.total = result.results.length;
      if (props.page) result.page = 1;
    }
    return result;
  }
  return visit(schema, example, 'response', 1, 0, { nodes: 0 }, 'record');
}

export function generateMocks(spec, catalog, overrides = {}) {
  const mocks = {}, coverage = [];
  const policies = policyRegistry(overrides.policies);
  const unused = new Set(Object.keys(overrides.operations ?? {}));
  for (const op of catalog.operations) {
    const rule = overrides.operations?.[op.id];
    unused.delete(op.id);
    const route = spec.paths[op.path][op.method.toLowerCase()];
    const status = Object.keys(route.responses).find(k => /^2\d\d$/.test(k)) ??
      (op.api.previewOnly && route.responses[302] ? '302' : undefined);
    if (!status) throw new Error('Missing success status for ' + op.id);
    const media = resolveSchema(spec, route.responses[status]).content?.['application/json'];
    const selected = policies.select(op, media?.schema);
    const policyInputs = [];
    if (selected && rule) throw Error('Conflicting mock overrides: ' + op.id);
    const shape = op.api.response;
    const mock = { statusCode: Number(status) };
    let source;
    if (rule && (!rule.reason || Object.keys(rule).some(k => !(shape === 'binary' ?
        ['fileName','mimeType','reason'] : ['example','status','reason']).includes(k)))) throw new Error('Invalid mock override: ' + op.id);
    if (shape === 'binary') {
      source = 'File metadata';
      mock.file = { fileName: rule?.fileName ?? op.id + '.bin', mimeType: rule?.mimeType ?? 'application/octet-stream' };
    } else if (!media?.schema && shape === 'auto' && !rule) {
      source = 'Status only';
    } else {
      const examples = Object.entries(media?.examples ?? {}).map(([name, v]) => [name, resolveSchema(spec, v).value]);
      const match = v => shape === 'array' ? Array.isArray(v) : object(v) && (shape !== 'results' || Array.isArray(v.results));
      const named = rule?.example ?? selected?.rule.example;
      const picked = examples.find(([name, v]) => (!named || name === named) && match(v));
      if (named && !picked) throw Error('Invalid mock source: ' + op.id);
      if (!media?.schema || (rule && rule.status === undefined && !picked)) throw new Error('Invalid mock source: ' + op.id);
      const example = picked?.[1] ?? (match(media.example) ? media.example : undefined);
      source = example === undefined ? 'Schema' : 'Example + schema';
      mock.body = sample(spec, media.schema, example, op);
      if (rule?.status !== undefined) {
        const props = resolveSchema(spec, media.schema).properties;
        const status = resolveSchema(spec, props?.status);
        if (rule.example || !object(mock.body) || status.writeOnly || status.type !== 'string' ||
            !status.enum?.includes(rule.status)) throw new Error('Invalid mock status: ' + op.id);
        mock.body.status = rule.status;
        for (const [key, raw] of Object.entries(props)) {
          const condition = /Only present when `status` is `([^`]+)`/i.exec(resolveSchema(spec, raw).description);
          if (condition && condition[1] !== rule.status) delete mock.body[key];
        }
      }
      if (op.api.series) {
        const { axis, columns } = op.api.series;
        const count = mock.body[axis].length;
        if (Object.keys(columns).some(key => mock.body[key]?.length !== count)) throw new Error('Unaligned mock: ' + op.id);
        mock.body.end = mock.body.start + count * mock.body.interval;
        mock.body[axis] = Array.from({ length: count }, (_, i) =>
          new Date((mock.body.start + i * mock.body.interval) * 1000).toISOString());
      }
      const bindings = mockBindings(spec, catalog, op, media.schema, mock.body);
      if (bindings) mock.bindings = bindings;
      if (selected) {
        const { policy, inputs } = compilePolicy(spec, op, media.schema, selected, mock,
          hints => sample(spec, media.schema, hints, op));
        mock.policy = policy;
        policyInputs.push(...inputs);
      }
      if (!match(mock.body)) throw new Error('Mock response shape mismatch: ' + op.id);
    }
    mocks[op.id] = mock;
    const b = mock.bindings;
    const inputs = [
      ...policyInputs,
      ...(b?.path ?? []).map(p => 'path.' + p.name + ' → ' + (p.array ? p.array + '[].' : '') + p.key),
      ...new Set((b?.body ?? []).map(p => 'body.' + p.path.join('.'))),
      ...(b?.macs ? ['body.' + b.macs.key + '[]' + (b.macs.nested ? '.mac' : '')] : []),
      ...(b?.query ?? []).map(q => 'query.' + q.name + ' → ' + q.path.join('.')),
      ...(b?.detail ? ['query.detail → ' + (b.detail.array ? b.detail.array + '[].' : '') + 'details'] : []),
      ...(b?.distinct ? ['query.distinct'] : []),
      ...[...b?.filters ?? [], ...b?.window ?? [], ...b?.metadata ?? []].map(k => 'query.' + k),
    ];
    coverage.push({ inputs, related: b?.related, createId: b?.create, operation: op.id, method: op.method, status: mock.statusCode, shape, source, policy: selected?.kind, override: rule?.reason ?? selected?.rule.reason });
  }
  policies.verify();
  if (unused.size) throw new Error('Unused mock overrides: ' + [...unused].join(', '));
  const counts = [...new Set(coverage.map(r => r.source))].map(s => '- ' + s + ' — ' + coverage.filter(r => r.source === s).length);
  const markdown = ['# Preview mock coverage', '', 'Generated from the pinned OAS and reviewed mock overrides. Do not hand-edit.', '',
    coverage.length + ' offline success samples. Examples guide field selection. Bindings use validated request inputs. Samples do not persist changes or simulate command completion. File entries contain metadata only.', '',
    ...counts, '',
    coverage.filter(r => r.inputs.length).length + ' operations have request bindings. Counts overlap.', '',
    ...['path','body','query'].map(k => '- ' + k + ' — ' + coverage.filter(r => r.inputs.some(s => s.startsWith(k + '.'))).length),
    '- Operations using reviewed policies — ' + coverage.filter(r => r.policy).length + ' across ' + new Set(coverage.map(r => r.policy).filter(Boolean)).size + ' policies',
    '- Linked collection — ' + coverage.filter(r => r.related).length,
    '- Generated create ID — ' + coverage.filter(r => r.createId).length, '',
    'See the [JSON report](../generated/mock-coverage.json) for individual field paths.', '',
    '| Operation | Method | Status | Contract | Source | Request inputs | Override |', '| --- | --- | --- | --- | --- | --- | --- |',
    ...coverage.map(r => [r.operation, r.method, r.status, r.shape, r.source,
      ['path','body','query'].map(k => [k, r.inputs.filter(s => s.startsWith(k + '.')).length]).filter(([,n]) => n).map(([k,n]) => k + ' (' + n + ')').join(', ') || 'Static', r.override ?? '—'].join(' | ')).map(row => '| ' + row + ' |'), ''].join('\n');
  return { mocks, coverage, markdown };
}
