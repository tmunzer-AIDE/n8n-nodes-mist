import { chainChoices, type PathChain } from './path-chains';
import { reviewedChoices, type ReviewedPath } from './reviewed-paths';
import { metricChoices, type MetricPlan } from './metric-paths';
import { pathChoices, type PathProjection } from './path-collections';
import { timeFilters } from './time-range';
import type { ICredentialDataDecryptedObject, INodeListSearchResult } from 'n8n-workflow';
import catalog from '../nodes/Mist/generated/catalog.json';
import { credentialContext, locatorValue } from './preview';
import { executeRead, requestJson, type HttpRequest } from './api';

const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

export interface ResourceLookup {
  lookupId: string;
  kind: string;
  parameter: string;
  assignmentSources?: string[];
  projection?: PathProjection;
  reviewed?: ReviewedPath;
  chain?: PathChain;
  metricPlan?: MetricPlan;
  parents: string[];
  operationId?: string;
  path?: string;
  identifier?: string;
  labels?: string[];
  pagination?: string;
  response?: string;
  filterType?: string;
  dictionary?: boolean;
  where?: Record<string, string>;
  modelFilter?: { operationId: string; path: string; capability: string };
  collection?: string;
  existingOnly?: boolean;
  eligibility?: { mode: string; scope?: string; role?: string };
  interfaces?: { mode: string; type?: string; input: string; controls?: string[]; list?: string; detail: string };
  observed?: { timeRange?: boolean; assignment?: boolean; steps?: AssignmentStep[]; partialMac?: boolean; flatten?: boolean; numeric?: boolean;
    variant?: { key: string; value: string }; pair?: { key: string; collection: string }; inputs: string[]; filters: string[]; local?: string[]; pathFilters?: { input: string; key: string; pattern: string }[]; firstPage: boolean; limit: number };
  dependent?: { parent: string; driver: string; value: string; container?: string; when: string;
    then: string; otherwise: string; fallback: boolean; excludeParentWhen?: string };
  branch?: { field: string; cases: Record<string, string>; inputs: string[] };
  assignment?: { fieldPath: string; steps: AssignmentStep[]; detail: boolean;
    variant?: { key: string; value: string } };
  existing?: { collection: string; field: string; scope: string; multiple: boolean };
  plan?: { mode: string; bridge?: string; parent: string; inputs?: string[]; read?: string; target?: string; byName?: boolean };
}

export function organizationId(value: unknown, credentials: ICredentialDataDecryptedObject): string {
  return locatorValue(value) || credentialContext(catalog, credentials).orgId;
}

/** Privilege and organization reads always use the current credential. */
export async function searchOrganizations(http: HttpRequest, credentials: ICredentialDataDecryptedObject, filter = ''): Promise<INodeListSearchResult> {
  const { cloud, orgId } = credentialContext(catalog, credentials);
  let organizations: Array<{ id: string; name: string }>;
  if (orgId) {
    const { body } = await requestJson(http, credentials, { method: 'GET', url: `https://${cloud}/api/v1/orgs/${encodeURIComponent(orgId)}`, query: {} });
    if (!object(body) || body.id !== orgId || typeof body.name !== 'string') throw new Error('Mist returned invalid organization details');
    organizations = [{ id: orgId, name: body.name }];
  } else {
    const { body } = await requestJson(http, credentials, { method: 'GET', url: `https://${cloud}/api/v1/self`, query: {} });
    if (!object(body) || !Array.isArray(body.privileges)) throw new Error('Mist returned no usable privilege list. Enter an organization ID or set it in the credential.');
    const unique = new Map<string, string>();
    for (const privilege of body.privileges) {
      if (!object(privilege) || typeof privilege.org_id !== 'string' || !privilege.org_id) continue;
      const name = typeof privilege.org_name === 'string' ? privilege.org_name : privilege.scope === 'org' && typeof privilege.name === 'string' ? privilege.name : privilege.org_id;
      unique.set(privilege.org_id, name);
    }
    organizations = [...unique].map(([id, name]) => ({ id, name }));
    if (!organizations.length) throw new Error('No organizations were listed by this token. MSP/group-only grants may require an explicit organization ID.');
  }
  const search = filter.toLowerCase();
  return { results: organizations.filter(org => `${org.name} ${org.id}`.toLowerCase().includes(search)).sort((a, b) => a.name.localeCompare(b.name)).map(org => ({ name: org.name, value: org.id, description: org.id })) };
}

export async function searchSites(http: HttpRequest, credentials: ICredentialDataDecryptedObject, parent: unknown, filter = ''): Promise<INodeListSearchResult> {
  const { cloud } = credentialContext(catalog, credentials);
  const orgId = organizationId(parent, credentials);
  if (!orgId) throw new Error('Select an organization for the site lookup, or set Organization ID in the credential. You can also enter the Site ID directly.');
  const { records } = await executeRead(http, credentials, {
    method: 'GET', url: `https://${cloud}/api/v1/orgs/${encodeURIComponent(orgId)}/sites`, query: {},
  }, { response: 'array', pagination: 'page' }, { returnAll: true });
  const search = filter.toLowerCase();
  return { results: records.map(site => {
    if (typeof site.id !== 'string' || typeof site.name !== 'string') throw new Error('Mist returned invalid site details');
    if (site.org_id !== undefined && site.org_id !== orgId) throw new Error('Mist returned a site outside the lookup organization');
    return { name: site.name, value: site.id, description: site.id };
  }).filter(site => `${site.name} ${site.value}`.toLowerCase().includes(search)).sort((a, b) => a.name.localeCompare(b.name)) };
}

