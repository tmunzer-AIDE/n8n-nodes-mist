import { parseInput } from './failures';
import { creationWarnings, type CreationReference } from './creation-reference';
import { activeEditor, topicBody } from './saved-body';
import { validateSemantics, type ParameterSemantic } from './parameter-semantics';
import { queryWarnings, type QueryWarning } from './query-warnings';
import { validPayloadFormat } from './payload-formats';
import contracts from '../nodes/Mist/generated/payloads.json';
import { previewUrl, previewValue, redacted } from './sensitive';
import { checkSelections, type SelectionGuard } from './selection-guards';
import { timeFilters } from './time-range';
import { buildBodyFromFields, validateBodyValue, type BodySchema, type BodyEditor } from './body';
import { resolveReferenceValue, type ObjectReference } from './references';

export interface Parameter {
  name: string;
  in: string;
  required: boolean;
  description: string;
  csv?: { kind: 'integer' | 'boolean' | 'enumWildcard'; inputName: string };
  semantic?: ParameterSemantic;
  queryWarnings?: QueryWarning[];
  queryChecks?: Array<'unique' | 'single' | 'integerText' | 'suffix' | 'suffixCsv'>;
  checks?: Array<'uuid' | 'ipv4' | 'uuidCsv' | 'mac' | 'ratings' | 'country'>;
  reference?: ObjectReference;
  slot?: import('./numbered-slots').NumberedSlot;
  schema: {
    type?: string | string[];
    enum?: unknown[];
    minimum?: number;
    maximum?: number;
    minLength?: number;
    maxLength?: number;
    items?: Parameter['schema'];
  };
}

export interface Operation {
  creationReference?: CreationReference;
  legacyIds?: string[];
  topicRules?: Record<string,string>;
  command?: import('./command-results').CommandContract;
  previewRedactions?: string[][];
  id: string;
  scope: string;
  resource: string;
  name: string;
  method: string;
  path: string;
  requestPath?: string;
  description: string;
  parameters: Parameter[];
  hasBody: boolean;
  bodyRequired: boolean;
  contentTypes: string[];
  payload?: { type: string; required: string[] };
  api?: import('./api').ApiContract;
  selectionGuards?: SelectionGuard[];
  lookups?: Record<string, string>;
  bodyEditor?: BodyEditor;
}

/** Resource locators and legacy plain IDs share the same execution contract. */
export function locatorValue(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const locator = value as Record<string, unknown>;
    if (locator.mode === 'credential') return '';
    if (typeof locator.value === 'string') return locator.value.trim();
  }
  return '';
}

export interface Catalog {
  version: string;
  clouds: Array<{ name: string; host: string }>;
  operations: Operation[];
}

function parseJson(value: unknown, label: string): unknown {
  if (typeof value !== 'string') return value;
  return parseInput(value, `${label} must be valid JSON`);
}

export function resolveOperation(catalog: Catalog, scope: string, resource: string, id: string): Operation {
  const operation = catalog.operations.find((o) => o.id === id || o.legacyIds?.includes(id));
  if (!operation || operation.scope !== scope || operation.resource !== resource) {
    throw new Error('Choose a Resource and Operation belonging to the selected Scope');
  }
  return operation;
}

export function credentialContext(catalog: Catalog, credentials: Record<string, unknown>) {
  const cloud = credentials.cloud;
  if (typeof cloud !== 'string' || !catalog.clouds.some((c) => c.host === cloud)) throw new Error('Choose a documented Mist cloud in the credential');
  if (typeof credentials.token !== 'string' || !credentials.token.trim() || /\s/.test(credentials.token)) {
    throw new Error('Set an API token without whitespace or the Token prefix in the Mist credential');
  }
  if (credentials.orgId !== undefined && typeof credentials.orgId !== 'string') throw new Error('Credential Organization ID must be text');
  return { cloud, orgId: typeof credentials.orgId === 'string' ? credentials.orgId.trim() : '' };
}

const parameterPatterns = {
  mac: { pattern:/^[0-9a-fA-F]{12}$/, expected:'a MAC address with 12 hexadecimal digits' },
  ratings: { pattern:/^[1-5](,[1-5])*$/, expected:'one or more ratings from 1 to 5 separated by commas' },
  country: { pattern:/^[a-zA-Z]{2}$/, expected:'a two-letter country code' },
};

