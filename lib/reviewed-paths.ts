import type { ICredentialDataDecryptedObject, INodeListSearchResult } from 'n8n-workflow';
import { executeRead, requestJson, type HttpRequest, type ApiContract } from './api';
import { locatorValue } from './preview';

type Fields = Record<string, unknown>;
export interface ReviewedPath {
  sources: (ApiContract & { path: string; fixed: Fields; variant?: string; label?: string })[];
  field: string;
  format: string;
  inventory?: { prefix:string; roleField:string; membership:string; require?:string; exclude?:string[] };
  wired?: boolean;
  siteOwned?: boolean;
  detail?: string;
  bridge?: string;
}

const object = (v: unknown): v is Fields => v !== null && typeof v === 'object' && !Array.isArray(v);
const invalid = () => new Error('Cannot verify the selected Mist scope. Check the parent or enter a verified value By ID.');

export async function reviewedChoices(http: HttpRequest, credentials: ICredentialDataDecryptedObject,
  cloud: string, defaultOrg: string, root: string, plan: ReviewedPath, inputs: Fields, filter: string): Promise<INodeListSearchResult> {
  const scope: Record<string,string> = { [root]:locatorValue(inputs[root]) || (root === 'org_id' ? defaultOrg : '') };
  if (plan.bridge) scope.map_id = locatorValue(inputs.map_id);
  const url = (path: string) => 'https://' + cloud + path.replace(/\{([^}]+)\}/g, (_, key: string) => {
    const id = scope[key];
    if (!id || id === '.' || id === '..') throw new Error('Select ' + key.replace('_id','') + ' first or enter a verified value By ID.');
    return encodeURIComponent(id);
  });
  if (plan.detail) {
    const { body } = await requestJson(http, credentials, { method:'GET', url:url(plan.detail), query:{} });
    if (!object(body) || body.id !== (plan.bridge ? scope.map_id : scope.site_id)) throw invalid();
    if (plan.siteOwned) {
      if (typeof body.org_id !== 'string' || !body.org_id.trim()) throw invalid();
      scope.org_id = body.org_id;
    } else if (body.site_id !== scope.site_id) throw invalid();
  }
  const term = filter.toLowerCase();
  const choices = new Map<string,string>();
  const pattern = plan.format === 'mac' ? /^[a-f0-9]{12}$/i : /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
  for (const source of plan.sources) {
    const query = { ...source.fixed };
    if (plan.wired) {
      if (typeof inputs.wired !== 'boolean') throw invalid();
      query.wired = inputs.wired;
    }
    const { records } = await executeRead(http,credentials,{ method:'GET', url:url(source.path), query },source,{ limit:500 });
    const inventory = plan.inventory;
    const assigned = new Set<string>();
    if (inventory) {
      // Inspect the entire bounded sample before filtering so a later member
      // row can disqualify an apparently standalone switch on an earlier page.
      for (const row of records) {
        if (row[root] !== scope[root]) throw invalid();
        if (!inventory.require || row.type !== source.variant) continue;
        for (const key of [inventory.roleField,inventory.membership]) {
          const linked = row[key];
          if (typeof linked === 'string' && linked) assigned.add(linked.toLowerCase());
        }
        const id = row[plan.field];
        if (typeof id === 'string' && inventory.exclude?.some(k => row[k] != null && row[k] !== ''))
          assigned.add(id.toLowerCase());
      }
    }
    for (const row of records) {
      if (plan.siteOwned && (row.for_site !== true || row.site_id !== scope.site_id)) continue;
      if (plan.bridge && row.map_id !== scope.map_id) continue;
      if (row[root] !== undefined && row[root] !== scope[root]) throw invalid();
      if (plan.siteOwned && row.org_id !== scope.org_id) throw invalid();
      if (source.variant && row.type !== source.variant) continue;
      const raw = row[plan.field];
      if (typeof raw !== 'string' || !pattern.test(raw)) continue;
      const value = raw.toLowerCase();
      if (inventory) {
        if (value.startsWith(inventory.prefix) || assigned.has(value)) continue;
        const site = inventory.require && row[inventory.require];
        if (inventory.require && (typeof site !== 'string' || !site.trim())) continue;
      }
      const label = source.label && row[source.label];
      const name = typeof label === 'string' && label.trim() ? label.slice(0,120) : value;
      if (!choices.has(value) && (name + ' ' + value).toLowerCase().includes(term)) choices.set(value,name);
      if (choices.size === 500) break;
    }
    if (choices.size === 500) break;
  }
  return { results:[...choices].map(([value,name]) => ({ value,name,description:value })).sort((a,b) => a.name.localeCompare(b.name)) };
}
