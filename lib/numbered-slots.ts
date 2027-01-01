import type { ICredentialDataDecryptedObject, INodeListSearchResult } from 'n8n-workflow';
import { requestJson, type HttpRequest } from './api';
import { locatorValue } from './preview';

export interface NumberedSlot {
  values: number[];
  detail?: { path: string; parents: string[]; fields: string[] };
}

export async function inspectSlots(http: HttpRequest, credentials: ICredentialDataDecryptedObject, cloud: string,
  slot: NumberedSlot, get: (name:string) => unknown, filter: string): Promise<INodeListSearchResult> {
  const { detail, values } = slot;
  if (!detail) throw new Error('No slot lookup for this action');
  const ids = new Map(detail.parents.map(key => [key, locatorValue(get('path_' + key))]));
  const path = detail.path.replace(/\{([^}]+)\}/g, (_, key:string) => {
    const id = ids.get(key);
    if (!id || id === '.' || id === '..') throw new Error('Select ' + key + ' before checking slots');
    return encodeURIComponent(id);
  });
  const { body } = await requestJson(http, credentials, { method:'GET', url:'https://' + cloud + path, query:{} });
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Invalid slot lookup response');
  const row = body as Record<string,unknown>;
  for (const [key,id] of ids) {
    if (row[key === detail.parents.at(-1) ? 'id' : key] !== id) throw new Error('Slot lookup returned a different target or owner');
  }
  return { results:values.map((n,i) => {
    const value = row[detail.fields[i]];
    const status = typeof value === 'string' && value.trim() ? 'Attachment reported' :
      value === null || value === '' ? 'No attachment reported' : 'Unknown';
    return { name:'Slot ' + n + ' · ' + status, value:String(n) };
  }).filter(r => r.name.toLowerCase().includes(filter.toLowerCase())) };
}
