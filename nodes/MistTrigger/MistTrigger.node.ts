import { NodeConnectionTypes } from 'n8n-workflow';
import { validManagedCredential, managedChoices, registrationFields, registrationHooks, registrationSearch } from '../../lib/webhook-registration';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { ICredentialTestFunction, IDataObject, ILoadOptionsFunctions, INodeType, INodeTypeDescription, IWebhookFunctions, IWebhookResponseData } from 'n8n-workflow';
import { topics } from '../../generated/webhook-coverage.json';

const contracts = new Map(topics.map(contract => [contract.topic, contract]));
const terms = new Map(Object.entries({
  nac: 'NAC', rssi: 'RSSI', sdk: 'SDK', sle: 'SLE', wifi: 'Wi-Fi', mxedge: 'Mist Edge',
  rssizone: 'RSSI Zone', sdkclient: 'SDK Client', centrak: 'CenTrak',
}));
const choices = topics.filter(t => !t.diagnostic).map(({ topic }) => ({
  name: topic.split(/[-_]/).map(word => terms.get(word) ?? word[0].toUpperCase() + word.slice(1)).join(' '),
  value: topic, description: 'Mist topic ' + topic,
}));
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const validId = (id: unknown): id is string => typeof id === 'string' && uuid.test(id);
const object = (v: unknown): v is IDataObject => !!v && typeof v === 'object' && !Array.isArray(v);

// The signing secret stays local. Only a signed delivery can prove the remote setup.
const validateSigningScope: ICredentialTestFunction = async ({ data }) => {
  const { secret, orgId, siteId, scope } = data ?? {};
  if (typeof secret !== 'string' || !secret.trim() || !validId(orgId) ||
      (scope !== 'org' && scope !== 'site') || (scope === 'site' && !validId(siteId))) {
    return { status: 'Error', message: 'Enter a signing secret and valid UUIDs for the selected scope.' };
  }
  return { status: 'OK', message: 'Local format check passed. Verify the secret with a signed Mist ping.' };
};

const validateManagedScope: ICredentialTestFunction = async function(credential) {
  if (!validManagedCredential(credential.data ?? {}))
    return { status:'Error', message:'Choose a Mist cloud, a distinct API token and signing secret, and a trusted HTTPS origin.' };
  return validateSigningScope.call(this, credential);
};

// Best-effort duplicate suppression in one worker. Never retain signed bytes,
// headers, credentials, or raw receiver identifiers in this ledger.
const deliveries = new Map<string,number>();
function duplicate(receiver: IWebhookFunctions, secret: string, raw: Buffer) {
  const node=receiver.getNode();
  const identity=JSON.stringify([receiver.getWorkflow().id,node.id,node.webhookId,receiver.getMode()]);
  const key=createHmac('sha256',secret).update(identity).update(raw).digest('hex');
  const now=Date.now();
  for (const [hash,expires] of deliveries) {
    if (expires>now) break;
    deliveries.delete(hash);
  }
  if ((deliveries.get(key)??0)>now) return true;
  if (deliveries.size>=4096) deliveries.delete(deliveries.keys().next().value!);
  deliveries.set(key,now+300_000);
  return false;
}