/** References follow the action's parent, resolving a site's actual organization when needed. */
export async function searchObjectReference(
  http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  context: string, parent: unknown, filter = '', get?: (key: string) => unknown,
): Promise<INodeListSearchResult> {
  if (definition.kind === 'destination') {
    if (!catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated destination lookup');
    return searchDestinations(http, credentials, definition, parent, filter);
  }
  if (definition.kind === 'observed') {
    if (!get || !catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated observed lookup');
    if (definition.interfaces) return searchInterfaces(http, credentials, definition, parent, get, filter);
    return searchObserved(http, credentials, definition, parent, get, filter);
  }
  if (definition.kind === 'dependent') {
    if (!get || !catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated dependent lookup');
    return searchDependent(http, credentials, definition, parent, get, filter);
  }
  if (definition.kind === 'conditional') {
    const branch = definition.branch;
    if (!get || !branch || !catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated conditional lookup');
    const active = branch.inputs.length > 1 && get('executionMode') === 'request' ? branch.inputs[1] : branch.inputs[0];
    const fields = get(active);
    const value = object(fields) && fields[branch.field];
    if (typeof value !== 'string' || !Object.hasOwn(branch.cases, value)) throw new Error('Choose ' + branch.field + ' first: ' + Object.keys(branch.cases).join(', '));
    const target = (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === branch.cases[value]);
    if (target?.kind !== 'collection' || target.parents[0] !== definition.parents[0]) throw new Error('Invalid scoped lookup');
    return searchObjectReference(http, credentials, target, context, parent, filter);
  }
  if (context === 'existing') {
    if (!get || !catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated existing-value lookup');
    if (definition.kind === 'pathId' || definition.kind === 'currentScalar') {
      const ids = new Map(definition.parents.map(key => {
        const input = get('path_' + key);
        const id = key === 'org_id' ? organizationId(input, credentials) : locatorValue(input);
        if (!id || id === '.' || id === '..') throw new Error('Enter the action path IDs first.');
        return [key, id] as const;
      }));
      let values: unknown[] = [ids.get(definition.parameter)];
      if (definition.kind === 'currentScalar') {
        const { cloud } = credentialContext(catalog, credentials);
        const path = definition.path!.replace(/\{([^}]+)\}/g, (_, key) => encodeURIComponent(ids.get(key)!));
        const { body } = await requestJson(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query: {} });
        const target = definition.assignment?.detail === false ? undefined : definition.parents.at(-1);
        if (!object(body) || definition.parents.some(key => body[key === target ? 'id' : key] !== ids.get(key))) {
          throw new Error('Cannot verify the selected object and its scope. Enter the ID directly.');
        }
        const variant = definition.assignment?.variant;
        if (variant && body[variant.key] !== variant.value) return { results: [] };
        values = assignedValues(body, definition.assignment?.steps, definition.parameter);
      }
      const choices = new Set(values.filter((v): v is string =>
        typeof v === 'string' && !!v.trim() && v.toLowerCase().includes(filter.toLowerCase())));
      return { results: [...choices].sort().map(value => ({ value, name: value })) };
    }
    if (!definition.existing || !definition.path) {
      throw new Error('Choose a generated existing-value lookup');
    }
    const { cloud } = credentialContext(catalog, credentials);
    const path = definition.path.replace(/\{([^}]+)\}/g, (_, key) => {
      const value = locatorValue(get('path_' + key));
      if (!value || ['.', '..'].includes(value)) throw new Error('Select the action parent first.');
      return encodeURIComponent(value);
    });
    const { body } = await requestJson(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query: {} });
    const { collection, field, scope, multiple } = definition.existing;
    const rows = object(body) ? body[collection] : undefined;
    if (!Array.isArray(rows)) throw new Error('Mist returned no usable assignment list. Enter IDs directly.');
    const choices = new Map<string, string>();
    for (const row of rows) {
      if (!object(row) || row.scope !== scope || !Object.hasOwn(row, field)) continue;
      const raw = row[field];
      if (multiple ? !Array.isArray(raw) : typeof raw !== 'string') continue;
      const ids = Array.isArray(raw) ? raw : [raw];
      // A single row label cannot identify each member of a group list.
      const label = ids.length === 1 && definition.labels?.map(key => row[key]).find(v => typeof v === 'string' && v.trim());
      for (const id of ids) {
        if (typeof id !== 'string' || !id.trim() || choices.has(id)) continue;
        choices.set(id, typeof label === 'string' ? label : id);
      }
    }
    const search = filter.toLowerCase();
    return { results: [...choices].filter(([id, name]) => (name + ' ' + id).toLowerCase().includes(search))
      .map(([value, name]) => ({ value, name, description: value })).sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
  }
  if (definition.kind === 'resolved' || definition.kind === 'statistics') {
    if (!get || !catalog.resourceLookups.includes(definition as typeof catalog.resourceLookups[number])) throw new Error('Choose a generated parent lookup');
    return resolveParent(http, credentials, definition, parent, get, filter);
  }
  if (context === 'pathMsp') {
    const mspId = locatorValue(parent);
    if (!mspId) throw new Error('Select an MSP before loading this resource list, or enter IDs directly.');
    return searchResource(http, credentials, definition, { msp_id: mspId }, filter);
  }
  if (context === 'pathSite') {
    const siteId = locatorValue(parent);
    if (!siteId) throw new Error('Select a site before loading this resource list, or enter IDs directly.');
    return searchResource(http, credentials, definition, { site_id: siteId }, filter);
  }
  let orgId: string;
  if (context === 'pathOrganization') orgId = organizationId(parent, credentials);
  else if (context === 'siteOrganization') {
    const siteId = locatorValue(parent);
    if (!siteId) throw new Error('Select a site before loading this resource list, or enter IDs directly.');
    const { cloud } = credentialContext(catalog, credentials);
    const { body } = await requestJson(http, credentials, { method: 'GET', url: `https://${cloud}/api/v1/sites/${encodeURIComponent(siteId)}`, query: {} });
    if (!object(body) || body.id !== siteId || typeof body.org_id !== 'string' || !body.org_id.trim()) throw new Error('Mist returned no usable organization for the selected site. Enter resource IDs directly.');
    orgId = body.org_id;
  } else throw new Error('Choose a reviewed object reference context');
  if (!orgId) throw new Error('Select an organization or set Organization ID in the credential before loading this resource list.');
  return searchResource(http, credentials, definition, { org_id: orgId }, filter);
}

export async function searchMsps(http: HttpRequest, credentials: ICredentialDataDecryptedObject, filter = ''): Promise<INodeListSearchResult> {
  const { cloud } = credentialContext(catalog, credentials);
  const { body } = await requestJson(http, credentials, { method: 'GET', url: `https://${cloud}/api/v1/self`, query: {} });
  if (!object(body) || !Array.isArray(body.privileges)) throw new Error('Mist returned no usable privilege list. Enter an MSP ID directly.');
  const msps = new Map<string, string>();
  for (const privilege of body.privileges) {
    if (!object(privilege) || privilege.scope !== 'msp' || typeof privilege.msp_id !== 'string') continue;
    msps.set(privilege.msp_id, typeof privilege.name === 'string' ? privilege.name : typeof privilege.msp_name === 'string' ? privilege.msp_name : privilege.msp_id);
  }
  return { results: [...msps].filter(([id, name]) => `${id} ${name}`.toLowerCase().includes(filter.toLowerCase())).map(([id, name]) => ({ name, value: id, description: id })) };
}

/** Discover through generated collection contracts; return only safe identity/display fields. */
export async function searchResource(
  http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  parents: Record<string, unknown>, filter = '', until?: string,
): Promise<INodeListSearchResult> {
  if (definition.kind === 'organizations') return searchOrganizations(http, credentials, filter);
  if (definition.kind === 'msps') return searchMsps(http, credentials, filter);
  const registered = (catalog.resourceLookups as ResourceLookup[]).find(lookup => lookup.lookupId === definition.lookupId);
  if (!registered || JSON.stringify(registered) !== JSON.stringify(definition)) throw new Error('Choose a generated resource lookup');
  const { cloud, orgId } = credentialContext(catalog, credentials);
  if (definition.chain) {
    const root = definition.parents[0];
    const value = locatorValue(parents[root]) || (root === 'org_id' ? orgId : '');
    return chainChoices(http, credentials, cloud, definition.chain, root, value, parents, filter, until);
  }
  if (definition.reviewed) return reviewedChoices(http, credentials, cloud, orgId, definition.parents[0], definition.reviewed, parents, filter);
  if (definition.kind === 'assignmentPath' && definition.assignmentSources?.length) {
    const root = definition.parents[0];
    const choices = new Map<string, string>();
    for (const key of definition.assignmentSources) {
      const source = (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === key);
      if (!source?.observed?.assignment || source.identifier !== definition.parameter || source.parents[0] !== root)
        throw new Error('Missing scoped assignment source');
      const list = await searchObserved(http, credentials, source, parents[root], () => undefined, filter);
      for (const row of list.results) {
        const id = String(row.value);
        if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) continue;
        const identity = id.toLowerCase();
        if (!choices.has(identity) || choices.get(identity) === identity) choices.set(identity, row.name.slice(0, 180));
      }
    }
    return { results: [...choices].map(([value,name]) => ({ value, name, description: value }))
      .sort((a,b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)).slice(0,500) };
  }
  if (definition.kind === 'metricPath' && definition.metricPlan) {
    return metricChoices(http, credentials, cloud, definition, parents, filter, key => {
      const client = (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === key);
      if (client?.projection?.format !== 'mac') throw new Error('Missing client scope contract');
      return searchResource(http, credentials, client, { site_id: parents.site_id });
    });
  }
  if (!(definition.kind === 'collection' && definition.identifier || definition.kind === 'pathCollection' && definition.projection) ||
      !definition.path) throw new Error('Choose a generated resource lookup');
  const resolved: Record<string, string> = {};
  if (definition.parents.includes('site_id') && parents.org_id) resolved.org_id = locatorValue(parents.org_id);
  const path = definition.path.replace(/\{([^}]+)\}/g, (_match, name: string) => {
    const value = locatorValue(parents[name]) || (name === 'org_id' ? orgId : '');
    if (!value) throw new Error(`Select ${name.replace(/_/g, ' ')} before loading this list, or enter the resource ID directly.`);
    if (value === '.' || value === '..') throw new Error('Invalid lookup parent');
    resolved[name] = value;
    return encodeURIComponent(value);
  });
  if (definition.projection) {
    const { records, pages } = await executeRead(http, credentials, {
      method: 'GET', url: 'https://' + cloud + path, query: definition.projection.fixed,
    }, { operationId: definition.operationId, response: definition.response!, pagination: definition.pagination,
      allowValues: definition.projection.nested }, { limit: 500, fullResponse: true });
    for (const { body } of pages) {
      if (definition.projection.nested && (!Array.isArray(body) || !body.every(Array.isArray)))
        throw new Error('Mist returned an invalid lookup collection');
      if (object(body) && Object.entries(resolved).some(([key,id]) => body[key] !== undefined && body[key] !== id))
        throw new Error('Mist returned a collection outside the selected parent scope');
    }
    return pathChoices(definition, resolved, records, filter);
  }
  const models = new Map<string, boolean>();
  if (definition.modelFilter) {
    const { path: modelPath, capability } = definition.modelFilter;
    const { records } = await executeRead(http, credentials, {
      method: 'GET', url: 'https://' + cloud + modelPath, query: {},
    }, { response: 'array' }, { returnAll: true });
    for (const row of records) {
      if (row.type !== definition.filterType || typeof row.model !== 'string' || !row.model.trim()) continue;
      // Conflicting capabilities for a model must never grant eligibility.
      models.set(row.model, row[capability] === true && models.get(row.model) !== false);
    }
    if (![...models.values()].includes(true)) return { results: [] };
  }
  const { records } = await executeRead(http, credentials, { method: 'GET', url: `https://${cloud}${path}`,
    query: definition.filterType ? { type: definition.filterType } : {},
  }, { response: definition.response ?? 'array', ...(definition.pagination ? { pagination: definition.pagination } : {}) }, { returnAll: true });
  let rows: unknown = records;
  if (definition.collection) {
    rows = records[0];
    for (const key of definition.collection.split('.')) {
      if (!object(rows)) throw new Error('Mist returned an invalid resource collection');
      for (const parent of definition.parents) {
        if (rows[parent] !== undefined && rows[parent] !== resolved[parent]) throw new Error('Mist returned a resource outside the selected parent scope');
      }
      if (definition.existingOnly && rows[key] === undefined) return { results: [] };
      rows = rows[key];
    }
  }
  if (!Array.isArray(rows) || !rows.every(object)) throw new Error('Mist returned an invalid resource collection');
  const scopedRows = definition.dictionary ? rows.filter(record => {
    if (definition.parents.some(key => record[key] !== resolved[key])) throw new Error('Cannot verify the dictionary key scope');
    return Object.entries(definition.where ?? {}).every(([key, value]) => record[key] === value);
  }) : rows;
  const eligible = definition.modelFilter ? scopedRows.filter(record => {
    if (definition.parents.some(key => record[key] !== resolved[key])) throw new Error('Cannot verify the device organization');
    return record.type === definition.filterType && typeof record.model === 'string' && models.get(record.model) === true;
  }) : scopedRows;
  const choices = eligible.map(record => {
    for (const parent of ['org_id', 'site_id', 'msp_id']) {
      if (resolved[parent] && record[parent] !== undefined && record[parent] !== resolved[parent]) throw new Error('Mist returned a resource outside the selected parent scope');
    }
    if (definition.filterType && record.type !== definition.filterType) throw new Error('Mist returned an unexpected device type for the filtered list');
    const identifier = record[definition.identifier!];
    if (typeof identifier !== 'string' || !identifier) throw new Error(`Mist returned a resource without the expected ${definition.identifier}. Enter its ID directly.`);
    const details = (definition.labels ?? []).flatMap(field => {
      const label = record[field];
      if (definition.existingOnly && Array.isArray(label) && label.every(value => typeof value === 'string')) return [label.join(', ')];
      return typeof label === 'string' && label ? [label] : [];
    });
    const name = details[0] || identifier;
    // No configuration bodies, PSKs, API keys, cookies or webhook secrets in lookup output.
    return { name, value: identifier, description: [...new Set([...details.slice(1), ...(name === identifier && details.length > 1 ? [] : [identifier])])].join(' · ') };
  });
  const search = filter.toLowerCase();
  const unique = definition.dictionary || definition.collection || definition.modelFilter ? [...new Map(choices.map(choice => [choice.value, choice])).values()] : choices;
  return { results: unique.filter(choice => `${choice.name} ${choice.value} ${choice.description}`.toLowerCase().includes(search)).sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
}

// Called exclusively by the opt-in list methods. Parent values never enter the action payload.
async function resolveParent(http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  selected: unknown, get: (name: string) => unknown, filter: string): Promise<INodeListSearchResult> {
  const plan = definition.plan!;
  const root = definition.parents[0];
  const id = root === 'org_id' ? organizationId(selected, credentials) : locatorValue(selected);
  if (!id) throw new Error('Select the action parent first or enter an ID directly.');
  const { cloud } = credentialContext(catalog, credentials);
  const read = async (values: Record<string, string>, template = plan.read!) => {
    const path = template.replace(/\{([^}]+)\}/g, (_, key) => {
      if (!values[key] || ['.', '..'].includes(values[key])) throw new Error('Select a valid parent first.');
      return encodeURIComponent(values[key]);
    });
    return (await requestJson(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query: {} })).body;
  };
  const invalid = () => new Error('Cannot verify a unique parent in the selected scope. Check the selection or enter an ID directly.');
  let value = id;
  if (plan.mode === 'lookup') {
    value = locatorValue(get('&lookupParent'));
    if (!value) throw new Error('Choose a lookup parent in this selection or enter an ID directly.');
    const row = await read({ [root]: id, [plan.parent]: value });
    if (!object(row) || row.id !== value || row[root] !== id) throw invalid();
    if (definition.kind === 'statistics') {
      if (!definition.path || !definition.identifier) throw invalid();
      const rows = await read({ [root]: id, [plan.parent]: value }, definition.path);
      if (!Array.isArray(rows)) throw new Error('Invalid statistics collection');
      const choices = new Map<string, string>();
      for (const record of rows) {
        if (!object(record)) throw new Error('Invalid statistics record');
        if (record[root] !== undefined && record[root] !== id) throw invalid();
        // Statistics may include observations without a known location.
        if (record[plan.parent] == null) continue;
        if (record[plan.parent] !== value) throw invalid();
        const key = record[definition.identifier];
        if (typeof key !== 'string' || !key.trim() || choices.has(key)) continue;
        const label = definition.labels?.map(k => record[k]).find(v => typeof v === 'string' && v.trim());
        choices.set(key, typeof label === 'string' ? label : key);
      }
      const search = filter.toLowerCase();
      return { results: [...choices].filter(([key, name]) => (name + ' ' + key).toLowerCase().includes(search))
        .map(([value, name]) => ({ name, value, description: value })).sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
    }
  } else if (plan.mode === 'owner' || plan.mode === 'detail') {
    const key = plan.inputs?.[0];
    const expected = key ? locatorValue(get(key)) : id;
    if (!expected) throw invalid();
    const row = await read({ [root]: id, ...(key && { [key.slice(5)]: expected }) });
    if (!object(row) || row.id !== expected || (key && row[root] !== id)) throw invalid();
    const owner = row[plan.parent];
    if (typeof owner !== 'string' || !owner.trim()) throw invalid();
    value = owner;
  } else if (plan.mode === 'name' || plan.mode === 'sibling') {
    const inputs = plan.inputs!;
    const input = get(inputs.length > 1 && get('executionMode') === 'request' ? inputs[1] : inputs[0]);
    let site = '', name = '';
    if (plan.mode === 'name') name = locatorValue(input);
    else {
      if (!object(input)) throw invalid();
      if (input.site_id !== undefined && input.site_id_selection !== undefined) throw invalid();
      site = locatorValue(input.site_id_selection ?? input.site_id);
      if (plan.byName) name = locatorValue(input.site_name);
    }
    if (!site && !name) throw invalid();
    const result = await read({ org_id: id, site_id: site });
    if (Array.isArray(result) && (plan.mode === 'name' || plan.byName)) {
      const rows = result.filter(row => object(row) && (!name || row.name === name) && (!site || row.id === site));
      if (rows.length !== 1 || typeof rows[0].id !== 'string' || !rows[0].id.trim() ||
        (rows[0].org_id !== undefined && rows[0].org_id !== id)) throw invalid();
      value = rows[0].id;
    } else {
      if (!site || !object(result) || result.id !== site || result.org_id !== id) throw invalid();
      value = site;
    }
  } else if (plan.mode !== 'selected') throw invalid();
  if (plan.target) {
    const target = (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === plan.target);
    if (!target || target.kind !== 'collection' || target.parents[0] !== plan.parent) throw invalid();
    return searchResource(http, credentials, target, { [root]: id, [plan.parent]: value }, filter);
  }
  const label = plan.parent === 'org_id' ? 'Organization' : 'MSP';
  const name = (plan.mode === 'selected' ? 'Selected ' : 'Owning ') + label;
  return { results: (name + ' ' + value).toLowerCase().includes(filter.toLowerCase()) ? [{ name, value, description: value }] : [] };
}

