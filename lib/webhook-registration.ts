import { nativeFailure } from './failures';

import { eligible } from './response-advisories';
import { apiAdvice, uuid } from './webhook-diagnostics';
import { createHmac, randomUUID } from 'node:crypto';
import type { IHookFunctions, ILoadOptionsFunctions, INodeProperties } from 'n8n-workflow';
import registration from '../generated/webhook-registration.json';
import catalog from '../nodes/Mist/generated/catalog.json';
import { buildRequest, credentialContext, locatorValue, type Catalog } from './preview';
import { executeApi, MistApiError } from './api';
import { searchOrganizations, searchSites } from './lookups';

class RegistrationError extends Error {}

const managed = { show: { registration: ['managed'] } };
function locator(name: string, label: string, method: string): INodeProperties {
  return { displayName: label, name, type: 'resourceLocator', required: true,
    default: { mode: 'id', value: '' }, description: 'Must match the managed credential',
    displayOptions: name==='siteId' ? {show:{...managed.show, registrationScope:['site']}} : managed,
    ...(name==='siteId' && {typeOptions:{loadOptionsDependsOn:['orgId']}}),
    modes: [{displayName:'From List',name:'list',type:'list',typeOptions:{searchListMethod:method,searchable:true}},
      {displayName:'By ID',name:'id',type:'string'}] };
}
export const registrationFields: INodeProperties[] = [
  { displayName:'Registration', name:'registration', type:'options', default:'manual', noDataExpression:true,
    options:[{name:'Manual',value:'manual'},{name:'Managed',value:'managed'}] },
  { displayName:'Manually configure HTTP-POST in Mist with this URL and a unique signing secret. Publishing never changes manual registrations.',
    name:'manualRegistration',type:'notice',default:'',displayOptions:{show:{registration:['manual']}} },
  { displayName:'Set the trusted production HTTPS origin in the managed credential. Test listening never registers a URL. Unpublish before changing scope, URL or credentials.',
    name:'managedNotice',type:'notice',default:'',displayOptions:managed },
  { displayName:'Registration Scope',name:'registrationScope',type:'options',default:'site',displayOptions:managed,
    options:[{name:'Site',value:'site'},{name:'Organization',value:'org'}] },
  { displayName:'Check Live Topic Availability', name:'liveTopics', type:'boolean', default:false,
    displayOptions:managed, noDataExpression:true, description:'Whether the topic picker may read Mist capabilities. Activation always checks availability before creation.' },
  locator('orgId','Organization','searchOrganizations'), locator('siteId','Site','searchSites'),
  { displayName:'Recovery Attempt',name:'recoveryAttempt',type:'number',typeOptions:{minValue:0,numberPrecision:0},
    noDataExpression:true,default:0,displayOptions:managed,description:'Increase only after reviewing an unresolved write in Mist. Check the ID and marker before allowing recovery.' },
  { displayName:'Confirm Creation and Cleanup',name:'confirmRegistration',type:'boolean',default:false,noDataExpression:true,
    description:'Whether publishing may create a Mist webhook and unpublishing may delete the verified owned webhook',displayOptions:managed },
];

// Only pass the API fields to read helpers. A signing secret belongs solely in a confirmed creation body.
function apiFields({cloud,token,secret}: Record<string,unknown>) {
  if(typeof token!=='string' || typeof cloud!=='string' || typeof secret!=='string' || !secret.trim() || secret===token)
    throw new RegistrationError('Use a separate signing secret and API token');
  return {cloud,token};
}
async function managedApi(ctx: ILoadOptionsFunctions) {
  return apiFields(await ctx.getCredentials('mistManagedWebhookApi'));
}