export class MistTrigger implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Juniper Mist Trigger', subtitle: '={{$parameter.registration}}', name: 'mistTrigger', icon: { light: 'file:mist.svg', dark: 'file:mist.dark.svg' }, group: ['trigger'], version: 1,
    description: 'Receive signed Juniper Mist webhook events', defaults: { name: 'Juniper Mist Trigger' },
    inputs: [], outputs: [NodeConnectionTypes.Main], credentials: [
      { name:'mistWebhookApi', testedBy:'validateSigningScope', required:true, displayOptions:{show:{registration:['manual']}} },
      { name:'mistManagedWebhookApi', testedBy:'validateManagedScope', required:true, displayOptions:{show:{registration:['managed']}} },
    ],
    webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'mist' }],
    properties: [
      ...registrationFields,
      { displayName: 'Choose Webhook Diagnostics in a separate Juniper Mist workflow to check setup, send a confirmed ping or review delivery history.',
        name: 'diagnosticHelp', type: 'notice', default: '' },
      { displayName: 'Topics', name: 'topics', type: 'multiOptions', options: choices,
        displayOptions:{show:{registration:['manual']}}, default: [], description: 'Select the same event topics in Mist. Other event topics are rejected.' },
      { displayName: 'Topic Names or IDs', name:'topics', type:'multiOptions',required:true,default:[],
        displayOptions:{show:{registration:['managed']}},
        typeOptions:{loadOptionsMethod:'managedTopics',loadOptionsDependsOn:['registrationScope','liveTopics']},
        description:'Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>' },
      { displayName: 'Additional Options', name: 'deliveryOptions', type: 'collection', default: {},
        placeholder: 'Add Option', options: [
          { displayName: 'Suppress Duplicate Deliveries', name: 'deduplicate', type: 'boolean', default: false,
            description: 'Whether to acknowledge identical signed deliveries for five minutes without another execution on this worker. Identical legitimate events may be suppressed.' },
        ] },
      { displayName: 'Emit Signed Pings', name: 'emitPing', type: 'boolean', default: false,
        description: 'Whether connectivity tests start the workflow. Valid pings are always acknowledged.' },
      { displayName: 'Output', name: 'output', type: 'options', default: 'events', options: [
        { name: 'One Item per Event', value: 'events' }, { name: 'Intact Delivery', value: 'envelope' },
      ] },
    ],
  };

  webhookMethods = { default: registrationHooks };
  methods = { credentialTest: { validateSigningScope, validateManagedScope }, listSearch: registrationSearch, loadOptions: {
    async managedTopics(this:ILoadOptionsFunctions) { return managedChoices(this,choices); },
  } };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const req = this.getRequestObject();
    const finish = (status: number): IWebhookResponseData => {
      this.getResponseObject().status(status).end();
      return { noWebhookResponse: true };
    };
    if (req.method !== 'POST') return finish(405);
    if (req.headers['content-encoding'] && req.headers['content-encoding'].toLowerCase() !== 'identity') return finish(415);
    if (!/^application\/json(?:\s*;\s*charset="?utf-8"?)?$/i.test(req.headers['content-type'] ?? '')) return finish(415);
    const raw = req.rawBody;
    if (!Buffer.isBuffer(raw) || !raw.length) return finish(400);
    if (raw.length > 1024 * 1024) return finish(413);
    const signature = req.headers['x-mist-signature-v2'];
    if (typeof signature !== 'string' || !/^[0-9a-f]{64}$/i.test(signature)) return finish(401);
    const registration = this.getNodeParameter('registration','manual');
    if (registration!=='managed' && registration!=='manual') return finish(503);
    const {secret,scope,orgId,siteId,token} = await this.getCredentials(
      registration==='managed' ? 'mistManagedWebhookApi' : 'mistWebhookApi');
    if (registration==='managed' && (!token || token===secret)) return finish(503);
    if (typeof secret !== 'string' || !secret.trim() || !validId(orgId) ||
        (scope !== 'org' && scope !== 'site') || (scope === 'site' && !validId(siteId))) return finish(503);
    const expected = createHmac('sha256', secret).update(raw).digest();
    if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return finish(401);

    let body: unknown;
    try {
      body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(raw));
    } catch { return finish(400); }
    if (!object(body) || typeof body.topic !== 'string' || !Array.isArray(body.events) || !body.events.length) return finish(400);
    const { topic, events } = body;
    if (events.length > 500) return finish(413);
    const contract = contracts.get(topic);
    if (!contract) return finish(403);
    const selected = this.getNodeParameter('topics', []);
    if (!contract.diagnostic && (!Array.isArray(selected) || !selected.includes(topic))) return finish(403);

    // Missing IDs rely on the unique signing credential. Never fill them into event data.
    for (const row of [body, ...events]) {
      if (!object(row)) return finish(400);
      for (const key of ['org_id','site_id'] as const) {
        if (!Object.hasOwn(row,key)) continue;
        const value=row[key];
        if (row!==body && value===null && (contract.nullableScope as string[]).includes(key) &&
            key==='site_id' && scope==='org') continue;
        const expectedId=key==='org_id'?orgId:scope==='site'?siteId:undefined;
        if(!validId(value) || (expectedId!==undefined && value.toLowerCase()!==String(expectedId).toLowerCase())) return finish(403);
      }
    }
    if (contract.diagnostic && (topic !== 'ping' || this.getNodeParameter('emitPing', false) !== true)) return finish(200);
    const options=this.getNodeParameter('deliveryOptions',{}) as IDataObject;
    if (options?.deduplicate===true && duplicate(this,secret,raw)) return finish(200);
    const items = this.getNodeParameter('output', 'events') === 'envelope'
      ? [{ json: body }] : events.map(event => ({ json: { topic, event } }));
    return { webhookResponse: { accepted: true }, workflowData: [items] };
  }
}