// Repeated controls always use siblings from the current row. A root collection
// can only supply values to a root selector, even if it contains a similar row.
async function searchDependent(http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  selected: unknown, get: (name: string) => unknown, filter: string): Promise<INodeListSearchResult> {
  const d = definition.dependent;
  if (!d || !definition.path || !definition.collection) throw new Error('Missing dependent collection contract');
  const form = d.container && get(d.container);
  const sibling = (key: string) => d.container ? (object(form) ? form[key] : undefined) : get('&' + key);
  const driver = sibling(d.driver);
  if (driver && driver !== d.value) throw new Error(`Choose ${d.value} for ${d.driver} before loading sessions.`);
  const raw = locatorValue(sibling(d.parent));
  const choice = locatorValue(sibling(d.parent + '_selection'));
  if (raw && choice) throw new Error(`Choose either the raw or searchable ${d.parent}.`);
  const id = raw || choice;
  const root = definition.parents[0];
  const scope = root === 'org_id' ? organizationId(selected, credentials) : locatorValue(selected);
  if (!scope || !id || [scope, id].some(v => v === '.' || v === '..')) throw new Error(`Select the action scope and ${d.parent} in this form or row first.`);
  const path = definition.path.replace(/\{([^}]+)\}/g, (_, key) => {
    if (key !== root && key !== d.parent) throw new Error('Invalid collection parent');
    return encodeURIComponent(key === root ? scope : id);
  });
  const { cloud } = credentialContext(catalog, credentials);
  const { body } = await requestJson(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query: {} });
  if (!object(body) || body.id !== id || body[root] !== scope) throw new Error('Mist returned a different parent or scope');
  if (d.excludeParentWhen && (body[d.excludeParentWhen] ?? false) !== false) throw new Error('This parent cannot be used for this selection.');
  const rows = body[definition.collection];
  if (rows === undefined) return { results: [] };
  if (!Array.isArray(rows)) throw new Error('Invalid dependent collection');
  const ids = new Set<string>();
  for (const row of rows) {
    if (!object(row)) continue;
    const flag = Object.hasOwn(row, d.when) ? row[d.when] : d.fallback;
    if (typeof flag !== 'boolean') continue;
    const value = row[flag ? d.then : d.otherwise];
    if (typeof value === 'string' && value.trim() && value.toLowerCase().includes(filter.toLowerCase())) ids.add(value.trim());
  }
  return { results: [...ids].sort().map(value => ({ name: value, value })) };
}