function validateParameter(value: unknown, parameter: Parameter): void {
  const schema = parameter.schema;
  const type = Array.isArray(schema.type) ? schema.type.find((t) => t !== 'null') : schema.type;
  const label = `${parameter.in} parameter ${parameter.name}`;
  if (parameter.required && (value === undefined || value === null || value === '')) throw new Error(`Enter a value for ${label}`);
  if (schema.enum && !schema.enum.includes(value)) throw new Error(`Choose a documented value for ${label}`);
  if (type === 'string') {
    if (typeof value !== 'string') throw new Error(`${label} must be text`);
    for (const check of parameter.queryChecks ?? []) {
      if (check === 'single' && value.includes(',')) throw new Error(`${label} accepts only one value. Remove commas`);
      if (check === 'integerText' && !/^-?\d+(,-?\d+)*$/.test(value)) {
        throw new Error(`${label} must contain one integer or comma-separated integers without empty entries`);
      }
      if (check === 'suffix' || check === 'suffixCsv') {
        const parts = check === 'suffixCsv' ? value.split(',') : [value];
        if (parts.some(part => /^\*[^*]+$/.test(part))) {
          throw new Error(`${label} does not support suffix-only wildcards. Use prefix* or *contains*`);
        }
      }
    }
    for (const check of parameter.checks ?? []) {
      if (check === 'uuid' || check === 'ipv4') {
        if (!validPayloadFormat(value, check)) throw new Error(`${label} must be a valid ${check === 'uuid' ? 'UUID' : 'IPv4 address'}`);
      } else if (check === 'uuidCsv') {
        if (!value.split(',').every(part => validPayloadFormat(part, 'uuid'))) throw new Error(`${label} must contain comma-separated UUIDs without empty entries`);
      } else {
        const rule = parameterPatterns[check];
        if (!rule.pattern.test(value)) throw new Error(`${label} must be ${rule.expected}`);
      }
    }
    if (schema.minLength !== undefined && value.length < schema.minLength) throw new Error(`${label} is shorter than the OAS minimum length`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) throw new Error(`${label} exceeds the OAS maximum length`);
  }
  if (type === 'boolean' && typeof value !== 'boolean') throw new Error(`${label} must be true or false`);
  if (type === 'integer' || type === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value) || (type === 'integer' && !Number.isInteger(value))) throw new Error(`${label} must be ${type === 'integer' ? 'an integer' : 'a number'}`);
    if (schema.minimum !== undefined && value < schema.minimum) throw new Error(`${label} must be at least ${schema.minimum}`);
    if (schema.maximum !== undefined && value > schema.maximum) throw new Error(`${label} must be at most ${schema.maximum}`);
  }
  if (type === 'array') {
    if (!Array.isArray(value)) throw new Error(`${label} must be a list`);
    if (schema.items) for (const item of value) validateParameter(item, {
      ...parameter, checks: undefined, queryChecks: undefined, required: false, schema: schema.items,
    });
    if (parameter.queryChecks?.includes('unique') && new Set(value).size !== value.length) {
      throw new Error(`${label} must contain unique values. Remove duplicate entries`);
    }
  }
}

function serializeCsv(parameter: Parameter, value: unknown): string {
  const label = 'Query.' + parameter.name;
  if (!Array.isArray(value) || !value.length) throw new Error(`${label} needs at least one entry. Remove the field to omit it`);
  if (parameter.csv?.kind === 'enumWildcard' && value.includes('*')) {
    if (value.length !== 1) throw new Error(`${label} requires All Fields (*) to be selected by itself`);
    return '*';
  }
  for (const entry of value) {
    if (parameter.csv?.kind === 'integer' && !Number.isSafeInteger(entry)) {
      throw new Error(`${label} requires a list of safe integers`);
    }
    validateParameter(entry, parameter);
  }
  return value.join(',');
}

