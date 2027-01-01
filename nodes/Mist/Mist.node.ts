import { editorChoices } from '../../lib/choice-cache';
import { composite, executeComposite, hideComposites, withComposites } from '../../lib/composites';
import { SetupError } from '../../lib/webhook-diagnostics';
import { nativeFailure } from '../../lib/failures';
import { responseEvidence } from '../../lib/response-advisories';
import { activeEditor } from '../../lib/saved-body';
import { collectCommand } from '../../lib/command-results';
import { inspectSlots } from '../../lib/numbered-slots';
import { savedMarker, scopedList } from '../../lib/selection-guards';
import { requestInputs } from '../../lib/saved-query';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeProperties, INodeType, INodeTypeDescription, ILoadOptionsFunctions } from 'n8n-workflow';
import { UserError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import catalog from './generated/catalog.json';
import { mockResult } from '../../lib/mock';
import outputRules from './generated/output-redaction.json';
import { previewValue } from '../../lib/sensitive';
import generatedProperties from './generated/properties.json';
import { buildRequest, createPreview, credentialContext, resolveOperation, type Catalog } from '../../lib/preview';
import { conditionMatches } from '../../lib/references';
import { multipart } from '../../lib/multipart';
import { executeApi, MistApiError, redacted, type HttpRequest } from '../../lib/api';
import { searchOrganizations, searchSites, searchResource, searchObjectReference, type ResourceLookup } from '../../lib/lookups';

function lookupHttp(context: ILoadOptionsFunctions): HttpRequest {
  if (context.getNodeParameter('executionMode', 'preview') !== 'request' && context.getNodeParameter('allowLiveLookups', false) !== true) throw new UserError('Enable Load Resource Lists to search Mist while previewing, or enter an ID directly.');
  return options => context.helpers.httpRequest(options);
}

// A nested selector may share a collection with the path picker but need a
// different parent (for example sites inside Site Settings).
const nestedMethods = new Set((catalog as Catalog).operations.flatMap(op => Object.keys(op.bodyEditor?.nestedLookups ?? {})));
const nestedSearchMethods = Object.fromEntries([...nestedMethods].map(method => [method,
  async function(this: ILoadOptionsFunctions, filter = '') {
    const http = lookupHttp(this);
    const operation = resolveOperation(catalog, String(this.getNodeParameter('scope', '')), String(this.getNodeParameter('resource', '')), String(this.getNodeParameter('operation', '')));
    const binding = operation.bodyEditor?.nestedLookups?.[method];
    const definition = (catalog.resourceLookups as ResourceLookup[]).find(lookup => lookup.lookupId === binding?.lookup);
    if (!binding || !definition || this.getNodeParameter('bodyMode', 'json') !== 'fields') {
      throw new UserError('This nested selector does not belong to the selected Simplified action');
    }
    const parent = binding.context === 'pathMsp' ? 'path_msp_id' : binding.context === 'pathOrganization' ? 'path_org_id' : 'path_site_id';
    return scopedList(this, operation, method, credentials => searchObjectReference(http, credentials, definition, binding.context, binding.context === 'existing' ? undefined : this.getNodeParameter(parent, ''), filter, key => key.startsWith('&') ? this.getCurrentNodeParameter(key) : this.getNodeParameter(key, '')));
  },
]));

// Each parent read consumes only the verified prefix that precedes it.
const chainSearchMethods = Object.fromEntries((catalog.resourceLookups as ResourceLookup[]).flatMap(definition => {
  if (!definition.chain) return [];
  const steps = definition.chain.steps;
  return [...steps.map(s => s.method),definition.lookupId].map((method,index) => [method,
    async function(this: ILoadOptionsFunctions, filter = '') {
      const http = lookupHttp(this);
      const get = (key:string) => this.getNodeParameter(key,'');
      const op = resolveOperation(catalog,String(get('scope')),String(get('resource')),String(get('operation')));
      if (op.lookups?.[definition.parameter] !== definition.lookupId) throw new UserError('Lookup chain does not belong to this action');
      const root = definition.parents[0];
      const parents: Record<string,unknown> = { [root]:get('path_' + root) };
      for (const step of steps.slice(0,index)) parents[step.parameter] = get(step.input);
      return scopedList(this,op,method,credentials => searchResource(http,credentials,definition,parents,filter,steps[index]?.method));
    },
  ]);
}));

const resourceSearchMethods = Object.fromEntries((catalog.resourceLookups as ResourceLookup[]).filter(definition => !definition.chain && definition.lookupId !== 'searchOrganizations').map(definition => [definition.lookupId,
  async function(this: ILoadOptionsFunctions, filter = '') {
    const http = lookupHttp(this);
    const scope = String(this.getNodeParameter('scope', ''));
    const resource = String(this.getNodeParameter('resource', ''));
    const id = String(this.getNodeParameter('operation', ''));
    const operation = composite(scope,resource,id)?.detail ?? resolveOperation(catalog,scope,resource,id);
    const bodyReference = this.getNodeParameter('bodyMode', 'json') === 'fields' ? operation.bodyEditor?.fields.find(field => field.reference?.lookup === definition.lookupId)?.reference : undefined;
    const reference = bodyReference ?? operation.parameters.find(parameter => parameter.in === 'query' && parameter.reference?.lookup === definition.lookupId)?.reference;
    if (reference) {
      const condition = reference.condition;
      if (condition && !conditionMatches(condition, this.getNodeParameter(condition.parameter, ''))) {
        throw new UserError(`Enter IDs manually unless ${condition.field} is ${condition.equals}`);
      }
      const parent = this.getNodeParameter(reference.context === 'pathMsp' ? 'path_msp_id' : reference.context === 'pathOrganization' ? 'path_org_id' : 'path_site_id', '');
      const get = (key: string) => {
        if (key === 'apiFilters' && operation.api?.savedQuery && this.getNodeParameter('executionMode', 'preview') === 'request') {
          return requestInputs(operation.api, this.getNode?.().typeVersion, (name, fallback) =>
            this.getNodeParameter(name, fallback)).fields;
        }
        return key.startsWith('&') ? this.getCurrentNodeParameter(key) : this.getNodeParameter(key, '');
      };
      return scopedList(this, operation, definition.lookupId, credentials => searchObjectReference(http, credentials, definition, reference.context, parent, filter, get));
    }
    const bridge = Object.values(operation.lookups ?? {}).some(key =>
      (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === key)?.reviewed?.bridge === definition.lookupId);
    if (!bridge && operation.lookups?.[definition.parameter] !== definition.lookupId) throw new UserError('This resource lookup does not belong to the selected action');
    const parents: Record<string, unknown> = {};
    for (const parent of definition.parents) {
      const field = operation.parameters.some(parameter => parameter.in === 'path' && parameter.name === parent) ? `path_${parent}` : parent === 'org_id' ? 'lookupOrgId' : `path_${parent}`;
      parents[parent] = this.getNodeParameter(field, '');
    }
    if (definition.reviewed?.bridge) parents.map_id = this.getNodeParameter('lookupMapId', '');
    if (definition.reviewed?.wired) parents.wired = (this.getNodeParameter('queryParameters', {}) as IDataObject).wired ?? false;
    return scopedList(this, operation, definition.lookupId, credentials =>
      editorChoices(this,credentials,definition.lookupId,parents,filter,
        term=>searchResource(http,credentials,definition,parents,term)));
  },
]));

// Parent methods share the child binding and never enumerate sibling organizations.
const parentSearchMethods = Object.fromEntries((catalog.resourceLookups as ResourceLookup[]).filter(d => d.plan?.bridge).map(definition => {
  const bridge = (catalog.resourceLookups as ResourceLookup[]).find(d => d.lookupId === definition.plan!.bridge)!;
  const nested = nestedMethods.has('nested_' + definition.lookupId);
  const method = (nested ? 'nested_' : '') + definition.lookupId;
  return ['parent_' + method, async function(this: ILoadOptionsFunctions, filter = '') {
    const http = lookupHttp(this);
    const op = resolveOperation(catalog, String(this.getNodeParameter('scope', '')), String(this.getNodeParameter('resource', '')), String(this.getNodeParameter('operation', '')));
    const reference = op.bodyEditor?.fields.find(f => f.reference?.lookup === definition.lookupId)?.reference;
    const body = nested ? op.bodyEditor?.nestedLookups?.[method]?.lookup === definition.lookupId : Boolean(reference);
    if (body ? this.getNodeParameter('bodyMode', 'json') !== 'fields' : !op.parameters.some(p => p.reference?.lookup === definition.lookupId)) {
      throw new UserError('This lookup parent does not belong to the selected action');
    }
    const condition = reference?.condition;
    if (condition && !conditionMatches(condition, this.getNodeParameter(condition.parameter, ''))) {
      throw new UserError(`Choose ${condition.equals} for ${condition.field} before loading this list.`);
    }
    const root = definition.parents[0];
    return scopedList(this, op, 'parent_' + method, credentials => searchResource(http, credentials, bridge, { [root]: this.getNodeParameter('path_' + root, '') }, filter));
  }];
}));

export class Mist implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Juniper Mist',
    name: 'mist',
    usableAsTool: undefined,
    icon: { light: 'file:mist.svg', dark: 'file:mist.dark.svg' },
    group: ['transform'],
    version: [1, 1.1],
    defaultVersion: 1.1,
    subtitle: '={{$parameter["scope"] + " · " + $parameter["operation"]}}',
    description: 'Browse the Mist API by Scope, Resource and Operation; preview or execute REST requests and diagnose webhooks',
    defaults: { name: 'Juniper Mist' },
    inputs: [NodeConnectionTypes.Main],
    outputs: [NodeConnectionTypes.Main],
    credentials: [{ name: 'mistTokenApi', required: true }],
    properties: [
      {
        displayName: 'Mode', name: 'executionMode', type: 'options', default: 'preview', noDataExpression: true,
        options: [{ name: 'Preview', value: 'preview', description: 'Build a request plan without contacting Mist' }, { name: 'API Request', value: 'request', description: 'Send the selected operation to Mist. Writes require Confirm Action.' }],
      },
      {
        displayName: 'Preview does not send the selected action. Load Resource Lists and credential testing make read requests to your selected Mist cloud.',
        name: 'previewNotice', type: 'notice', default: '', displayOptions: { show: { executionMode: ['preview'] } },
      },
      {
        displayName: 'Preview Output', name: 'previewOutput', type: 'options', default: 'request', noDataExpression: true,
        hint: 'Preview masks recognized secrets in output. Values entered directly can still be saved in the workflow.',
        displayOptions: { hide:hideComposites, show: { executionMode: ['preview'] } },
        options: [
          { name: 'Request Preview', value: 'request', description: 'Inspect the unsent request' },
          { name: 'Mock Response', value: 'mock', description: 'Send synthetic success data to downstream nodes' },
          { name: 'Request and Mock Response', value: 'both', description: 'Inspect the request and a separate simulated response together' },
        ],
      },
      {
        displayName: 'Simulated results may include your IDs and supported input fields. Connected nodes can still run. Changes do not persist. Downloads show metadata only.',
        name: 'mockNotice', type: 'notice', default: '',
        displayOptions: { hide:hideComposites, show: { executionMode: ['preview'], previewOutput: ['mock', 'both'] } },
      },
      {
        displayName: 'Load Resource Lists', name: 'allowLiveLookups', type: 'boolean', default: false,
        description: 'Whether to allow read-only Mist requests for searchable selectors while previewing. Preview execution still does not send the selected action.',
        displayOptions: { show: { executionMode: ['preview'] } },
      },
      {
        displayName: 'Additional Options', name: 'responseOptions', type: 'collection', default: {},
        placeholder: 'Add Option', displayOptions: { hide:hideComposites, show:{ executionMode:['request'] } },
        options: [{
          displayName: 'Include Secrets in Output', name: 'includeSecrets', type: 'boolean', default: false,
          noDataExpression: true,
          description: 'Whether to return sensitive Mist JSON fields to downstream nodes and execution history. Binary files are never filtered.',
        }],
      },
      ...withComposites(generatedProperties as INodeProperties[]),
      ...['request', 'preview'].map((mode): INodeProperties => ({
        displayName: 'Output', name: 'outputMode', type: 'options', default: 'items',
        displayOptions: { hide:hideComposites, show: { executionMode: [mode], ...(mode === 'preview' && { previewOutput: ['mock', 'both'] }) } },
        options: [{ name: 'Items', value: 'items', description: 'One n8n item per returned object' }, { name: 'Full Response', value: 'full', description: 'One item with data, status, safe headers and pagination metadata' }],
      })),
    ],
  };

  methods = {
    listSearch: {
      ...resourceSearchMethods,
      ...chainSearchMethods,
      ...nestedSearchMethods,
      ...parentSearchMethods,
      async numberedSlots(this: ILoadOptionsFunctions, filter = '') {
        const http = lookupHttp(this);
        const get = (name:string) => this.getNodeParameter(name, '');
        const op = resolveOperation(catalog, String(get('scope')), String(get('resource')), String(get('operation')));
        const field = op.parameters.find(p => p.slot?.detail && get('path_' + p.name + '_slot') === 'inspect');
        if (!field?.slot) throw new UserError('Select Check Existing Slots for this action');
        const slot = field.slot;
        return scopedList(this, op, 'numberedSlots', credentials =>
          inspectSlots(http, credentials, credentialContext(catalog, credentials).cloud, slot, get, filter));
      },
      async searchOrganizations(this: ILoadOptionsFunctions, filter = '') {
        const http = lookupHttp(this);
        return searchOrganizations(http, await this.getCredentials('mistTokenApi'), filter);
      },
      async searchSites(this: ILoadOptionsFunctions, filter = '') {
        const http = lookupHttp(this);
        const credentials=await this.getCredentials('mistTokenApi');
        const org_id=this.getNodeParameter('lookupOrgId','');
        return editorChoices(this,credentials,'searchSites',{org_id},filter,
          term=>searchSites(http,credentials,org_id,term));
      },
    },
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const results: INodeExecutionData[] = [];
    const count = this.getInputData().length;
    const retry = this.getNode?.()?.retryOnFail === true;
    const retryError = 'Disable Retry On Fail before running confirmed Mist actions. A retry can repeat changes on earlier items.';
    // n8n retries the entire node, including items that already succeeded.
    if (retry) {
      for (let i=0;i<count;i++) {
        if (this.getNodeParameter('executionMode',i,'preview') !== 'request') continue;
        const selected = (key:string)=>String(this.getNodeParameter(key,i));
        // A diagnostic ping rejects retries before any reads, even on continued errors.
        if (composite(selected('scope'),selected('resource'),selected('operation'))) continue;
        const op = resolveOperation(catalog,selected('scope'),selected('resource'),selected('operation'));
        if (op.api?.confirm && !op.api.previewOnly) throw new NodeOperationError(this.getNode(),retryError,{itemIndex:i});
      }
    }
    let dispatched=0;
    for (let i = 0; i < count; i++) {
      let credentialToken: unknown;
      try {
        const parameters: Record<string, unknown> = {};
        const mode = this.getNodeParameter('executionMode', i, 'preview');
        if (!['preview', 'request'].includes(String(mode))) throw new UserError('Choose Preview or API Request mode');
        for (const name of ['scope', 'resource', 'operation']) parameters[name] = this.getNodeParameter(name, i);
        const credentials = await this.getCredentials('mistTokenApi', i);
        credentialToken = credentials.token;
        const binding = composite(String(parameters.scope),String(parameters.resource),String(parameters.operation));
        if (binding) {
          const json = await executeComposite(binding,options=>this.helpers.httpRequest(options),credentials,mode,
            (name,fallback='')=>this.getNodeParameter(name,i,fallback),count,retry);
          results.push({json,pairedItem:{item:i}});
          continue;
        }
        const operation = resolveOperation(catalog, String(parameters.scope), String(parameters.resource), String(parameters.operation));
        let api = operation.api;
        if (!api) throw new UserError('Missing execution contract');
        if (mode === 'request' && api.previewOnly) throw new UserError('Preview only. This authorization flow does not support Mist API token authentication.');
        if (retry && mode==='request' && api.confirm) throw Error(retryError);
        const confirmed = mode === 'request' && api.confirm && this.getNodeParameter(`confirm_${operation.id}`, i, false) === true;
        if (mode === 'request' && api.confirm && !confirmed) throw new UserError('Enable Confirm Action for this operation before executing');
        if (api.formFields) parameters.binaryField = this.getNodeParameter('binaryField', i, operation.contentTypes.includes('application/json') ? '' : 'data');
        for (const p of operation.parameters.filter(p => p.in === 'path')) {
          const key = 'path_' + p.name;
          const choice = p.slot ? this.getNodeParameter(key + '_slot', i, 'manual') : 'manual';
          if (choice === 'manual') parameters[key] = this.getNodeParameter(key, i, '');
          else {
            parameters[key + '_slot'] = choice;
            if (choice === 'inspect') parameters[key + '_checked'] = this.getNodeParameter(key + '_checked', i, '');
          }
        }
        if (operation.parameters.some(p => p.in === 'query' && !p.required)) {
          if (mode === 'request' && api.pagination) {
            const active = requestInputs(api, this.getNode().typeVersion, (key, fallback) => this.getNodeParameter(key, i, fallback));
            parameters.queryParameters = active.fields;
            api = active.contract;
          } else parameters.queryParameters = this.getNodeParameter('queryParameters', i, {});
        }
        if (operation.api?.timeRange) {
          const range = this.getNodeParameter('timeRange', i, 'manual');
          parameters.timeRange = range;
          const inputs = range === 'custom' ? ['timeAmount', 'timeUnit'] : range === 'dates' ? ['timeStart', 'timeEnd'] : [];
          for (const key of inputs) parameters[key] = this.getNodeParameter(key, i, '');
        }
        for (const p of operation.parameters.filter((p) => p.in === 'query' && p.required)) {
          const raw = 'query_' + p.name;
          const key = p.reference && this.getNodeParameter(raw + '_useList', i, false) === true ? p.reference.inputName : raw;
          parameters[key] = this.getNodeParameter(key, i, '');
        }
        if (operation.hasBody) {
          parameters.bodyMode = operation.bodyEditor ? this.getNodeParameter('bodyMode', i, 'json') : 'json';
          if (operation.bodyEditor && parameters.bodyMode === 'fields') {
            const editor = activeEditor(operation.bodyEditor, parameters);
            parameters[editor.collection] = this.getNodeParameter(editor.collection, i, {});
            for (const field of editor.fields.filter(field => field.required)) {
              const condition = field.reference?.condition;
              const useList = field.reference && (!condition || conditionMatches(condition, this.getNodeParameter(condition.parameter, i, ''))) && this.getNodeParameter(`${field.parameter}_useList`, i, false) === true;
              const key = useList ? `${field.parameter}_selection` : field.parameter;
              parameters[key] = this.getNodeParameter(key, i);
            }
          } else parameters.body = this.getNodeParameter('body', i, '{}');
        }
        for (const guard of operation.selectionGuards ?? []) {
          if (!guard.path[0].startsWith('path_') || !savedMarker(parameters[guard.path[0]])) continue;
          for (const key of guard.parents) {
            if (key === 'lookupOrgId' || key === 'lookupMapId' || key.startsWith('lookupChain_'))
              parameters[key] = this.getNodeParameter(key, i, '');
          }
        }
        const preview = mode === 'preview' ? createPreview(catalog, parameters, credentials) : undefined;
        const previewOutput = mode === 'preview' ? this.getNodeParameter('previewOutput', i, 'request') : undefined;
        const { warnings, ...plan } = preview ? { ...preview.request, warnings: preview.warnings }
          : buildRequest(catalog, parameters, credentials);
        if (warnings?.length) this.addExecutionHints?.({
          type: 'warning', location: 'outputPane', message: `Item ${i + 1}. ${warnings.join(' ')}`,
        });
        if (preview && previewOutput === 'request') {
          results.push({ json: preview as IDataObject, pairedItem: { item: i } });
          continue;
        }
        if (mode === 'preview' && previewOutput !== 'mock' && previewOutput !== 'both') throw new UserError('Choose a Preview Output');
        const fullResponse = this.getNodeParameter('outputMode', i, 'items') === 'full';
        const upload = mode === 'request' && plan.binaryField ? await multipart(this.helpers, i, plan.binaryField, plan.body) : undefined;
        const collect = mode === 'request' && confirmed && operation.command && this.getNodeParameter('collect_' + operation.id, i, false) === true;
        const signal = mode === 'request' ? this.getExecutionCancelSignal?.() : undefined;
        const dispatch = () => {
          if (confirmed) dispatched++;
          return executeApi(options => this.helpers.httpRequest(options), credentials, { ...plan, ...upload }, api, {
            confirmed,
            returnAll: api.pagination ? Boolean(this.getNodeParameter('returnAll', i, false)) : false,
            limit: api.pagination ? Number(this.getNodeParameter('resultLimit', i, 50)) : 50,
            fullResponse:fullResponse || collect, signal,
          });
        };
        const collected = collect ? await collectCommand(operation, plan, credentials,
          Number(this.getNodeParameter('commandTimeout_' + operation.id, i, 30)), signal, dispatch) : undefined;
        const response = mode === 'preview' ? mockResult(operation.id, api, plan) : collected?.response ?? await dispatch();
        const mask = mode === 'request' && (this.getNodeParameter('responseOptions', i, {}) as IDataObject)?.includeSecrets !== true;
        const rules = outputRules[operation.id as keyof typeof outputRules];
        const protect = (value:unknown, paths:string[][] = []) =>
          mask ? previewValue(value,paths,credentials.token,0,true) : value;
        const records = mask ? response.records.map(row => protect(row,rules?.rows) as IDataObject) : response.records;
        let output = fullResponse ? [{
          data: records, complete: response.complete,
          ...(mode==='request'?responseEvidence(operation.id,response,plan.url):{}),
          pages: response.pages.map(page => ({
            statusCode: page.statusCode,
            ...(page.searchMetadata && {metadata:page.searchMetadata}),
            headers: Object.fromEntries(Object.entries(page.headers).filter(([key]) =>
              ['content-type', 'x-page-total', 'x-page-limit', 'x-page-page', 'x-request-id'].includes(key))),
            ...((api.response === 'results' || api.pagination === 'nested' || api.series) && page.body && typeof page.body === 'object'
              ? { metadata: protect(Object.fromEntries(Object.entries(page.body).filter(([key, value]) => api.series ? !Array.isArray(value) : key !== 'results')),rules?.metadata) } : {}),
          })),
        }] : records;
        if (collected) output = [{ response:output.length === 1 ? output[0] : output, commandResult:protect(collected.commandResult) }];
        if (previewOutput === 'both') {
          const combined = { ...preview, mockResponse: fullResponse ? output[0] : output };
          results.push({ json: JSON.parse(redacted(JSON.stringify(combined), credentials.token)), pairedItem: { item: i } });
          continue;
        }
        const binary = response.binary && {
          data: await this.helpers.prepareBinaryData(response.binary, operation.id, response.pages[0].headers['content-type']?.split(';')[0]),
        };
        for (const row of output) results.push({
          json: JSON.parse(redacted(JSON.stringify(row), credentials.token)) as IDataObject,
          ...(binary && { binary }), pairedItem: { item: i },
        });
      } catch (error) {
        const warning = dispatched && count>1 ? ' Check Mist before rerunning this batch. Confirmed attempts so far: '+dispatched+'.' : '';
        const message = redacted(error instanceof Error ? error.message : 'Unable to process Mist request', credentialToken) + warning;
        const diagnostic = error instanceof MistApiError ? error.diagnostics : undefined;
        const diagnostics = diagnostic && Object.fromEntries(Object.entries(diagnostic).map(([key, value]) =>
          [key, typeof value === 'string' ? redacted(value, credentialToken) : value]));
        if (this.continueOnFail()) {
          results.push({ json: { error: message, ...(diagnostics && { diagnostics }) }, pairedItem: { item: i } });
        } else throw nativeFailure(this.getNode(), message, i, error instanceof SetupError ? {statusCode:error.statusCode} : diagnostic && {
          description: redacted(diagnostic.action, credentialToken), statusCode: diagnostic.statusCode, diagnostics,
        });
      }
    }
    return [results];
  }
}