function allowLookup(ctx: ILoadOptionsFunctions) {
  if(ctx.getNodeParameter('registration','manual')!=='managed') throw new RegistrationError('Select Managed registration to load resources');
}
export const registrationSearch = {
  async searchOrganizations(this: ILoadOptionsFunctions, filter='') {
    allowLookup(this);
    return searchOrganizations(o=>this.helpers.httpRequest(o),await managedApi(this),filter);
  },
  async searchSites(this: ILoadOptionsFunctions, filter='') {
    allowLookup(this);
    const parent=locatorValue(this.getNodeParameter('orgId',''));
    if(!uuid(parent)) throw new RegistrationError('Choose an organization first');
    return searchSites(o=>this.helpers.httpRequest(o),await managedApi(this),parent,filter);
  },
};

export async function managedChoices(ctx: ILoadOptionsFunctions, choices: {name:string,value:string,description:string}[]) {
  allowLookup(ctx);
  const scope=ctx.getNodeParameter('registrationScope','site');
  if(scope!=='org' && scope!=='site') throw new RegistrationError('Select an organization or site scope.');
  const saved=ctx.getNodeParameter('topics',[]);
  let rows:Row[]|undefined;
  if(ctx.getNodeParameter('liveTopics',false)===true) {
    const credentials=await managedApi(ctx);
    const op=(catalog as Catalog).operations.find(o=>o.id===registration.capabilities);
    if(!op?.api || op.method!=='GET' || op.api.confirm) throw new RegistrationError('Missing safe topic capability read');
    const plan=buildRequest(catalog,{scope:op.scope,resource:op.resource,operation:op.id},credentials);
    try {
      const result=await executeApi(o=>ctx.helpers.httpRequest(o),credentials,plan,op.api);
      if(!result.complete) throw new RegistrationError();
      rows=result.records;
    } catch(error) { throw nativeFailure(ctx.getNode(),'Cannot load Mist topic availability. '+apiAdvice(error)); }
  }
  return choices.flatMap(choice=>{
    if(registration[scope].topics.includes(choice.value) && (!rows || eligible(rows,choice.value,scope))) return [choice];
    if(!Array.isArray(saved) || !saved.includes(choice.value)) return [];
    return [{...choice,name:choice.name+' (Unavailable — remove or switch to Manual)'}];
  });
}

export function validManagedCredential(data: Record<string,unknown>) {
  try {
    credentialContext(catalog,apiFields(data));
    if (typeof data.trustedOrigin!=='string') return false;
    // Apply the same origin policy as activation, entirely locally.
    trustedCallback(data.trustedOrigin+'/webhook/check/mist',data.trustedOrigin,'check');
    return true;
  } catch { return false; }
}

function trustedCallback(url: string | undefined, trusted: unknown, webhookId: string | undefined) {
  const fail = () => { throw new RegistrationError('Set a trusted public HTTPS origin matching the n8n production webhook URL'); };
  if(!url || !webhookId || typeof trusted!=='string') return fail();
  let parsed: URL;
  try { parsed=new URL(url); } catch { return fail(); }
  if(parsed.protocol!=='https:' || parsed.origin!==trusted || parsed.port || parsed.username || parsed.password ||
    url!==parsed.origin+parsed.pathname || !/^(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,63}$/.test(parsed.hostname) ||
    /\.(localhost|internal|local|test|invalid|lan|home|arpa|onion)$/.test(parsed.hostname) ||
    !parsed.pathname.endsWith('/webhook/'+webhookId+'/mist') || !/^\/[a-zA-Z0-9_/-]+$/.test(parsed.pathname) ||
    parsed.pathname.includes('/webhook-test/')) return fail();
  return url;
}

type Row = Record<string,unknown>;
type Action = 'check'|'create'|'delete';
const conflict = 'Mist webhook ownership or settings changed. Inspect the registration in Mist before republishing.';
const uncertain = 'Mist webhook change could not be verified. Inspect Mist before retrying. No write was retried.';
// n8n can invoke delete as rollback after a failed activation. A failed
// existence check does not authorize removal of a previously working binding.
const failedActivation = new WeakSet<object>();