// The transport plan must never be returned as Preview output.
export function buildRequest(catalog: Catalog, parameters: Record<string, unknown>, credentials: Record<string, unknown>) {
  const operation = resolveOperation(catalog, String(parameters.scope), String(parameters.resource), String(parameters.operation));
  const { cloud: host, orgId } = credentialContext(catalog, credentials);
  checkSelections(operation, parameters, credentials);
  const pathValues: Record<string,unknown> = Object.create(null);
  const path = (operation.requestPath ?? operation.path).replace(/\{([^}]+)\}/g, (_, name: string) => {
    const parameter = operation.parameters.find(p => p.in === 'path' && p.name === name);
    const input = 'path_' + name;
    let value = parameters[input];
    const choice = parameters[input + '_slot'] ?? 'manual';
    if (parameter?.slot && choice !== 'manual') {
      const selected = choice === 'inspect' && parameter.slot.detail ? locatorValue(parameters[input + '_checked']) : choice;
      value = parameter.slot.values.find(n => String(n) === selected);
      if (value === undefined) throw new Error('Choose a valid slot for ' + name);
    }
    if (operation.lookups?.[name] || name === 'org_id' || name === 'site_id') value = locatorValue(value);
    if (name === 'org_id' && (value === undefined || value === null || (typeof value === 'string' && !value.trim()))) value = orgId;
    if (value === undefined || value === null || (typeof value === 'string' && !value.trim())) throw new Error(`Enter a value for path parameter ${name}${name === 'org_id' ? ' or set Organization ID in the credential' : ''}`);
    if (parameter) validateParameter(value, parameter);
    if (['.', '..'].includes(String(value).trim())) throw new Error(`Invalid path segment for ${name}`);
    pathValues[name] = value;
    return encodeURIComponent(String(value));
  });
  const rawFilters = parameters.queryParameters === undefined ? {} : parameters.queryParameters;
  if (rawFilters === null || typeof rawFilters !== 'object' || Array.isArray(rawFilters)) throw new Error('Choose Query Parameters using Add Query Parameter');
  const selected = operation.api?.timeRange
    ? timeFilters(rawFilters as Record<string, unknown>, key => parameters[key]) : rawFilters;
  const queryDefinitions = operation.parameters.filter((p) => p.in === 'query');
  const entries: Array<[string, unknown]> = [];
  const names = new Set<string>();
  for (const [name, value] of Object.entries(selected)) {
    const parameter = queryDefinitions.find((p) => (p.name === name || p.reference?.inputName === name || p.csv?.inputName === name) && !p.required);
    if (!parameter) throw new Error(`Remove unsupported query parameter ${name} for the selected operation`);
    if (names.has(parameter.name) && parameter.csv) throw new Error(`Query.${parameter.name}: choose either the single value or Multiple Values`);
    if (names.has(parameter.name)) throw new Error(`Query.${parameter.name}: choose either the searchable selector or the raw ID input, not both`);
    names.add(parameter.name);
    if (parameter.csv?.inputName === name) {
      entries.push([parameter.name, serializeCsv(parameter, value)]);
      continue;
    }
    const variant = parameter.reference?.variant;
    if (variant && name === parameter.reference?.inputName && Object.hasOwn(selected, variant.key) &&
        (selected as Record<string, unknown>)[variant.key] !== variant.value) {
      throw new Error(`Query.${parameter.name}: select ${variant.key}=${variant.value} first`);
    }
    const branch = parameter.reference?.branch;
    if (branch && name === parameter.reference?.inputName && !branch.values.includes((selected as Record<string, string>)[branch.field])) {
      throw new Error(`Query.${parameter.name}: choose ${branch.field} first (${branch.values.join(', ')})`);
    }
    const resolved = parameter.reference?.inputName === name ? resolveReferenceValue(parameter.reference, value, `Query.${parameter.name}`) : value;
    validateParameter(resolved, parameter);
    entries.push([parameter.name, resolved]);
  }
  for (const parameter of queryDefinitions.filter((p) => p.required)) {
    const raw = 'query_' + parameter.name;
    const ref = parameter.reference;
    const selected = ref && Object.hasOwn(parameters, ref.inputName);
    if (selected && Object.hasOwn(parameters, raw)) throw new Error(`Query.${parameter.name}: choose either the searchable selector or the raw ID input, not both`);
    const value = selected ? resolveReferenceValue(ref, parameters[ref.inputName], 'Query.' + parameter.name) : parameters[raw];
    validateParameter(value, parameter);
    entries.push([parameter.name, value]);
  }
  const query = Object.fromEntries(entries);
  const semanticWarnings = validateSemantics(operation.parameters, pathValues, query);
  if (operation.bodyEditor && parameters.bodyMode !== undefined && !['json', 'fields'].includes(String(parameters.bodyMode))) throw new Error('Choose Simplified or Raw JSON for Specify Body');
  if (operation.contentTypes.length > 1 && parameters.bodyMode === 'fields' && String(parameters.binaryField ?? '').trim()) {
    throw new Error('Choose Raw JSON for a multipart upload or clear Input Binary Field to use Simplified');
  }
  const editor = operation.bodyEditor && activeEditor(operation.bodyEditor,parameters);
  let body:unknown;
  if (operation.hasBody) {
    if (editor && parameters.bodyMode === 'fields') {
      const collection = editor.collection;
      const fields = parameters[collection];
      const saved = operation.topicRules && fields && typeof fields === 'object' && !Array.isArray(fields)
        ? topicBody(fields,operation.topicRules,true) : fields;
      body = buildBodyFromFields(editor,{ ...parameters,[collection]:saved });
    } else {
      body = parseJson(parameters.body === undefined ? '{}' : parameters.body, 'Body');
      if (operation.topicRules) body = topicBody(body,operation.topicRules);
    }
  }
  const binaryField = operation.api?.formFields ? String(parameters.binaryField ?? (operation.contentTypes.includes('application/json') ? '' : 'data')).trim() : '';
  if (binaryField) {
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Multipart fields must be a JSON object');
    for (const name of Object.keys(body)) {
      if (name === 'file' || !operation.api?.formFields?.includes(name)) throw new Error('Use Input Binary Field for file and only documented multipart fields in Body');
    }
    for (const name of operation.api?.formRequired ?? []) {
      if (name !== 'file' && !Object.hasOwn(body, name)) throw new Error(`Missing multipart field ${name}`);
    }
  } else if (operation.api?.formFields && !operation.contentTypes.includes('application/json')) {
    throw new Error('Set Input Binary Field for this upload');
  } else if (operation.hasBody && operation.payload) {
    const type = operation.payload.type;
    if (type === 'object' && (body === null || typeof body !== 'object' || Array.isArray(body))) throw new Error('Body must be a JSON object for this operation');
    if (type === 'array' && !Array.isArray(body)) throw new Error('Body must be a JSON array for this operation');
    for (const name of operation.payload.required) {
      if (body === null || typeof body !== 'object' || !Object.hasOwn(body, name)) throw new Error(`Body is missing required field ${name}; see Payload Guidance`);
    }
  }
  const missing = new Set<string>();
  if (operation.hasBody) {
    const media = binaryField ? 'multipart/form-data' : 'application/json';
    const schemas = contracts as unknown as Record<string, Record<string, BodySchema>>;
    const schema = schemas[operation.id]?.[media];
    if (!schema) throw new Error('Missing structural payload contract for ' + operation.id);
    const selected = editor?.root === 'variant' && parameters.bodyMode === 'fields'
      ? editor.fields.findIndex(field => Object.hasOwn(parameters[editor.collection] as object, field.name))
      : undefined;
    validateBodyValue(body, schema, 'Body', 0, selected, missing);
  }
  if (missing.size && operation.method !== 'PUT') throw new Error([...missing].join('. '));
  const warnings = [
    ...creationWarnings(operation.creationReference, body),
    ...queryWarnings(queryDefinitions, query),
    ...semanticWarnings,
    ...[...missing].map(message => message + '. Verify the saved value or include it in this update.'),
  ].map(message => redacted(message, credentials.token));
  return { ...(warnings.length && { warnings }), method: operation.method, url: `https://${host}${path}`, query, ...(operation.hasBody ? { body } : {}), ...(binaryField ? { binaryField } : {}) };
}