// Candidate discovery never authorizes an action or returns the account record.
async function searchDestinations(http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  selected: unknown, filter: string): Promise<INodeListSearchResult> {
  const policy = definition.eligibility;
  const root = definition.parents[0];
  const parent = root === 'org_id' ? organizationId(selected, credentials) : locatorValue(selected);
  if (!parent || ['.', '..'].includes(parent)) throw new Error('Choose the source before searching destinations.');
  if (!policy || !definition.path || !definition.identifier ||
      (policy.mode !== 'managed' && !(policy.mode === 'privileges' && policy.role && policy.scope && definition.collection))) {
    throw new Error('Missing destination lookup contract');
  }
  const { cloud } = credentialContext(catalog, credentials);
  const path = definition.path.replace('{' + root + '}', encodeURIComponent(parent));
  const { body } = await requestJson(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query: {} });
  const rows = definition.collection && object(body) ? body[definition.collection] : body;
  if (!Array.isArray(rows) || (definition.collection && !object(body))) throw new Error('Mist returned invalid destination data.');
  const choices = new Map<string, string>();
  for (const row of rows) {
    if (!object(row)) continue;
    if (policy.mode === 'privileges') {
      if (row.scope !== policy.scope || row.role !== policy.role) continue;
    } else if (row[root] !== parent) throw new Error('Cannot verify destination membership in the selected scope.');
    const id = row[definition.identifier];
    if (typeof id !== 'string' || !id.trim() || id.trim() !== id || choices.has(id)) continue;
    const label = definition.labels?.map(key => row[key]).find(value => typeof value === 'string' && value.trim());
    choices.set(id, typeof label === 'string' ? label : id);
  }
  if (policy.mode === 'privileges' && !choices.delete(parent)) return { results: [] };
  const search = filter.toLowerCase();
  return { results: [...choices].filter(([id, name]) => (name + ' ' + id).toLowerCase().includes(search))
    .map(([value, name]) => ({ name, value, description: value })).sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
}