// The workflow-global namespace survives node renames. Existing node-name
// records stay readable until their ownership has been checked.
function bindingState(ctx:IHookFunctions) {
  const global=ctx.getWorkflowStaticData('global');
  const key='mistWebhook_'+ctx.getNode().id;
  const legacy=ctx.getWorkflowStaticData('node');
  const current=global[key] as Row|undefined;
  if(current && (legacy.mistRegistration || legacy.mistPending)) throw new RegistrationError(conflict);
  return {global,key,legacy,state:current ?? legacy};
}

function storeBinding(ctx:IHookFunctions, data:Row) {
  const {global,key,legacy}=bindingState(ctx);
  if(data.mistRegistration || data.mistPending) global[key]=data;
  else delete global[key];
  delete legacy.mistRegistration;
  delete legacy.mistPending;
}

function fingerprint(ctx:IHookFunctions,secret:string,name:string) {
  const refs=ctx.getNode().credentials;
  return createHmac('sha256',secret).update(JSON.stringify(['mist-binding-v2',name,
    refs?.mistManagedWebhookApi?.id])).digest('hex');
}

async function manage(ctx:IHookFunctions, action:Action):Promise<boolean> {
  if(ctx.getMode()==='manual' || ctx.getActivationMode()==='manual' || ctx.getNodeParameter('registration','manual')!=='managed') return true;
  // n8n uses internal/update for cleanup of test listeners too.
  if(action==='delete' && ctx.getNodeWebhookUrl('default')?.includes('/webhook-test/')) return true;
  const {state,legacy}=bindingState(ctx);
  if(action==='delete' && failedActivation.has(legacy)) return true;
  const saved=state.mistRegistration as Row|undefined;
  if(action==='delete' && !saved) return true;
  if(ctx.getNodeParameter('confirmRegistration',false)!==true) throw new RegistrationError('Confirm managed Mist webhook creation and cleanup');
  const attempt=ctx.getNodeParameter('recoveryAttempt',0);
  if(typeof attempt!=='number' || !Number.isSafeInteger(attempt) || attempt<0) throw new RegistrationError('Invalid recovery attempt');
  const signing=await ctx.getCredentials('mistManagedWebhookApi');
  const api=apiFields(signing);
  const {cloud}=credentialContext(catalog,api);
  const scope=ctx.getNodeParameter('registrationScope','site');
  const orgId=locatorValue(ctx.getNodeParameter('orgId',''));
  const siteId=scope==='site'?locatorValue(ctx.getNodeParameter('siteId','')):'';
  if((scope!=='site' && scope!=='org') || scope!==signing.scope || !uuid(orgId) || orgId!==signing.orgId ||
     (scope==='site' && (!uuid(siteId) || siteId!==signing.siteId)) ||
     typeof signing.secret!=='string' || !signing.secret.trim() || signing.secret===api.token)
    throw new RegistrationError('Use a separate signing secret and match the credential scope and IDs');
  const workflow=ctx.getWorkflow().id;
  const node=ctx.getNode();
  if(!workflow || !node.id) throw new RegistrationError('Save this workflow before registering a webhook');
  const url=trustedCallback(ctx.getNodeWebhookUrl('default'),signing.trustedOrigin,node.webhookId);
  const ops=registration[scope];
  const selected=ctx.getNodeParameter('topics',[]);
  if(!Array.isArray(selected) || !selected.length || selected.some(t=>!ops.topics.includes(t)) ||
    new Set(selected).size!==selected.length) throw new RegistrationError('Select supported managed topics for this scope or use manual registration');
  const topics=[...selected].sort();
  const identity={workflow,node:node.id,cloud,scope,orgId,siteId,url,topics:topics.join(',')};
  if(saved && (Object.entries(identity).some(([k,v])=>saved[k]!==v) || !uuid(saved.id) ||
    typeof saved.name!=='string' || !/^n8n-[a-f0-9-]{36}$/.test(saved.name))) throw new RegistrationError(conflict);
  const pending=state.mistPending as Row|undefined;
  if(pending && Object.entries(identity).some(([k,v])=>pending[k]!==v)) throw new RegistrationError(conflict);
  const pendingName=typeof pending?.name==='string' && /^n8n-[a-f0-9-]{36}$/.test(pending.name)?pending.name:undefined;
  const name=pendingName ?? (typeof saved?.name==='string'?saved.name:'n8n-'+randomUUID());
  const proof=fingerprint(ctx,signing.secret,name);
  if(action!=='delete' && ((saved?.proof!==undefined && saved.proof!==proof) ||
     (pending?.proof!==undefined && pending.proof!==proof)))
    throw new RegistrationError('The signing secret or credential binding changed. Unpublish, verify cleanup in Mist, then publish with the intended credentials.');
  if(saved && saved.proof!==undefined && action==='delete' && saved.proof!==proof &&
     saved.credentialId!==node.credentials?.mistManagedWebhookApi?.id)
    throw new RegistrationError('Restore the original credentials before cleanup or verify ownership manually in Mist.');
  const binding=(id:string)=>({...identity,id,name,proof,credentialId:node.credentials?.mistManagedWebhookApi?.id});
  const call=async(id:string, target?:string, body?:Row)=>{
    const op=(catalog as Catalog).operations.find(o=>o.id===id);
    if(!op?.api) throw new RegistrationError('Missing Mist registration contract');
    const plan=buildRequest(catalog,{scope:op.scope,resource:op.resource,operation:id,path_org_id:orgId,
      path_site_id:siteId,path_webhook_id:target,body},api);
    const result=await executeApi(o=>ctx.helpers.httpRequest(o),api,plan,op.api,{
      confirmed:(action==='create' && id===ops.create) || (action==='delete' && id===ops.remove),
      returnAll:!!op.api.pagination,
    });
    if(!result.complete) throw new RegistrationError('Incomplete Mist registration read');
    return result.records;
  };
  if(scope==='site') {
    const [owner]=await call(registration.site.owner);
    if(owner?.id!==siteId || owner.org_id!==orgId) throw new RegistrationError('The selected site does not match the signing organization');
  }
  const verify=(row:Row,id:string)=>{
    if(row?.id!==id || row.name!==name || row.url!==url || row.type!=='http-post' || row.verify_cert!==true ||
      row.enabled!==true || row.org_id!==orgId || (scope==='site'?row.site_id!==siteId:row.site_id!=null) ||
      (row.for_site!==undefined && row.for_site!==(scope==='site')) ||
      !Array.isArray(row.topics) || JSON.stringify([...row.topics].sort())!==JSON.stringify(topics)) throw new RegistrationError(conflict);
  };
  const detail=async(id:string)=>{
    // Only a verified 404 proves absence. Preserve all other typed failures for the hook boundary.
    const rows = await call(ops.read,id).catch((error: unknown) =>
      error instanceof MistApiError ? error : new RegistrationError('Cannot verify Mist webhook ownership.'));
    if (rows instanceof MistApiError && rows.statusCode === 404) return false;
    if (rows instanceof Error) throw rows;
    verify(rows[0],id);
    return true;
  };
  const exclusive=registration.site.exclusive;
  const location=scope==='site' && topics.some(t=>exclusive.includes(t));
  async function findExisting() {
    const rows=await call(ops.list);
    const matches=rows.filter(r=>r.name===name || r.url===url);
    if(rows.some(r=>!uuid(r.id) || typeof r.url!=='string') || matches.length>1) throw new RegistrationError(conflict);
    if(location && (topics.filter(t=>exclusive.includes(t)).length>1 || rows.some(r=>r!==matches[0] &&
      (!Array.isArray(r.topics) || r.topics.some(t=>exclusive.includes(t)))))) throw new RegistrationError('Conflicting site location subscriptions. Review in Mist.');
    if(!matches.length) return undefined;
    const id=matches[0].id as string;
    verify(matches[0],id);
    if(!await detail(id)) throw new RegistrationError(conflict);
    return id;
  }
  if(action==='delete') {
    if(!saved) return true;
    const id=saved.id as string;
    if(await detail(id)) {
      if(pending) throw new RegistrationError(uncertain);
      storeBinding(ctx,{mistRegistration:saved,mistPending:{...identity,action,attempt}});
      try { await call(ops.remove,id); } catch { /* Reconcile by read only. */ }
      if(await detail(id)) throw new RegistrationError(uncertain);
    }
    storeBinding(ctx,{});
    return true;
  }
  if(pending && (typeof pending.attempt!=='number' || attempt<=pending.attempt ||
     !['create','delete'].includes(String(pending.action)) ||
     ['init','leadershipChange'].includes(ctx.getActivationMode()))) throw new RegistrationError(uncertain);
  const existing=await findExisting();
  if(pending) {
    // Recovery requires a deliberate increment. A remote match without the
    // returned ID and the original local proof is never adopted across runs.
    if(existing) {
      if(pending.action!=='create' || !pendingName || pending.proof!==proof || pending.id!==existing) throw new RegistrationError(conflict);
      storeBinding(ctx,{mistRegistration:binding(existing)});
      return true;
    }
    if(pending.id!==undefined && (!uuid(pending.id) || await detail(pending.id))) throw new RegistrationError(conflict);
    if(pending.action==='delete' && !saved) throw new RegistrationError(uncertain);
  }
  if(existing) {
    if(!saved || existing!==saved.id) throw new RegistrationError(conflict);
    if(state===legacy || saved.proof===undefined) storeBinding(ctx,{mistRegistration:binding(existing)});
    return true;
  }
  if(saved && await detail(saved.id as string)) throw new RegistrationError(conflict);
  if(['init','leadershipChange'].includes(ctx.getActivationMode())) throw new RegistrationError('Missing Mist registration. Review Mist and explicitly publish the workflow.');
  if(action==='check') return false;
  const capabilities=await call(registration.capabilities);
  for(const key of topics) {
    if(!eligible(capabilities,key,scope)) throw new RegistrationError('Mist has not confirmed '+key+' for managed registration. Review Topics or use Manual.');
  }
  const body={name,url,topics,enabled:true,type:'http-post',verify_cert:true,secret:signing.secret};
  // Hold a non-secret guard across n8n's outer activation retry loop.
  const stage=(id?:string)=>storeBinding(ctx,{...(saved && {mistRegistration:saved}),
    mistPending:{...identity,action,attempt,name,proof,...(id && {id})}});
  stage();
  let created:Row|undefined;
  try { [created]=await call(ops.create,undefined,body); } catch { /* A lost response must never replay POST. */ }
  let id=created?.id;
  if(uuid(id)) {
    stage(id);
    if(!await detail(id)) throw new RegistrationError(uncertain);
  } else id=await findExisting();
  if(!uuid(id)) throw new RegistrationError(uncertain);
  storeBinding(ctx,{mistRegistration:binding(id)});
  return true;
}

function registrationFailure(ctx: IHookFunctions, error: unknown) {
  if (error instanceof MistApiError)
    return nativeFailure(ctx.getNode(),'Mist registration check failed. '+apiAdvice(error),undefined,{statusCode:error.statusCode});
  return nativeFailure(ctx.getNode(),error instanceof RegistrationError ? error.message : 'Check Mist webhook credentials and registration settings.');
}

async function activate(ctx:IHookFunctions, action:'check'|'create') {
  const state=ctx.getWorkflowStaticData('node');
  try {
    const result=await manage(ctx,action);
    failedActivation.delete(state);
    return result;
  } catch(error) {
    failedActivation.add(state);
    throw registrationFailure(ctx,error);
  }
}
export const registrationHooks = {
  async checkExists(this:IHookFunctions) { return activate(this,'check'); },
  async create(this:IHookFunctions) { return activate(this,'create'); },
  async delete(this:IHookFunctions) {
    try { return await manage(this,'delete'); }
    catch(error) { throw registrationFailure(this,error); }
  },
};
