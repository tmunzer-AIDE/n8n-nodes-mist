const channel = '/sites/{site_id}/devices/{device_id}/cmd';
const prefix = '/api/v1' + channel.slice(0, -3);
function resolve(spec, obj) {
  return obj?.$ref ? obj.$ref.split('/').slice(1).reduce((a,k) => a?.[k], spec) : obj;
}

export function compileCommands(spec, catalog, policies = {}) {
  const used = new Set();
  const report = catalog.operations.map(op => {
    const source = spec.paths[op.path][op.method.toLowerCase()];
    const response = source.responses?.[200];
    const schema = resolve(spec, resolve(spec,response)?.content?.['application/json']?.schema);
    const description = (source.description ?? '').replaceAll('\\', '');
    const channels = [...description.matchAll(/"subscribe"\s*:\s*"([^"]+)"/g)].map(m => m[1]);
    const documented = channels.length === 1 && channels[0] === channel && description.includes('/api-ws/v1/stream');
    const session = schema?.type === 'object' && schema.required?.includes('session') &&
      schema.properties?.session?.type === 'string' && Object.keys(schema.properties).length === 1 &&
      /websocket/i.test(schema.description);
    const route = op.path.slice(prefix.length);
    const device = op.method === 'POST' && op.api.confirm && op.path.startsWith(prefix) && /^[a-z0-9_]+$/.test(route) &&
      ['site_id','device_id'].every(name => op.parameters.some(p => p.in === 'path' && p.required && p.name === name && p.schema.format === 'uuid'));
    const rule = device && Object.hasOwn(policies, route) && policies[route];
    const candidate = /websocket|api-ws/i.test(description + response?.$ref) || !!channels.length || !!session;
    const row = { operation:op.id, method:op.method, path:op.path, response:response?.$ref?.split('/').pop(),
      channels, classification:'REST only', reason: candidate ? 'Outside finite device command scope' : 'No command stream evidence', candidate };
    if (schema?.properties?.url && schema.properties.session) row.reason = 'Session URL is never followed';
    else if (session && !device) row.reason = 'No verified device channel and event session pair';
    else if (device && session && !documented) row.reason = 'Unverified channel';
    if (rule) {
      const flags = ['inferChannel','optionalSession','macEnvelope'];
      const messages = [...description.matchAll(/"raw"\s*:\s*"([^"]+)"/g)].map(m=>m[1].trim());
      if (used.has(route) || flags.some(k => k in rule && rule[k] !== true) ||
        (!flags.some(k => rule[k]) && !rule.terminal) || !rule.reason || !Object.keys(rule).every(k => ['reason','inferChannel','optionalSession','terminal','macEnvelope'].includes(k))
        || (rule.inferChannel ? channels.length || !session : !documented)
        || (rule.optionalSession ? session || response?.$ref !== '#/components/responses/OK' || !description.includes('"session"') : !session)
        || ('terminal' in rule && (!rule.terminal || !messages.includes(rule.terminal)))
        || (rule.macEnvelope && !/\/devices\/[\da-fx]{12}\/cmd/.test(description)))
        throw new Error('Incompatible command policy ' + route);
      used.add(route);
    }
    if (!device || !(session || rule?.optionalSession) || !(documented || rule?.inferChannel)) return row;
    const finished = /"raw"\s*:\s*"?\{[^}]*"finished"\s*:\s*true/.test(description);
    op.command = { channel, ...(finished && { finished:true }), ...(rule?.terminal && { terminal:rule.terminal }),
      ...(rule?.macEnvelope && { macEnvelope:true }) };
    return { ...row, candidate:true, classification:documented && session ? 'OAS' : 'Override',
      reason:rule?.reason ?? 'Documented device channel and required HTTP session',
      correlation:rule?.optionalSession ? 'Runtime session required' : 'Required session',
      completion:rule?.terminal ?? (finished ? 'raw.finished' : 'No verified marker'), ...op.command };
  });
  for (const route of Object.keys(policies)) if (!used.has(route)) throw new Error('Unused command policy ' + route);
  const candidates = report.filter(r => r.candidate);
  const count = kind => candidates.filter(r => r.classification === kind).length;
  const markdown = [
    '# Finite command result coverage', '',
    'Scanned ' + report.length + ' pinned operations for WebSocket descriptions, subscriptions and response contracts. ' +
    count('OAS') + ' have OAS channel and session discovery, ' + count('Override') + ' need channel or session exceptions and ' +
    count('REST only') + ' stream candidates stay REST only. Other actions retain ordinary HTTP handling.', '',
    'Discovery is separate from envelope and completion policies. Every result needs an exact channel and HTTP session. ' +
    candidates.filter(r=>r.completion === 'No verified marker').length + ' commands can collect output without proving completion. ' +
    'An observed terminal marker ends collection without establishing business success. Reviewed assumptions require live confirmation.', '',
    '| Operation | Discovery | Completion | Evidence or exception |','| --- | --- | --- | --- |',
    ...candidates.map(r => '| ' + [r.operation,r.classification,r.completion ?? '—',r.reason].join(' | ') + ' |'), '',
  ].join('\n');
  return { report, markdown };
}