type AssignmentStep = { key: string; array: boolean };

function assignedValues(record: Record<string, unknown>, steps: AssignmentStep[] = [], key: string): unknown[] {
  let rows: unknown[] = [record];
  for (const step of steps) {
    rows = rows.flatMap(row => {
      if (!object(row)) return [];
      const child = row[step.key];
      return step.array ? (Array.isArray(child) ? child : []) : object(child) ? [child] : [];
    });
  }
  return rows.filter(object).map(row => row[key]);
}

// Use only the active filter collection and the generated read contract. The
// selected ID, action paging and unrelated form data never enter discovery.
async function searchObserved(http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  selected: unknown, get: (name: string) => unknown, filter: string): Promise<INodeListSearchResult> {
  const plan = definition.observed;
  const root = definition.parents[0];
  const scope = root === 'org_id' ? organizationId(selected, credentials) : locatorValue(selected);
  if (!scope || scope === '.' || scope === '..') throw new Error('Select the action scope before searching observed values.');
  if (!plan || !definition.path || !definition.identifier) throw new Error('Missing observed lookup contract');
  const path = definition.path.replace('{' + root + '}', encodeURIComponent(scope));
  const active = get('executionMode') === 'request' && plan.inputs[1] ? plan.inputs[1] : plan.inputs[0];
  const rawFilters = active ? get(active) : undefined;
  const fields = plan.timeRange ? timeFilters(object(rawFilters) ? rawFilters : {}, get) : rawFilters;
  const query: Record<string, unknown> = {};
  if (object(fields)) {
    for (const key of plan.filters) {
      const value = fields[key];
      if ((typeof value === 'string' && value.trim()) || typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value))) query[key] = value;
    }
  }
  if (plan.variant) {
    const { key, value } = plan.variant;
    if (object(fields) && Object.hasOwn(fields, key) && fields[key] !== value) throw new Error('Select ' + key + '=' + value + ' first.');
    query[key] = value;
  }
  const normalize = (key: string, value: string) => key === 'mac' || key.endsWith('_mac') ? value.trim().replace(/[:.-]/g, '').toLowerCase() : value.trim();
  const checks: Array<(row: Record<string, unknown>) => boolean> = [];
  for (const key of plan.local ?? []) {
    const direct = object(fields) ? locatorValue(fields[key]) : '';
    const choice = object(fields) ? locatorValue(fields[key + '_selection']) : '';
    if (direct && choice) throw new Error('Use either the raw or searchable ' + key + ' filter.');
    let value = direct || choice;
    const binding = plan.pathFilters?.find(f => f.key === key);
    if (binding) {
      const required = locatorValue(get(binding.input));
      if (!required || !new RegExp(binding.pattern).test(required)) throw new Error('Enter a valid ' + binding.input.slice(5) + ' before loading this list.');
      if (value && normalize(key, value) !== normalize(key, required)) throw new Error('The ' + key + ' filter conflicts with the selected client.');
      query[key] = value = required;
    }
    if (!value) continue;
    if (plan.filters.includes(key)) query[key] = value;
    const allowed = new Set(value.split(',').map(v => normalize(key, v)).filter(Boolean));
    // Partial MAC filters are evaluated by the search operation.
    if (key === 'mac' && !binding && plan.partialMac && [...allowed].some(v => !/^[0-9a-f]{12}$/.test(v))) continue;
    checks.push(row => typeof row[key] === 'string' && allowed.has(normalize(key, row[key])));
  }
  if (!definition.pagination) {
    query.limit = plan.limit;
    if (plan.firstPage) query.page = 1;
  }
  const { cloud } = credentialContext(catalog, credentials);
  const { records } = await executeRead(http, credentials, { method: 'GET', url: 'https://' + cloud + path, query },
    { response: definition.response!, pagination: definition.pagination }, { limit: plan.limit });
  const choices = new Map<string, string>();
  const search = filter.toLowerCase();
  const pair = plan.pair;
  const deviceFilter = pair && query[pair.key];
  const devices = pair && typeof deviceFilter === 'string'
    ? new Set(deviceFilter.split(',').map(value => normalize(pair.key, value))) : undefined;
  for (const row of records.slice(0, plan.limit)) {
    if ((plan.assignment || row[root] !== undefined) && row[root] !== scope) throw new Error('Mist returned observations outside the selected scope');
    if (!checks.every(check => check(row))) continue;
    if (plan.variant && (plan.assignment || row[plan.variant.key] !== undefined) && row[plan.variant.key] !== plan.variant.value) continue;
    const raw = row[definition.identifier];
    let values = plan.assignment ? assignedValues(row, plan.steps, definition.identifier) : plan.flatten ? (Array.isArray(raw) ? raw : []) : [raw];
    if (pair && devices) {
      const pairs = row[pair.collection];
      if (!Array.isArray(pairs)) continue;
      values = pairs.flatMap(v => {
        if (!object(v)) return [];
        const mac = v[pair.key];
        return typeof mac === 'string' && devices.has(normalize(pair.key, mac)) ? [v[definition.identifier!]] : [];
      });
    }
    for (const entry of values) {
      const value = plan.numeric ? (Number.isSafeInteger(entry) ? String(entry) : undefined) : entry;
      if (typeof value !== 'string' || !value.trim() || value.includes(',')) continue;
      const id = value.trim();
      const label = definition.labels?.map(key => row[key]).find(value => typeof value === 'string' && value.trim());
      const name = typeof label === 'string' ? label : id;
      // Filter before deduplication so any object using a shared ID can match.
      if (!(name + ' ' + id).toLowerCase().includes(search)) continue;
      if (!choices.has(id) || choices.get(id) === id) choices.set(id, name);
    }
  }
  return { results: [...choices].map(([value, name]) => ({
    name: plan.assignment && name !== value ? value + ' · Used by ' + name : name, value, description: value,
  }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
}

// Interface suggestions are confined to one device, even when discovered by MAC.
async function searchInterfaces(http: HttpRequest, credentials: ICredentialDataDecryptedObject, definition: ResourceLookup,
  parent: unknown, get: (name: string) => unknown, filter: string): Promise<INodeListSearchResult> {
  const plan = definition.interfaces!;
  const site = locatorValue(parent);
  const target = locatorValue(get(plan.input));
  const valid = (value: string) => value && value !== '.' && value !== '..';
  const mac = (value: unknown) => typeof value === 'string' && /^[a-f0-9]{12}$/i.test(value) ? value.toLowerCase() : '';
  if (!valid(site) || !valid(target) || (plan.list && !mac(target))) throw new Error('Select the site and device first. Use a 12-digit device MAC for MAC paths.');
  const { cloud } = credentialContext(catalog, credentials);
  const url = (path: string) => 'https://' + cloud + path.replace('{site_id}', () => encodeURIComponent(site));
  const list = async (path: string, query: Record<string, unknown>, cursor = false) => {
    const { records } = await executeRead(http, credentials, { method: 'GET', url: url(path), query },
      cursor ? { response: 'results', pagination: 'next' } : { response: 'array', pagination: 'page' }, { limit: 500 });
    return records.slice(0, 500);
  };
  const names = new Set<string>();
  const add = (name: unknown) => {
    if (typeof name === 'string' && name.trim() && !/[\s,]/.test(name) && name.toLowerCase().includes(filter.toLowerCase())) names.add(name);
  };
  const choices = () => ({ results: [...names].sort().map(value => ({ name: value, value })) });
  const dictionary = (stat: unknown) => {
    if (object(stat)) for (const [key, record] of Object.entries(stat)) if (object(record)) add(key);
    return choices();
  };
  let id = target;
  let expected = plan.type;
  if (plan.list) {
    const edge = expected === 'mxedge';
    const rows = await list(plan.list, edge ? {} : { type: expected === 'switch' ? 'switch' : 'all' });
    const matches = rows.filter(row => mac(row.mac) === mac(target));
    if (!matches.length) return choices();
    const [row] = matches;
    if (matches.length !== 1 || row.site_id !== site || typeof row.id !== 'string' || !valid(row.id))
      throw new Error('Cannot uniquely verify this device MAC at the selected site.');
    if (edge) return dictionary(row.port_stat);
    if (typeof row.type !== 'string' || (expected !== 'device' && row.type !== expected)) return choices();
    expected = row.type;
    id = row.id;
  }
  const physical = plan.mode === 'insight' || plan.mode === 'mirror';
  const { body } = await requestJson(http, credentials, { method: 'GET',
    url: url(plan.detail).replace('{device_id}', () => encodeURIComponent(id)), query: physical ? { fields: 'ports' } : {} });
  if (!object(body) || body.site_id !== site || body.id !== id || (plan.list && mac(body.mac) !== mac(target)))
    throw new Error('Cannot verify interface ownership for this device and site.');
  if (expected && body.type !== expected) return choices();
  if (body.type === 'ap' && plan.mode === 'insight') return dictionary(body.port_stat);
  if (body.type !== 'switch' && body.type !== 'gateway') return choices();
  if (physical) {
    if (Array.isArray(body.ports)) for (const port of body.ports) if (object(port)) add(port.port_id);
    return choices();
  }
  const input = plan.controls?.length ? get(plan.controls[0]) : undefined;
  const fields = object(input) ? input : {};
  // The OAS does not map node0/node1 to primary/secondary statistics.
  if (body.type === 'gateway' && (body.is_ha === true || body.if2_stat != null ||
      (fields.node && fields.node !== body.node_name))) return choices();
  if (plan.mode === 'ospf') {
    const deviceMac = mac(body.mac);
    if (!deviceMac) return choices();
    const vrf = locatorValue(fields.vrf);
    const neighbor = locatorValue(fields.neighbor);
    const peers = await list(definition.path!, { mac: deviceMac, ...(vrf && { vrf_name: vrf }) }, true);
    for (const peer of peers) {
      if (peer.site_id === site && mac(peer.mac) === deviceMac && (!vrf || peer.vrf_name === vrf) &&
          (!neighbor || peer.neighbor === neighbor)) add(peer.port_id);
    }
  } else if (object(body.if_stat)) {
    for (const row of Object.values(body.if_stat)) if (object(row)) add(row.port_id);
  }
  return choices();
}
