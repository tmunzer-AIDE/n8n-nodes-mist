import type { ICredentialDataDecryptedObject, INodeListSearchResult } from 'n8n-workflow';
import { executeRead, type HttpRequest } from './api';
import type { ResourceLookup } from './lookups';
import { locatorValue } from './preview';

type Branch = { kind: 'parent' } | { kind: 'devices'; path: string; source: string } | { kind: 'clients'; sources: string[] };
export type MetricPlan =
  | { kind: 'scope'; branches: Record<string, Branch> }
  | { kind: 'dictionary'; entity: string }
  | { kind: 'supported'; allowed: string[] }
  | { kind: 'strings'; allowed: string[] };

const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const invalid = () => new Error('Mist returned invalid metric or scope data. Check the selection or enter a value manually.');
const token = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9_][a-z0-9_.:-]{0,255}$/i.test(v) &&
  !['__proto__','constructor','prototype'].includes(v);

export async function metricChoices(http: HttpRequest, credentials: ICredentialDataDecryptedObject, cloud: string,
  definition: ResourceLookup, parents: Record<string, unknown>, filter: string,
  clients: (key: string) => Promise<INodeListSearchResult>): Promise<INodeListSearchResult> {
  const plan = definition.metricPlan!;
  const site = locatorValue(parents.site_id);
  const scope = locatorValue(parents.scope);
  const results = new Map<string,string>();
  function url(template: string) {
    return 'https://' + cloud + template.replace(/\{([^}]+)\}/g, (_, key) => {
      const value = locatorValue(parents[key]);
      if (!value || value === '.' || value === '..') throw new Error('Select ' + key + ' before loading this list.');
      return encodeURIComponent(value);
    });
  }
  if (plan.kind === 'scope') {
    if (!site || ['.','..'].includes(site) || !Object.hasOwn(plan.branches, scope))
      throw new Error('Select a site and a valid scope before choosing the scope ID.');
    const branch = plan.branches[scope];
    if (branch.kind === 'parent') results.set(site, 'Selected site');
    else if (branch.kind === 'clients') {
      for (const key of branch.sources) {
        const list = await clients(key);
        for (const row of list.results) {
          const mac = String(row.value).toLowerCase();
          if (!/^[0-9a-f]{12}$/.test(mac)) throw invalid();
          results.set(mac, mac);
        }
      }
    } else {
      const { records } = await executeRead(http, credentials, { method: 'GET', url: url(branch.path), query: { type: scope } },
        { operationId: branch.source, response: 'array', pagination: 'page' }, { limit: 500 });
      for (const row of records) {
        if (row.site_id !== site || row.type !== scope || typeof row.id !== 'string' ||
            !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(row.id)) throw invalid();
        results.set(row.id, typeof row.name === 'string' && row.name.trim() ? row.name.slice(0,120) : row.id);
      }
    }
  } else {
    if (plan.kind !== 'dictionary' && (!plan.allowed.includes(scope) ||
        (scope === 'client' && !/^[a-f0-9]{12}$/i.test(locatorValue(parents.scope_id))) ||
        (scope === 'site' && site !== locatorValue(parents.scope_id)))) throw new Error('Check the selected scope and scope ID.');
    const { pages } = await executeRead(http, credentials, { method: 'GET', url: url(definition.path!), query: {} },
      { operationId: definition.operationId, response: plan.kind === 'strings' ? 'array' : 'object',
        allowValues: plan.kind === 'strings' }, { fullResponse: true });
    const body = pages[0].body;
    if (plan.kind === 'strings') {
      if (!Array.isArray(body) || !body.every(token)) throw invalid();
      for (const value of body) results.set(value, value);
    } else if (plan.kind === 'supported') {
      if (!object(body) || !Array.isArray(body.supported) || !body.supported.every(token) ||
          !Array.isArray(body.enabled) || !body.enabled.every(token)) throw invalid();
      const enabled = new Set(body.enabled);
      for (const value of body.supported) results.set(value, enabled.has(value) ? value + ' (enabled)' : value);
    } else {
      if (!object(body)) throw invalid();
      for (const [name, info] of Object.entries(body)) {
        if (token(name) && object(info) && Array.isArray(info.scopes) && info.scopes.includes(plan.entity)) results.set(name,name);
      }
    }
  }
  const term = filter.trim().toLowerCase();
  return { results: [...results].filter(([value,name]) => (value + ' ' + name).toLowerCase().includes(term))
    .map(([value,name]) => ({ value, name, description:value })).sort((a,b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)).slice(0,500) };
}
