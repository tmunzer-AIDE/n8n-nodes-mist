import type { ICredentialDataDecryptedObject, INodeListSearchResult } from 'n8n-workflow';
import { executeRead, type ApiContract, type HttpRequest } from './api';
import { locatorValue } from './preview';

type Source = ApiContract & { path:string };
interface Step {
  input:string;
  method:string;
  owner:string;
  parameter:string;
  label?:string;
  source:Source;
  verify:Source;
}
export interface PathChain {
  steps:Step[];
  source:Source;
  field:string;
  format:string;
  label?:string;
}

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const mismatch = () => new Error('Cannot verify lookup ownership. Reselect the parent or enter a verified value By ID.');

export async function chainChoices(http:HttpRequest, credentials:ICredentialDataDecryptedObject, cloud:string,
  chain:PathChain, root:string, rootId:string, inputs:Record<string,unknown>, filter:string, until?:string):Promise<INodeListSearchResult> {
  const end = until === undefined ? chain.steps.length : chain.steps.findIndex(s => s.method === until);
  if (end < 0 || !rootId) throw mismatch();
  const scope = new Map([[root,rootId]]);
  const selected = chain.steps.slice(0,end).map(step => {
    const id = locatorValue(inputs[step.parameter]);
    if (!uuid.test(id)) throw new Error('Select ' + step.parameter + ' before loading this list or enter the final value By ID.');
    return id;
  });
  const read = async (source:Source) => {
    const path = source.path.replace(/\{([^}]+)\}/g, (_,key:string) => {
      const id = scope.get(key);
      if (!id || id === '.' || id === '..') throw mismatch();
      return encodeURIComponent(id);
    });
    const result = await executeRead(http,credentials,{ method:'GET',url:'https://' + cloud + path,query:{} },source,{ limit:500 });
    return result.records;
  };
  const verify = (row:Record<string,unknown>, owner:string) => {
    if (!scope.has(owner) || row[owner] !== scope.get(owner)) throw mismatch();
    for (const [k,v] of scope) if (row[k] !== undefined && row[k] !== v) throw mismatch();
  };
  for (const [index,id] of selected.entries()) {
    const step = chain.steps[index];
    scope.set(step.parameter,id);
    const rows = await read(step.verify);
    if (rows.length !== 1 || rows[0].id !== id) throw mismatch();
    verify(rows[0],step.owner);
  }
  const next = chain.steps[end];
  const owner = next?.owner ?? chain.steps[end-1].parameter;
  const field = next ? 'id' : chain.field;
  const label = next ? next.label : chain.label;
  const pattern = !next && chain.format === 'mac' ? /^[a-f0-9]{12}$/i : uuid;
  const choices = new Map<string,string>();
  const term = filter.toLowerCase();
  for (const row of await read(next?.source ?? chain.source)) {
    if (!next && row[owner] == null) continue;
    verify(row,owner);
    const raw = row[field];
    if (typeof raw !== 'string' || !pattern.test(raw)) continue;
    const value = raw.toLowerCase();
    const text = label && row[label];
    const name = typeof text === 'string' && text.trim() ? text.slice(0,120) : value;
    if (!choices.has(value) && (name + ' ' + value).toLowerCase().includes(term)) choices.set(value,name);
  }
  return { results:[...choices].map(([value,name]) => ({ value,name,description:value })).sort((a,b) => a.name.localeCompare(b.name)) };
}