export function createPreview(catalog: Catalog, parameters: Record<string, unknown>, credentials: Record<string, unknown>) {
  const operation = resolveOperation(catalog, String(parameters.scope), String(parameters.resource), String(parameters.operation));
  const plan = buildRequest(catalog,parameters,credentials);
  const rules = operation.previewRedactions ?? [];
  const visible = (name:string, value:unknown) => previewValue(value,rules.filter(r => r[0] === name).map(r => r.slice(1)),credentials.token);
  return {
    ...(plan.warnings && { warnings: plan.warnings }),
    previewOnly: true,
    sentToMist: false,
    authentication: { type: operation.api?.previewOnly ? 'previewOnly' : 'apiToken', token: '[REDACTED]', upstreamValidated: false },
    oasVersion: catalog.version,
    scope: operation.scope,
    resource: operation.resource,
    operationId: operation.id,
    request: { method:plan.method, url:previewUrl(plan.url,operation.requestPath ?? operation.path,rules,credentials.token),
      query:visible('query',plan.query) as Record<string,unknown>,
      ...(operation.hasBody ? { body:visible('body',plan.body) } : {}),
      ...(plan.binaryField ? { binaryField:redacted(plan.binaryField,credentials.token) } : {}) },
    supportedContentTypes: operation.contentTypes,
    parameters: operation.parameters.map(({ name, in: location, required, description }) => ({ name, location, required, description })),
    note: 'Request preview only. Recognized sensitive values are redacted. Credentials are configured but not verified with Mist. No HTTP call, full payload schema validation, or pagination is performed.',
  };
}
