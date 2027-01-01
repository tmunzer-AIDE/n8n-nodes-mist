import type { ICredentialDataDecryptedObject, IDataObject } from 'n8n-workflow';
import catalog from '../nodes/Mist/generated/catalog.json';
import registration from '../generated/webhook-registration.json';
import { topics } from '../generated/webhook-coverage.json';
import { buildRequest, credentialContext, locatorValue, type Catalog } from './preview';
import { executeApi, MistApiError, type HttpRequest } from './api';

type Row = Record<string,unknown>;
export const uuid = (id: unknown): id is string => typeof id === 'string' && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id);
export class SetupError extends Error {
  constructor(message: string, readonly statusCode?: number) { super(message); }
  static fromApi(error: unknown, ping: boolean) {
    const prefix = ping ? 'Ping was not confirmed. Inspect delivery history before trying again. ' : '';
    return new SetupError(prefix + apiAdvice(error), error instanceof MistApiError ? error.statusCode : undefined);
  }
}

export function apiAdvice(error:unknown) {
  const code=error instanceof MistApiError ? error.statusCode : undefined;
  switch(code) {
    case 401: return 'Check the Mist API token and selected cloud.';
    case 403: return 'Check the API token permissions for this organization, site and webhook.';
    case 404: return 'Refresh the webhook list and check the scope. The registration may have been removed.';
    case 429: return 'Mist is rate limiting requests. Wait before checking again.';
    case 400: case 422: return 'Check the webhook topics, time range and scope supported by Mist.';
    default: return 'Check connectivity to the selected Mist cloud and verify the registration in Mist.';
  }
}

function deliveryAdvice(status:unknown, code:unknown) {
  if(status==='success') return 'Mist recorded a successful HTTP delivery. Check n8n executions separately.';
  switch(code) {
    case 401: return 'Check the signing secret and v2 signature. Preserve the original request bytes.';
    case 403: return 'Check the selected topics, credential scope and event owner IDs.';
    case 404: case 410: return 'Check the production URL and publication status. Test URLs require active listening.';
    case 413: return 'Check the proxy size limit and the trigger limits of 1 MiB and 500 events.';
    case 415: return 'Send uncompressed UTF-8 application/json without proxy transformations.';
    case 400: return 'Check that the delivery has a topic and a nonempty array of event objects.';
    case 429: return 'Check receiver rate limits before sending another ping.';
    default: return 'Check public DNS, TLS, firewall access, proxy logs and n8n availability.';
  }
}

function matchesOwner(row:Row,org:string,site:string) {
  return row.org_id===org && (site ? row.site_id===site : row.site_id==null) &&
    (row.for_site===undefined || row.for_site===Boolean(site));
}

function safeEndpoint(url: unknown) {
  if(typeof url!=='string' || !URL.canParse(url)) return false;
  const parsed=new URL(url);
  return parsed.protocol==='https:' && !parsed.username && !parsed.password && !parsed.search && !parsed.hash &&
    parsed.origin+parsed.pathname===url && /\/(webhook|webhook-test)\/[\w-]+\/mist$/.test(parsed.pathname);
}

function checkDelivery(row:Row,org:string,site:string,id:string,topic:string,statuses:string[]) {
  if(row.webhook_id!==id || row.topic!==topic || (row.org_id!==undefined && row.org_id!==org) ||
      (site && row.site_id!==undefined && row.site_id!==site) || !statuses.includes(String(row.status)) ||
      typeof row.status!=='string' || !Number.isFinite(row.timestamp) || Number(row.timestamp)<0)
    throw new SetupError('Mist returned an inconsistent delivery. Verify the selected webhook and scope.');
  const code=row.status_code;
  if(code!=null && (!Number.isInteger(code) || Number(code)<0 || Number(code)>599))
    throw new SetupError('Mist returned an invalid delivery status code.');
  return {timestamp:row.timestamp as number,status:row.status,statusCode:code as number ?? null,
    advice:deliveryAdvice(row.status,code)};
}

