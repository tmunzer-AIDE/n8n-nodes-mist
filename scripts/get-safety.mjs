import { resolveSchema, schemaType } from './oas-schema.mjs';

// A GET can dispense onboarding credentials. Treat schema drift on these routes
// as a generation failure instead of silently turning off confirmation.
export function getEffect(spec, path, operation, schema, override) {
  const fields = schema.properties ?? {};
  const field = key => resolveSchema(spec, fields[key]);
  const registration = /\/(register_cmd|outbound_ssh_cmd)$/.exec(path)?.[1];
  if (registration) {
    const keys = registration === 'register_cmd' ? ['registration_code','cli_commands'] : ['cmd'];
    if (override !== undefined || schemaType(schema) !== 'object' || schema.writeOnly ||
        !keys.some(k => field(k).type === 'string' && !field(k).writeOnly) ||
        !/\b(?:registration|register|adopted|adopting|onboard)\b/i.test(operation.description ?? ''))
      throw Error('Review registration GET contract for ' + operation.operationId);
    return 'registration';
  }
  if (override !== undefined) {
    const status = field('last_status');
    if (!/^\/api\/v1\/orgs\/\{org_id\}\/setting\/[^/]+\/setup$/.test(path) ||
        !/^Test .*integration\b/i.test(operation.description ?? '') ||
        schemaType(schema) !== 'object' || schema.writeOnly || status.writeOnly ||
        !['active','inactive'].every(v => status.enum?.includes(v)) ||
        !Object.keys(fields).some(k => field(k).format === 'password'))
      throw Error('Review integration GET contract for ' + operation.operationId);
    return 'integrationTest';
  }
}

// Distinguish public application identifiers from API keys in reports and
// output contracts. Password and write-only fields remain sensitive.
export function applicationKey(spec, collection) {
  const list = resolveSchema(spec, collection);
  if (list.type !== 'array' || list.writeOnly) return false;
  const item = resolveSchema(spec, list.items);
  const key = resolveSchema(spec, item.properties?.key);
  return schemaType(item) === 'object' && !item.writeOnly && key.type === 'string' &&
    !key.writeOnly && !key.format && resolveSchema(spec,item.properties?.name).type === 'string' &&
    /^(?:Machine-readable key that identifies the (?:gateway )?application|Stable application key used in WxTag configuration)\.?$/i.test(key.description ?? '');
}
