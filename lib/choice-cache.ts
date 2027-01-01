import { createHash } from 'node:crypto';
import type { ICredentialDataDecryptedObject, ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import type { ResourceLookup } from './lookups';
import { credentialContext, locatorValue } from './preview';
import catalog from '../nodes/Mist/generated/catalog.json';
import outputRules from '../nodes/Mist/generated/output-redaction.json';

// Only simple, complete, filter-independent lists. Never use these suggestions
// for ownership checks, activation, saved assignments or request execution.
const eligible = new Set((catalog.resourceLookups as ResourceLookup[]).filter(d =>
  d.kind==='collection' && d.pagination==='page' && d.identifier==='id' &&
  d.labels?.join()==='name' && !d.collection && !d.filterType && !d.dictionary &&
  !d.modelFilter && !d.existingOnly && !d.eligibility && !d.projection &&
  d.operationId && !Object.hasOwn(outputRules,d.operationId) &&
  catalog.operations.some(op=>op.id===d.operationId && op.method==='GET' && !op.api.confirm &&
    op.path===d.path && op.api.pagination==='page' && op.api.response==='array')
).map(d=>d.lookupId));

type Choice = {name:string; value:string; description:string};
const cache = new Map<string,{until:number; choices:Choice[]}>();

export async function editorChoices(context: ILoadOptionsFunctions, credentials: ICredentialDataDecryptedObject,
  method:string, parents:Record<string,unknown>, filter:string,
  load:(search:string)=>Promise<INodeListSearchResult>): Promise<INodeListSearchResult> {
  if (method!=='searchSites' && !eligible.has(method)) return load(filter);
  const {cloud,orgId}=credentialContext(catalog,credentials);
  const node=context.getNode?.();
  const key=createHash('sha256').update(JSON.stringify([
    node?.credentials?.mistTokenApi?.id, credentials.token, cloud, orgId, method,
    context.getNodeParameter('operation',''),context.getNodeParameter('executionMode','preview'),
    Object.entries(parents).map(([k,v])=>[k,locatorValue(v)]),
  ])).digest('hex');
  const now=Date.now();
  for (const [id,entry] of cache) if (entry.until<=now) cache.delete(id);
  let rows=cache.get(key)?.choices;
  if (!rows) {
    const {results}=await load('');
    rows=results.map(({name,value,description})=>({name,value:String(value),description:description??''}));
    if (rows.length && rows.length<=10000 && rows.every(r=>r.description===r.value &&
        !r.name.includes(String(credentials.token)) && !r.value.includes(String(credentials.token))) &&
        Buffer.byteLength(JSON.stringify(rows))<=1024*1024) {
      if (cache.size>=16) cache.delete(cache.keys().next().value!);
      cache.set(key,{until:Date.now()+10000,choices:rows});
    }
  }
  const term=filter.toLowerCase();
  return {results:rows.filter(r=>(r.name+' '+r.value).toLowerCase().includes(term)).map(r=>({...r}))};
}