export async function diagnoseWebhook(http: HttpRequest, credentials:ICredentialDataDecryptedObject, input:Row):Promise<IDataObject> {
  const {scope,operation,mode}=input;
  if((scope!=='org' && scope!=='site') || (mode!=='preview' && mode!=='request') ||
    (operation!=='setup' && operation!=='ping' && operation!=='history' && operation!=='counts'))
    throw new SetupError('Select a diagnostic action, scope and execution mode.');
  const ops=registration[scope], d=ops.diagnostics;
  const org=locatorValue(input.orgId), site=scope==='site'?locatorValue(input.siteId):'', id=locatorValue(input.webhookId);
  if(!uuid(org) || (scope==='site' && !uuid(site)) || !uuid(id))
    throw new SetupError('Choose valid IDs for the organization, webhook and, for site scope, the site.');
  const log=operation==='history'||operation==='counts';
  const topic=String(input.topic??'');
  const duration=String(input.duration??'1h');
  const limit=input.limit??20;
  if(log && (!d.topics.includes(topic) || !['1h','6h','24h'].includes(duration))) throw new SetupError('Choose a supported delivery topic and time range.');
  if(operation==='history' && (typeof limit!=='number' || !Number.isInteger(limit) || limit<1 || limit>100))
    throw new SetupError('Choose a history limit between 1 and 100.');
  if(operation==='ping' && !safeEndpoint(input.expectedUrl)) throw new SetupError('Paste the exact HTTPS Mist Trigger URL before sending a ping.');
  if(operation==='ping' && mode==='request' && input.confirmPing!==true)
    throw new SetupError('Enable Confirm Ping to send a single diagnostic event. It can start a workflow.');
  credentialContext(catalog,credentials);
  const primary=operation==='setup'?ops.read:d[operation];
  if(mode==='preview') return {preview:true,sent:false,scope,operation,operationId:primary,
    ...(log && {topic,duration}),...(operation==='history' && {limit:limit as number})};
  const call=async (action:string,queryParameters:Row={})=>{
    const op=(catalog as Catalog).operations.find(o=>o.id===action);
    const ping=action===d.ping && operation==='ping';
    if(!op?.api || op.method!==(ping?'POST':'GET') || op.api.confirm!==ping)
      throw new SetupError('Regenerate the Mist diagnostic contracts before using this operation.');
    const plan=buildRequest(catalog,{scope:op.scope,resource:op.resource,operation:action,
      path_org_id:org,path_site_id:site,path_webhook_id:id,queryParameters},credentials);
    try {
      return await executeApi(options=>{
        const linked=new URL(options.url).searchParams;
        for(const [key,value] of linked) {
          if(linked.getAll(key).length!==1 || (key!=='search_after' && key!=='limit' && String(plan.query[key])!==value))
            throw Error('Conflicting delivery filters');
        }
        return http(options);
      },credentials,plan,op.api,{confirmed:ping && input.confirmPing===true,limit:action===d.history?Number(limit):100});
    } catch(error) {
      throw SetupError.fromApi(error, ping);
    }
  };
  if(site) {
    const [owner]=(await call(registration.site.owner)).records;
    if(owner?.id!==site || owner.org_id!==org) throw new SetupError('Reselect a site owned by the selected organization.');
  }
  const [webhook]=(await call(ops.read)).records;
  if(webhook?.id!==id || !matchesOwner(webhook,org,site)) throw new SetupError('Reselect the webhook in the correct organization or site.');
  const issues:string[]=[];
  if(webhook.enabled!==true) issues.push('Enable the webhook in Mist.');
  if(webhook.type!=='http-post') issues.push('Select HTTP-POST in Mist.');
  if(webhook.verify_cert!==true) issues.push('Enable certificate verification in Mist.');
  if(!safeEndpoint(webhook.url)) issues.push('Check the HTTPS callback URL against the Mist Trigger URL.');
  if(input.expectedUrl && (operation==='ping'||operation==='setup') && webhook.url!==input.expectedUrl)
    issues.push('The callback differs from the expected n8n URL. Check test versus production.');
  if(operation==='ping') {
    if(issues.length) throw new SetupError(issues.join(' '));
    await call(d.ping);
    return {operation,scope,accepted:true,deliveryVerified:false,
      advice:'Mist accepted the ping. Check delivery history or enable Emit Signed Pings and inspect the n8n execution.'};
  }
  const capabilities=(await call(registration.capabilities)).records;
  const supported=(key:string)=>{
    const rows=capabilities.filter(r=>r.key===key);
    return rows.length===1 && rows[0].has_delivery_results===true &&
      (rows[0].internal===undefined || rows[0].internal===false);
  };
  if(operation==='setup') {
    const configured=Array.isArray(webhook.topics)?webhook.topics:[];
    const recognized=topics.filter(t=>!t.diagnostic && configured.includes(t.topic)).map(t=>t.topic);
    if(!configured.length || configured.length!==recognized.length) issues.push('Check the subscription topics against the current Mist Trigger catalog.');
    if(recognized.some(key=>!capabilities.some(c=>c.key===key && !c.internal && (!site?c.for_org===true:true))))
      issues.push('Verify topic availability and entitlements for this scope in Mist.');
    return {operation,scope,issues,configuredTopics:recognized,historyTopics:d.topics.filter(supported),
      deliveryVerified:false,advice:'Compare subscriptions with the trigger selection. Verify signing with a ping. No secret is read from the signing credential.'};
  }
  if(!supported(topic)) throw new SetupError('Mist does not confirm delivery history for this topic. Check n8n executions or run Check Setup.');
  if(operation==='counts') {
    const result=await call(d.counts,{topic,duration,distinct:'status'});
    const seen=new Set<string>();
    const counts=result.records.map(row=>{
      if(typeof row.status!=='string' || !d.statuses.includes(row.status) || seen.has(row.status) ||
        !Number.isSafeInteger(row.count) || Number(row.count)<0) throw new SetupError('Unexpected delivery counts. Check Mist delivery history.');
      seen.add(row.status);
      return {status:row.status,count:row.count as number};
    });
    return {operation,scope,topic,duration,counts,complete:result.complete};
  }
  const result=await call(d.history,{topic,duration,sort:'-timestamp'});
  const deliveries=result.records.map(row=>checkDelivery(row,org,site,id,topic,d.statuses));
  return {operation,scope,topic,duration,deliveries,complete:result.complete,
    ...(!deliveries.length && {advice:'No matching attempts in this time range. Check publication and the selected topic, or widen the window.'})};
}
