import { compileComposites } from './composite-actions.mjs';
import { dropdownLabels, confirmationHint, compactSelector, checkHints } from './editor-copy.mjs';
import {creationReferences} from './creation-references.mjs';
import {continuationCoverage} from './continuation-coverage.mjs';
import {cleanupCoverage} from './cleanup-coverage.mjs';
import {deferredPagination} from './deferred-pagination.mjs';
import {headerCoverage,headerLabReport} from './header-pagination.mjs';
import { compileResponses } from './response-advisories.mjs';
import { compileCountPaths } from './count-search-paths.mjs';
import { liveCoverage } from './live-coverage.mjs';
import { compileStreams, streamChanges } from './websocket-streams.mjs';
import { compileRegistration, registrationReport } from './webhook-registration.mjs';
import { compileWebhooks } from './webhooks.mjs';
import { savedWorkflows } from './compatibility.mjs';
import { compileCommands } from './command-results.mjs';
import { compileSemantics } from './parameter-semantics.mjs';
import { compileQueryCsv, csvInput } from './query-csv.mjs';
import { compileQueryChecks } from './query-constraints.mjs';
import { parameterReview } from './parameter-review.mjs';
import { parameterCoverage } from './parameter-validation.mjs';
import { payloadCoverage, compilePayloads, payloadRequest } from './payload-validation.mjs';
import { compilePreviewRedaction, compileOutputRedaction } from './preview-redaction.mjs';
import { addAssignmentPaths } from './assignment-paths.mjs';
import { pathReport } from './path-report.mjs';
import { selectionGuards } from './selection-guards.mjs';
import { compileErrors } from './error-contracts.mjs';
import { addTimeRange, timeInputs, friendlyModes } from './time-range.mjs';
import { generateMocks } from './mock-responses.mjs';
import { dictionaryResolver } from './dictionary-references.mjs';
import { interfaceResolver } from './device-interfaces.mjs';
import { observedResolver } from './observed-values.mjs';
import { dependentResolver } from './dependent-references.mjs';
import { scopedResolver } from './scoped-references.mjs';
import { existingValueResolver } from './existing-values.mjs';
import { parentResolver } from './parent-resolution.mjs';
import { apiContract } from './api-contracts.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { bodyGuidance, parameterField, resolveSchema } from './oas-schema.mjs';
import { addResourceLookups, coverageMarkdown } from './resource-lookups.mjs';
import { editorCoverage, simplifiedEditor } from './body-editors.mjs';
import { addObjectReferences, objectReferenceMarkdown, referenceGapMarkdown } from './object-references.mjs';

export function dereference(spec, value) {
  const seen = new Set();
  while (value?.$ref) {
    const ref = value.$ref;
    if (!ref.startsWith('#/') || seen.has(ref)) throw new Error(`Unsupported or circular reference: ${ref}`);
    seen.add(ref);
    value = ref.slice(2).split('/').reduce((v, part) => v?.[part.replaceAll('~1', '/').replaceAll('~0', '~')], spec);
    if (!value) throw new Error(`Unresolved reference: ${ref}`);
  }
  return value;
}

export function humanize(value) {
  const result = value.replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replaceAll('_', ' ').trim();
  return result.charAt(0).toUpperCase() + result.slice(1);
}

const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const verbs = new Set(['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'trace']);

function resourceLocator(name, displayName, required, method, dependencies = []) {
  return { displayName, name, type: 'resourceLocator', required, default: { __rl: true, mode: 'id', value: '' },
    description: 'Search the scoped resource list or enter an ID directly. Expressions and legacy string IDs are supported. Loading lists uses the selected Mist credential.',
    modes: [
      { displayName: 'From List', name: 'list', type: 'list', typeOptions: { searchListMethod: method, searchable: true } },
      { displayName: 'By ID', name: 'id', type: 'string', placeholder: `${displayName} ID` },
    ], typeOptions: { loadOptionsDependsOn: ['executionMode', 'allowLiveLookups', ...dependencies] },
  };
}

function organizationLocator(name, displayName, required) {
  const field = resourceLocator(name, displayName, required, 'searchOrganizations');
  field.description = 'Select an organization or enter its ID. Leave the ID empty to use the credential organization. With a credential organization configured, the list shows that organization.';
  field.modes[1].placeholder = 'Uses the credential organization when empty';
  return field;
}

export function createCatalog(spec, classification, apiOverrides = { operations: {} }, bodyEditors = { operations: {} }, countPaths = []) {
  const scopes = classification.scopes.map(({ id, name }) => ({ id, name }));
  const resources = new Map();
  const ids = new Set();
  const operations = [];
  const usedSeries = new Set();
  for (const [path, pathItem] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(pathItem)) {
      if (!verbs.has(method)) continue;
      const id = operation.operationId;
      if (!id || ids.has(id)) throw new Error(`Missing or duplicate operationId: ${method} ${path} (${id})`);
      ids.add(id);
      const override = classification.operations[id] ?? {};
      const prefix = path.match(/^\/api\/v1\/([^/]+)/)?.[1];
      const scope = classification.scopes.find((s) => override.scope ? s.id === override.scope : s.prefixes.includes(prefix));
      if (!scope) throw new Error(`Unclassified operation: ${method} ${path}`);
      const tag = operation.tags?.[0] ?? prefix;
      const installerResource = scope.id === 'installer'
        ? (path.includes('/maps') ? 'Maps' : humanize(path.match(/\/orgs\/\{org_id\}\/([^/]+)/)?.[1] ?? 'RRM'))
        : undefined;
      const resourceName = override.resourceName ?? installerResource ?? classification.resourceNames[`${scope.id}:${tag}`]
        ?? (tag.replace(new RegExp(`^(?:${scope.stripTagPrefix})(?:\\s+|$)`), '').trim() || 'Details');
      const resourceId = override.resourceId ?? `${scope.id}:${slug(resourceName)}`;
      const existing = resources.get(resourceId);
      if (existing && existing.name !== resourceName) throw new Error(`Resource slug collision: ${resourceId}`);
      resources.set(resourceId, { id: resourceId, scope: scope.id, name: resourceName });

      const parameters = new Map();
      for (const reference of [...(pathItem.parameters ?? []), ...(operation.parameters ?? [])]) {
        const p = dereference(spec, reference);
        const schema = { ...resolveSchema(spec, p.schema ?? {}) };
        if (schema.items) schema.items = resolveSchema(spec, schema.items);
        parameters.set(`${p.in}:${p.name}`, {
          name: p.name, in: p.in, required: p.required ?? p.in === 'path',
          description: p.description ?? '', schema,
        });
      }
      const body = payloadRequest(spec, operation, apiOverrides.payloadExceptions?.[id]);
      const editor = ['post', 'put'].includes(method) && simplifiedEditor(spec, body, id, bodyEditors.operations[id]);
      if (bodyEditors.operations[id] && !editor) throw new Error(`Invalid legacy body editor: ${id}`);
      const title = override.name ?? humanize(id);
      operations.push({
        id, scope: scope.id, resource: resourceId, name: title,
        method: method.toUpperCase(), path, description: operation.description ?? '',
        parameters: [...parameters.values()], hasBody: Boolean(body), bodyRequired: body?.required ?? false,
        contentTypes: Object.keys(body?.content ?? {}), deprecated: operation.deprecated ?? false,
        ...(body ? { payload: bodyGuidance(spec, body) } : {}),
        api: apiContract(spec, method, operation, [...parameters.values()], body, apiOverrides.operations[id], apiOverrides.alignedSeries, usedSeries, path),
        ...(editor && { bodyEditor: editor }),
      });
    }
  }
  for (const id of Object.keys(bodyEditors.operations)) if (!ids.has(id)) throw new Error(`Unknown body editor operation: ${id}`);
  for (const name of Object.keys(apiOverrides.alignedSeries ?? {})) {
    if (!usedSeries.has(name)) throw new Error('Unused aligned series policy: ' + name);
  }
  for (const id of Object.keys(apiOverrides.operations)) if (!ids.has(id)) throw new Error(`Unknown API override: ${id}`);
  operations.sort((a, b) => a.id.localeCompare(b.id, 'en'));
  countPaths.push(...compileCountPaths(spec, operations, apiOverrides.countSearchPaths));
  const clouds = spec.servers.map((server) => {
    const url = new URL(server.url);
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.pathname !== '/') throw new Error(`Invalid OAS server: ${server.url}`);
    return { name: server.description.replace(/^Mist /, ''), host: url.hostname };
  });
  return { version: spec.info.version, scopes, clouds, resources: [...resources.values()].sort((a, b) => a.id.localeCompare(b.id, 'en')), operations };
}

export function createProperties(catalog, classification, strict = false) {
  const labels = dropdownLabels(catalog.operations, classification.actionLabels, strict);
  const lookupDefinitions = new Map((catalog.resourceLookups ?? []).map(lookup => [lookup.lookupId, lookup]));
  const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const properties = [{
    displayName: 'Scope', name: 'scope', type: 'options', noDataExpression: true,
    options: catalog.scopes.map((s) => ({ name: s.name, value: s.id })), default: 'orgs',
    description: 'The API scope to browse; this does not grant access to that scope',
  }];
  for (const scope of catalog.scopes) {
    const resources = catalog.resources.filter((r) => r.scope === scope.id);
    const desired = classification.defaultResources[scope.id];
    properties.push({
      displayName: 'Resource', name: 'resource', type: 'options', noDataExpression: true,
      displayOptions: { show: { scope: [scope.id] } },
      options: resources.map((r) => ({ name: r.name, value: r.id })),
      default: resources.some((r) => r.id === desired) ? desired : resources[0].id,
    });
    for (const resource of resources) {
      const operations = catalog.operations.filter((o) => o.resource === resource.id);
      properties.push({
        displayName: 'Operation', name: 'operation', type: 'options', noDataExpression: true,
        displayOptions: { show: { scope: [scope.id], resource: [resource.id] } },
        options: operations.map((o) => ({
          name: labels.get(o.id), value: o.id, action: `${scope.name}: ${o.name}`,
          description: `${o.method} ${o.requestPath ?? o.path}${o.deprecated ? ' (deprecated)' : ''}` +
            (o.description ? ' — ' + escapeHtml(o.description.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\s+/g,' ').slice(0,600)) : ''),
        })),
        default: (operations.find((o) => o.method === 'GET') ?? operations[0]).id,
      });
    }
  }
  // Group equivalent input declarations, keeping context conditions on every field.
  const inputs = new Map();
  function addInput(op, field, extraShow = {}) {
    const key = JSON.stringify([op.scope, op.resource, field, extraShow]);
    const entry = inputs.get(key) ?? { field, scope: op.scope, resource: op.resource, ids: [], extraShow };
    entry.ids.push(op.id); inputs.set(key, entry);
  }
  function referenceInput(reference, location, name, wireName, description = '') {
    const lookup = lookupDefinitions.get(reference.lookup);
    const dependencies = ['scope', 'resource', 'operation', ...(location === 'body' ? ['bodyMode'] : [])];
    if (reference.context === 'existing') dependencies.push(...lookup.parents.map(parent => 'path_' + parent));
    else dependencies.push(reference.context === 'pathMsp' ? 'path_msp_id' : reference.context === 'pathOrganization' ? 'path_org_id' : 'path_site_id');
    if (reference.condition) dependencies.push(reference.condition.parameter);
    const plan = lookupDefinitions.get(reference.lookup)?.plan;
    if (lookup.dependent) {
      const { container, parent, driver } = lookup.dependent;
      dependencies.push(...(container ? [container] : [parent, parent + '_selection', driver].map(key => '&' + key)));
    }
    if (lookup.observed?.timeRange) dependencies.push(...timeInputs);
    if (lookup.observed) dependencies.push(...lookup.observed.inputs,
      ...(lookup.observed.pathFilters ?? []).map(f => f.input));
    if (lookup.interfaces) dependencies.push(lookup.interfaces.input, ...(lookup.interfaces.controls ?? []));
    if (lookup.branch) dependencies.push(...lookup.branch.inputs);
    if (plan?.inputs) dependencies.push(...plan.inputs);
    const input = resourceLocator(reference.multiple ? 'ids' : name, reference.itemName, false, reference.method ?? reference.lookup, dependencies);
    input.description = [description, 'Search the scoped list or enter IDs/expressions. Use either this selector or the raw ID input, not both. Review selected IDs after changing the parent.'].filter(Boolean).join(' ');
    input.hint = reference.context === 'pathMsp' ? 'Loads from the selected MSP.' : reference.context === 'siteOrganization' ? 'Loads from the selected site’s actual organization.' : reference.context === 'pathSite' ? 'Loads from the selected site.' : 'Loads from the action organization, falling back to the credential organization.';
    if (plan) input.hint = plan.hint;
    if (lookup.dependent) input.hint = 'Select ' + lookup.dependent.parent + ' in this ' + (lookup.dependent.container ? 'form' : 'row') + ' first.';
    if (lookup.branch) input.hint = 'First choose ' + lookup.branch.field + ' (' + Object.keys(lookup.branch.cases).join(', ') + ').';
    if (lookup.collection && reference.condition) input.hint = 'Available when ' + reference.condition.field + ' is ' + [reference.condition.equals].flat().join(', ') + '.';
    if (lookup.eligibility) {
      input.displayOptions = { show: { ['/' + reference.condition.parameter]: [reference.condition.equals] } };
      input.hint = 'Available for ' + reference.condition.equals + ' only. ' + lookup.hint + '. Mist checks license eligibility. Use By ID for other destinations.';
      input.description = [description, input.hint].filter(Boolean).join(' ');
    }
    if (lookup.modelFilter) {
      input.hint = 'Select one ' + reference.itemName + '. Statistics may omit devices. Use By ID if needed. The selection is sent as a one-item array.';
      input.description += ' ' + input.hint;
    } else if (lookup.statistics && lookup.kind === 'collection') input.hint += ' Device statistics may omit configured APs. Use By ID if needed.';
    if (lookup.interfaces) {
      input.hint = lookup.hint + ' Results may be incomplete. Use By ID for other interfaces.';
      input.description += ' ' + input.hint;
    }
    if (lookup.observed) {
      input.hint = 'Observed values from up to ' + lookup.observed.limit + ' records. Results may be incomplete. Use By ID for missing values.';
      if (lookup.observed.variant) input.hint += ' Only available for ' + lookup.observed.variant.key + '=' + lookup.observed.variant.value + '. Use the raw filter for wildcards.';
      if (lookup.observed.assignment) input.hint = 'Shows IDs already in use from up to ' + lookup.observed.limit +
        ' records in this scope. Names identify examples using the ID. Use By ID for unlisted values.';
      if (lookup.observed.pathFilters) input.hint += ' Matches the selected client. Reselect after changing clients.';
      else if (lookup.observed.local?.includes('mac')) input.hint += ' Set the MAC first to narrow the list.';
      input.description += ' ' + input.hint;
    }
    if (lookup.kind === 'pathId' || lookup.kind === 'currentScalar') {
      input.hint = lookup.kind === 'pathId' ? 'Reuse the ID entered in the action path. No Mist request is made.'
        : lookup.assignment?.steps.some(step => step.array)
          ? 'Shows IDs used across all saved rows of this object. Use By ID for other values.'
          : 'Only the current ID on the selected object is shown. Use By ID to change it.';
      input.description = [description, input.hint, 'Review the ID after changing the selected object.'].filter(Boolean).join(' ');
    }
    if (lookup.existingOnly) input.hint = 'Shows existing mappings from the saved settings only. Use By ID for other values.';
    if (lookup.existing) input.hint = 'Shows existing assignments for this scope only. Use By ID for other values.';
    else input.hint += ' Review selections after changing the parent.';
    if (reference.nullable) input.hint += ' To send null, use a null expression or JSON null.';
    compactSelector(input, lookup, reference);
    if (plan?.bridge) {
      const parent = resourceLocator('lookupParent', plan.label + ' for Lookup', false, 'parent_' + (reference.method ?? reference.lookup), [...dependencies]);
      parent.default.mode = 'list';
      parent.hint = (reference.condition ? 'Choose ' + reference.condition.equals + ' for ' + reference.condition.field + ' first. ' : '') +
        'Used only for searching. This value is never sent with the action.';
      input.typeOptions.loadOptionsDependsOn.push('&lookupParent');
      input.name = reference.multiple ? 'ids' : 'id';
      input.required = true;
      if (reference.multiple) Object.assign(input.typeOptions, { multipleValues: true, multipleValueButtonText: 'Add ' + reference.itemName });
      return { displayName: `${reference.displayName} (${wireName})`, name, type: 'fixedCollection',
        default: { selection: { lookupParent: parent.default, ...(reference.multiple ? { ids: [] } : { id: input.default }) } },
        placeholder: 'Add Selection', description: input.description, typeOptions: { multipleValues: false },
        options: [{ displayName: 'Selection', name: 'selection', values: [parent, input] }] };
    }
    if (!reference.multiple) return { ...input, displayName: `${reference.displayName} (${wireName})` };
    input.required = true;
    input.typeOptions.multipleValues = true;
    input.typeOptions.multipleValueButtonText = `Add ${reference.itemName}`;
    // One fixed group preserves an empty list and the optional-field delete control.
    return { displayName: `${reference.displayName} (${wireName})`, name, type: 'fixedCollection', default: { selection: { ids: [] } },
      ...(lookup.observed && { hint: input.hint }), placeholder: 'Add Selection', description: input.description + (reference.wire === 'csv' ? ' At least one ID is required; selected IDs become a comma-separated query value.' : ' An added field with no entries sends an empty list.'),
      typeOptions: { multipleValues: false }, options: [{ displayName: 'Selection', name: 'selection', values: [input] }],
    };
  }
  function nestedInput(field, input) {
    if (!field.children) return input;
    const decorate = options => options.flatMap(option => {
      const child = field.children.find(c => c.name === option.name);
      if (!child) throw new Error(`Unknown nested form field: ${field.name}.${option.name}`);
      if (!child.reference) return [nestedInput(child, option)];
      const ref = child.reference;
      if (ref.wire === 'dictionary') {
        const key = referenceInput(ref, 'body', 'key', child.name, option.description);
        const value = parameterField({ name: 'value', schema: child.schema.additionalProperties }, 'value');
        const rows = { displayName: ref.displayName, name: ref.inputName, type: 'fixedCollection',
          description: option.description, placeholder: 'Add ' + ref.itemName, default: { entry: [] },
          typeOptions: { multipleValues: true }, options: [{ name: 'entry', displayName: ref.itemName, values: [
            { ...key, displayName: ref.itemName, required: true },
            { ...value, displayName: ref.valueLabel, required: true },
          ] }] };
        return [rows, option];
      }
      return [referenceInput(ref, 'body', ref.inputName, child.name, option.description),
        { ...option, displayName: `${ref.itemName} ${ref.multiple ? 'IDs' : 'ID'} (${child.name})` }];
    });
    if (field.encoding === 'object') return { ...input, options: decorate(input.options) };
    return { ...input, options: input.options.map(group => ({ ...group, values: group.values.map(option =>
      option.name === '_optional' ? { ...option, options: decorate(option.options) } : decorate([option])[0]) })) };
  }
  for (const op of catalog.operations) {
    const pathNames = new Set(op.parameters.filter(p => p.in === 'path').map(p => p.name));
    const lookupOrg = Object.values(op.lookups ?? {}).some(key => lookupDefinitions.get(key)?.parents.includes('org_id')) && !pathNames.has('org_id');
    if (lookupOrg) addInput(op, organizationLocator('lookupOrgId', 'Organization for Resource Lookup', false));
    if (op.deprecated) addInput(op,{displayName:'Deprecated in the pinned Mist API. Review the replacement before testing.',name:'deprecatedNotice',type:'notice',default:''});
    if (op.api.previewOnly) addInput(op, { displayName:'Preview only. This authorization flow does not support Mist API token authentication.', name:'authNotice', type:'notice', default:'' });
    if (op.api.confirm && !op.api.previewOnly) {
      addInput(op, { displayName: escapeHtml(op.method + ' ' + (op.requestPath ?? op.path)), name: 'confirmationRoute',
        type: 'notice', default: '' }, { executionMode: ['request'] });
      addInput(op, {
      displayName: 'Confirm Action', name: `confirm_${op.id}`, type: 'boolean', default: false, noDataExpression: true,
      description: op.api.effect ? 'Whether to send this sensitive GET once per input item. Verify the target and protect execution output.' : 'Whether to send this potentially destructive action once per input item. Check the target and payload before enabling.',
      hint: confirmationHint(op.api.effect),
      }, { executionMode: ['request'] });
    }
    if (op.command) {
      const toggle = 'collect_' + op.id;
      addInput(op, { displayName:'Collect Command Results', name:toggle, type:'boolean', default:false, noDataExpression:true,
        description:'Whether to subscribe before submission and wait for matching session output. Missing acknowledgment prevents dispatch. Partial or unknown outcomes must be checked before repeating the command.' }, { executionMode:['request'] });
      addInput(op, { displayName:'Collection Timeout (Seconds)', name:'commandTimeout_' + op.id, type:'number', default:30,
        typeOptions:{ minValue:1, maxValue:120, numberPrecision:0 }, description:'Maximum collection time including subscription. An in-flight HTTP request may finish later.' },
        { executionMode:['request'], [toggle]:[true] });
    }
    if (op.api.pagination) {
      addInput(op, { displayName: 'Return All', name: 'returnAll', type: 'boolean', default: false, description: op.api.termination === 'emptyArrayPage'
        ? 'Whether to fetch all pages. An empty first array without paging headers is assumed complete. Populated results require paging headers. Use Limit for bounded reads.'
        : op.api.pagination === 'emptyPage' || op.api.termination === 'emptyPage'
        ? 'Whether to continue until Mist returns an empty page, including a final check after a short page. This assumes empty-page termination and stops with an error at the safety bounds.'
        : 'Whether to fetch every page, up to 10,000 records / 100 pages. Reaching a safety bound fails clearly rather than returning an incomplete list.' }, { executionMode: ['request'] });
      addInput(op, { displayName: 'Limit', name: 'resultLimit', type: 'number', default: 50, typeOptions: { minValue: 1, maxValue: 10000, numberPrecision: 0 }, description: op.api.series ? 'Maximum number of aligned time samples to return in one object' : 'Maximum number of records to return' }, { executionMode: ['request'], returnAll: [false] });
    }
    for (const p of op.parameters.filter((p) => p.in === 'path').sort((a, b) => op.path.indexOf(`{${a.name}}`) - op.path.indexOf(`{${b.name}}`))) {
      if (p.slot) {
        const name = 'path_' + p.name;
        const manual = parameterField(p, name);
        const label = humanize(p.name.replace(/_/g, ' '));
        const options = p.slot.values.map(n => ({ name:'Slot ' + n, value:String(n) }));
        if (p.slot.detail) options.push({ name:'Check Existing Slots', value:'inspect' });
        options.push({ name:'Enter Manually', value:'manual' });
        addInput(op, { displayName:label, name:name + '_slot', type:'options', options, default:'manual',
          hint:p.slot.detail ? 'Choose a suggested slot or check the selected device for reported attachments.' :
            'These slot numbers come from the API schema. Occupancy is unknown.' });
        addInput(op, { ...manual, displayName:'Manual ' + label, required:true }, { [name + '_slot']:['manual'] });
        if (p.slot.detail) {
          const field = resourceLocator(name + '_checked', 'Reported Slots', true, 'numberedSlots',
            p.slot.detail.parents.map(parent => 'path_' + parent));
          field.default.mode = 'list';
          field.modes = field.modes.filter(mode => mode.name === 'list');
          field.description = 'Read the selected object to see which slots report an attachment. Missing data cannot prove a slot is empty.';
          addInput(op, field, { [name + '_slot']:['inspect'] });
        }
        continue;
      }
      const definition = lookupDefinitions.get(op.lookups?.[p.name]);
      const displayName = ({ org_id: 'Organization', site_id: 'Site', msp_id: 'MSP', device_id: 'Device', mxedge_id: 'Mist Edge', wlan_id: 'WLAN', psk_id: 'PSK', deviceprofile_id: 'Device Profile', sitegroup_id: 'Site Group', networktemplate_id: 'Network Template', rftemplate_id: 'RF Template', sitetemplate_id: 'Site Template', secintelprofile_id: 'SecIntel Profile', apitoken_id: 'API Token', sso_id: 'SSO', ssorole_id: 'SSO Role' })[p.name] ?? humanize(p.name.replace(/_id$/, '').replace(/_/g, ' '));
      const dependencies = definition?.parents.map(parent => parent === 'org_id' && !pathNames.has(parent) ? 'lookupOrgId' : `path_${parent}`) ?? [];
      for (const step of definition?.chain?.steps ?? []) {
        const label = step.parameter === 'org_id' ? 'Organization' : humanize(step.parameter.replace(/_id$/, ''));
        const parent = resourceLocator(step.input, label + ' for Lookup', false, step.method, [...dependencies]);
        parent.default.mode = 'list';
        parent.hint = 'Used only to load choices. Leave blank for manual entry.';
        addInput(op, parent);
        dependencies.push(step.input);
      }
      if (definition?.reviewed?.wired) dependencies.push('queryParameters');
      if (definition?.reviewed?.bridge) {
        const parent = resourceLocator('lookupMapId', 'Map for Lookup', false, definition.reviewed.bridge, ['path_site_id']);
        parent.default.mode = 'list';
        parent.hint = 'Used only to find SDK clients. Leave blank for manual client IDs.';
        addInput(op, parent);
        dependencies.push('lookupMapId');
      }
      const field = definition ? resourceLocator(`path_${p.name}`, displayName, p.name !== 'org_id', definition.lookupId, dependencies) : parameterField(p, `path_${p.name}`);
      if (p.name === 'scope' && op.lookups?.scope_id) field.displayName = 'SLE Scope';
      if (definition?.reviewed) field.hint = (definition.reviewed.observed
        ? 'Suggestions from recent observations may be incomplete. '
        : 'Suggestions are limited to the selected scope. ') + 'Verify the target before use. By ID accepts other values.';
      if (definition?.chain) {
        field.displayName = displayName.replace(/mac$/i,'MAC').replace(/^sdkclient$/i,'SDK Client');
        field.hint = (definition.chain.observed ? 'Observed IDs may be incomplete.' : 'Only devices in the selected organization are listed.') +
          ' Up to 500 records. By ID works without lookup parents.';
      }
      if (definition?.reviewed?.inventory) {
        field.displayName = displayName.toUpperCase();
        field.hint = (definition.reviewed.inventory.require
          ? 'Choose the intended FPC0 from site-assigned switches without reported VC membership. Verify model and site compatibility.'
          : 'Physical FPC0 MACs reported for existing Virtual Chassis.') +
          ' Searches up to 500 switch inventory records. Use By ID if inventory access is unavailable.';
      }
      if (definition?.assignmentSources) {
        field.hint = 'IDs observed in this organization, with an example of where each is used. Up to 500 records per source. Use By ID for unused or missing objects.';
      }
      if (definition?.metricPlan) {
        const plan = definition.metricPlan;
        field.displayName = { scope: 'SLE Scope ID', supported: 'SLE Metric', strings: 'Classifier', dictionary: 'Insight Metric' }[plan.kind];
        field.hint = plan.kind === 'scope' ? 'Choose an SLE scope first. Site reuses the selected site. Device and recent client lists may be incomplete.'
          : plan.kind === 'supported' ? 'Supported metrics for this scope. Enabled metrics are marked.'
          : plan.kind === 'strings' ? 'Choose a metric first to list its classifiers.'
          : 'Insight metrics for ' + plan.entity + ' scope.' + (op.api.metricWindow === 'window'
            ? ' A metric with an SLE baseline may still be unavailable for anomalies.' : '');
      }
      if (definition?.projection) field.hint = (definition.projection.observed
        ? 'Suggestions from recent records may be incomplete. '
        : 'Suggestions are limited to the selected scope. ') + 'Up to 500 choices. Use By ID for other values.';
      if (definition) compactSelector(field, definition);
      field.required = p.name !== 'org_id';
      if (p.name === 'org_id') {
        if (!definition) field.default = '';
        field.placeholder = 'Uses the credential organization ID when left empty';
        if (definition) field.modes.find(mode => mode.name === 'id').placeholder = field.placeholder;
        field.description += '. Optional override: falls back to the organization ID in the selected credential. Required if that credential has no organization ID.';
      }
      addInput(op, field);
    }
    const queries = op.parameters.filter((p) => p.in === 'query');
    for (const p of queries.filter((p) => p.required)) {
      const key = 'query_' + p.name;
      const raw = { ...parameterField(p, key), required: true };
      if (p.name === 'model' && p.schema.type === 'string' && /device model/i.test(p.description ?? ''))
        raw.hint = 'Use the exact model spelling and capitalization from List Device Models.';
      if (!p.reference) {
        addInput(op, raw);
        continue;
      }
      const toggle = key + '_useList';
      addInput(op, { displayName: 'Select ' + humanize(p.name.replace(/_id$/, '').replaceAll('_', ' ')) + ' From List',
        name: toggle, type: 'boolean', noDataExpression: true, default: false,
        description: 'Whether to use observed values for this required query parameter' });
      addInput(op, raw, { [toggle]: [{ _cnd: { not: true } }] });
      const selector = referenceInput(p.reference, 'query', p.reference.inputName, p.name, p.description);
      selector.required = true;
      selector.default.mode = 'list';
      addInput(op, selector, { [toggle]: [true] });
    }
    if (op.api.timeRange) addTimeRange(addInput, op);
    const optionalQueries = queries.filter((p) => !p.required);
    const queryInputs = parameters => parameters.flatMap(p => {
      const field = parameterField(p, p.name);
      if (op.api.timeRange && ['start','end','duration'].includes(p.name)) {
        field.displayOptions = { hide: { '/timeRange': friendlyModes } };
      }
      if (p.csv) {
        delete field.placeholder;
        field.hint = 'For a list, remove this field and add its Multiple Values option.';
        return [field, csvInput(p, field)];
      }
      return p.reference ? [referenceInput(p.reference, 'query', p.reference.inputName, p.name, p.description), field] : [field];
    });
    if (optionalQueries.length) addInput(op, {
      displayName: 'Query Parameters', name: 'queryParameters', type: 'collection', default: {},
      placeholder: 'Add Query Parameter',
      description: 'Optional query parameters defined for this operation. Only added fields are included.',
      options: queryInputs(optionalQueries),
    }, op.api?.pagination ? { executionMode: ['preview'] } : {});
    // n8n drops hidden fields during workflow normalization, before execute() runs.
    if (op.api.savedQuery) addInput(op, {
      displayName: 'Saved Query Parameters', name: 'queryParameters', type: 'collection', default: {},
      placeholder: 'Add Saved Parameter', options: queryInputs(optionalQueries),
      hint: 'Version 1 uses these for one request with default paging and empty Filters. Populated Filters take precedence.',
    }, { executionMode: ['request'], '@version': [1] });
    if (op.api?.pagination) {
      const filters = optionalQueries.filter(p => !['page', 'limit', op.api.cursorKey].includes(p.name));
      if (filters.length) addInput(op, { displayName: 'Filters', name: 'apiFilters', type: 'collection', default: {}, placeholder: 'Add Filter', options: queryInputs(filters) }, { executionMode: ['request'] });
    }
    if (op.hasBody) {
      if (op.api.formFields) addInput(op, {
        displayName: 'Input Binary Field', name: 'binaryField', type: 'string',
        default: op.contentTypes.includes('application/json') ? '' : 'data',
        description: 'Name of the n8n binary property to upload as file. Leave blank for JSON on dual-format actions. For multipart uploads supply other form fields in Body (JSON).',
        hint: 'Multipart fields: ' + op.api.formFields.join(', '),
      });
      const payload = op.payload;
      const required = payload.required.length ? payload.required.map(escapeHtml).join(', ') : 'none declared at the schema root';
      addInput(op, {
        displayName: `Payload: ${escapeHtml(payload.contentType ?? 'unspecified content type')}. Required root fields: ${required}. ${payload.variants ? `${payload.variants} schema alternatives${payload.discriminator ? ` selected by ${escapeHtml(payload.discriminator)}` : ''}; required fields can differ by alternative. ` : ''}${escapeHtml(payload.description)}`,
        name: 'payloadSummary', type: 'notice', default: '',
      });
      if (op.bodyEditor) {
        addInput(op, {
          displayName: 'Specify Body', name: 'bodyMode', type: 'options', default: 'json', noDataExpression: true,
          hint: 'Switching modes resets the other mode’s inputs.' +
            (op.contentTypes.length > 1 ? ' For file uploads choose Raw JSON and set Input Binary Field.' : ''),
          options: [{ name: 'Simplified', value: 'fields', description: 'Add fields and fill in nested attributes' }, { name: 'Raw JSON', value: 'json', description: 'Provide the complete body as JSON or an expression' }],
        });
        const bodyInput = field => {
          if (!field.reference) return nestedInput(field, field.input);
          return referenceInput(field.reference, 'body', field.reference.inputName, field.name, field.input.description);
        };
        const split = op.bodyEditor.split;
        const original = split ? { ['path_' + split.path]:[{ _cnd:{ not:split.equals } }] } : {};
        if (split) addInput(op, { displayName:'Body Fields', name:split.editor.collection, type:'collection', default:{},
          placeholder:'Add Field', options:split.editor.fields.map(bodyInput) }, { bodyMode:['fields'], ['path_' + split.path]:[split.equals] });
        for (const field of op.bodyEditor.fields.filter(field => field.required)) {
          const show = { bodyMode: ['fields'], ...original };
          if (field.reference) {
            // Keep the original raw parameter and default for saved workflows.
            const condition = field.reference.condition;
            const listShow = condition ? { ...show, [condition.parameter]: [condition.equals] } : show;
            const toggle = `${field.parameter}_useList`;
            addInput(op, { displayName: `Select ${field.reference.displayName} From List`, name: toggle,
              type: 'boolean', noDataExpression: true, default: false,
              description: 'Whether to use searchable selectors instead of the original required ID input' }, listShow);
            const raw = { ...field.input, name: field.parameter, required: true };
            addInput(op, raw, { ...show, [toggle]: condition ? [{ _cnd: { not: true } }] : [false] });
            // n8n can retain a hidden true toggle after the controlling enum changes.
            if (condition) addInput(op, raw, { ...show, [toggle]: [true], [condition.parameter]: [{ _cnd: { not: condition.equals } }] });
            addInput(op, { ...bodyInput(field), name: `${field.parameter}_selection`, required: true }, { ...show, [toggle]: [true], ...listShow });
          } else addInput(op, { ...bodyInput(field), name: field.parameter, required: true }, show);
        }
        const optional = op.bodyEditor.fields.filter(field => !field.required);
        if (optional.length) addInput(op, {
          displayName: op.bodyEditor.root === 'variant' ? 'Body Type (Choose One)' : 'Body Fields',
          name: op.bodyEditor.collection, type: 'collection', default: {},
          placeholder: op.bodyEditor.root === 'variant' ? 'Choose Body Type' : 'Add Field',
          description: op.bodyEditor.root === 'variant' ? 'Choose exactly one schema. Remove the current type before choosing another.' : 'Only added fields are included. Use Raw JSON for other fields or complex configurations.',
          options: optional.flatMap(field => field.reference ? [bodyInput(field), { ...field.input, displayName: `${field.reference.itemName} ${field.reference.multiple ? 'IDs' : 'ID'} (${field.name})`, description: `${field.input.description}. Raw ID input; choose either this field or the searchable selector, not both.` }] : [bodyInput(field)]),
        }, { bodyMode: ['fields'], ...original });
      }
      const jsonMode = op.bodyEditor ? { bodyMode: ['json'] } : {};
      addInput(op, {
        displayName: 'Body (JSON)', name: 'body', type: 'json', default: '{}', required: op.bodyRequired,
        typeOptions: { rows: 8 },
        description: 'Request body. Enable payload guidance for schema field descriptions and a separate example to copy.',
      }, jsonMode);
      addInput(op, {
        displayName: 'Show Payload Guidance', name: 'showPayloadGuidance', type: 'boolean', default: false,
        description: 'Whether to show OAS field descriptions and a payload example (guidance fields are never sent)',
      }, jsonMode);
      if (payload.fields.length) addInput(op, {
        displayName: 'Browse Available JSON Fields', name: 'payloadFieldReference', type: 'options', noDataExpression: true,
        default: payload.fields[0].path + (payload.fields[0].branch ? `@${payload.fields[0].branch}` : ''),
        hint: 'For reference only. Add fields to Body (JSON) yourself.',
        description: `Searchable OAS field descriptions. Showing ${payload.fields.length} of ${payload.totalFields} inspected fields, with nesting limited to two levels. This is guidance, not full schema validation.`,
        options: payload.fields.map((f) => ({ name: `${f.path} — ${f.type}${f.required ? (f.path.includes('.') ? ' — required within parent' : ' — required') : ''}${f.branch ? ` (${f.branch})` : ''}`,
          value: f.path + (f.branch ? `@${f.branch}` : ''), description: f.description || 'No description provided in the OAS' })),
      }, { ...jsonMode, showPayloadGuidance: [true] });
      // Unique names avoid carrying a previous operation's reference example forward.
      addInput(op, {
        displayName: 'Payload Example (Reference)', name: `payloadExample_${op.id}`, type: 'json',
        default: JSON.stringify(payload.examples[0].value, null, 2),
        typeOptions: { rows: 10, editorIsReadOnly: true },
        description: `${payload.examples[0].name}. Copy the needed fields into Body; this reference is never included in the request.`,
        noDataExpression: true,
      }, { ...jsonMode, showPayloadGuidance: [true] });
    }
  }
  const rank = (name) => name === 'lookupOrgId' ? -2 : name === 'path_msp_id' ? -1 : name === 'path_org_id' ? 0 : name === 'path_site_id' ? 1 : name === 'lookupMapId' || name.startsWith('lookupChain_') ? 1.5 : name.startsWith('path_') ? 2 : name.startsWith('query_') ? 3 : timeInputs.includes(name) ? 3.5 : ['queryParameters', 'apiFilters', 'returnAll', 'resultLimit'].includes(name) ? 4 : name === 'payloadSummary' ? 5 : name === 'bodyMode' ? 6 : name.startsWith('bodyField') ? 7 : name === 'body' ? 8 : name === 'showPayloadGuidance' ? 9 : name === 'payloadFieldReference' ? 10 : 11;
  for (const { field, scope, resource, ids, extraShow } of [...inputs.values()].sort((a, b) => rank(a.field.name) - rank(b.field.name))) {
    properties.push({ ...field, displayOptions: { show: { scope: [scope], resource: [resource], operation: ids, ...extraShow } } });
  }
  for (const resource of catalog.resources) {
    properties.push({
      displayName: 'Choose an Operation from the new list after changing Scope or Resource.',
      name: 'selectionNotice', type: 'notice', default: '',
      displayOptions: {
        show: { scope: [resource.scope], resource: [resource.id] },
        hide: { operation: catalog.operations.filter((o) => o.resource === resource.id).map((o) => o.id) },
      },
    });
  }
  checkHints(properties);
  return properties;
}

async function generate(check) {
  const raw = await readFile('oas/mist.openapi.json');
  const source = JSON.parse(await readFile('oas/source.json', 'utf8'));
  if (createHash('sha256').update(raw).digest('hex') !== source.sha256) throw new Error('OAS checksum mismatch; update provenance deliberately');
  const classification = JSON.parse(await readFile('oas/classification.json', 'utf8'));
  const apiOverrides = JSON.parse(await readFile('oas/api-overrides.json', 'utf8'));
  const creation=creationReferences(JSON.parse(raw),apiOverrides.creationReferences);
  const {spec}=creation;
  const webhooks = compileWebhooks(spec, JSON.parse(await readFile('oas/webhook-overrides.json', 'utf8')));
  if (source.version !== spec.info.version || source.file !== 'mist.openapi.json' || !/^[a-f0-9]{40}$/.test(source.commit)) throw Error('Invalid OAS provenance');
  const bodyEditors = JSON.parse(await readFile('oas/body-editors.json', 'utf8'));
  const countPaths = [];
  const catalog = createCatalog(spec, classification, apiOverrides, bodyEditors, countPaths);
  savedWorkflows(spec,catalog,JSON.parse(await readFile('oas/compatibility.json','utf8')));
  const lookupOverrides = JSON.parse(await readFile('oas/resource-lookups.json', 'utf8'));
  const selectorCoverage = addResourceLookups(spec, catalog, lookupOverrides);
  const objectReferences = JSON.parse(await readFile('oas/object-references.json', 'utf8'));
  const referenceGaps = [];
  const referenceCoverage = addObjectReferences(catalog, { ...objectReferences, resolveDictionary: dictionaryResolver(spec, catalog, objectReferences.dictionaryKeys), resolveInterface: interfaceResolver(spec, catalog, objectReferences.interfaceSources), resolveObserved: observedResolver(spec, catalog), resolveDependent: dependentResolver(spec, catalog), resolveScoped: scopedResolver(spec, catalog), resolveParent: parentResolver(spec, catalog), resolveExisting: existingValueResolver(spec, catalog) }, referenceGaps);
  for(const [id,{field,polygon,list}] of creation.applied){
    const op=catalog.operations.find(o=>o.id===id);
    const ref=op.bodyEditor?.fields.find(f=>f.name===field)?.reference;
    const lookup=catalog.resourceLookups.find(l=>l.lookupId===ref?.lookup);
    if(!lookup||lookup.operationId!==list||lookup.parameter!==field||lookup.identifier!=='id'||ref.multiple||
      lookup.parents.some(k=>!op.parameters.some(p=>p.name===k&&p.in==='path'&&p.required)))throw Error('Missing scoped creation lookup '+id);
    op.creationReference={field,polygon};
    if(polygon){
      const input=resolveSchema(spec,spec.paths[op.path].post.requestBody.content['application/json'].schema);
      const points=resolveSchema(spec,input.properties[polygon.field]).examples?.find(v=>Array.isArray(v)&&v.length>=3&&v.length<=32);
      if(!points||!points.every(v=>polygon.axes.every(k=>Number.isFinite(v[k]))))throw Error('Missing polygon example '+id);
      const example=op.payload.examples[0];
      example.name='Illustrative polygon. Replace the ID and coordinates for your map';
      example.value={...example.value,[field]:'00000000-0000-4000-8000-000000000001',[polygon.field]:points.map(v=>Object.fromEntries(polygon.axes.map(k=>[k,v[k]])))};
    }
  }
  addAssignmentPaths(spec, catalog, selectorCoverage);
  const parameters = parameterCoverage(spec, catalog, apiOverrides.parameterExclusions ?? {});
  const excludedQueries = compileQueryChecks(catalog, apiOverrides.queryCheckExclusions);
  compileQueryCsv(catalog, apiOverrides.queryCsvPolicies);
  compileSemantics(catalog, apiOverrides.semanticPolicies);
  const review = parameterReview(catalog, spec.info.version, excludedQueries);
  const commands = compileCommands(spec, catalog, apiOverrides.commandResults);
  const properties = createProperties(catalog, classification, true);
  const guardedSelections = selectionGuards(catalog, properties);
  // Preserve the saved value through n8n normalization without creating duplicate picker actions.
  const aliases = new Map(catalog.operations.filter(o=>o.legacyIds).map(o=>[o.id,o.legacyIds]));
  for (const property of properties) for (const rule of Object.values(property.displayOptions ?? {})) {
    if (rule.operation) rule.operation = rule.operation.flatMap(id=>[id,...(aliases.get(id) ?? [])]);
  }
  // The host reads input declarations from properties.json. Keep only the codec in the runtime catalog.
  function compact(field) {
    for (const child of field.children ?? []) {
      delete child.description;
      if (!child.reference) delete child.schema;
      compact(child);
    }
  }
  for (const op of catalog.operations) for (const field of [...(op.bodyEditor?.fields ?? []), ...(op.bodyEditor?.split?.editor.fields ?? [])]) {
    delete field.input;
    compact(field);
  }
  const stats = { oasVersion: catalog.version, sourceCommit: source.commit, operations: catalog.operations.length,
    resources: catalog.resources.length, scopes: catalog.scopes.map((s) => ({ ...s, operations: catalog.operations.filter((o) => o.scope === s.id).length, resources: catalog.resources.filter((r) => r.scope === s.id).length })),
    properties: properties.length, guardedSelections, clouds: catalog.clouds.length,
    savedQueryCompatibility: catalog.operations.filter(op => op.api.savedQuery).length,
    timeRanges: catalog.operations.filter(op => op.api.timeRange).length,
    apiOperations: catalog.operations.length, previewOnly:catalog.operations.filter(op=>op.api.previewOnly).length, apiReads: catalog.operations.filter(op => !op.api.confirm && !op.api.previewOnly).length,
    confirmedActions: catalog.operations.filter(op => op.api.confirm && !op.api.previewOnly).length,
    bodyEditors: catalog.operations.filter(op => op.bodyEditor).length,
    objectReferences: { nestedBodyFields: referenceCoverage.filter(entry => entry.field.includes('.')).length, bodyFields: referenceCoverage.filter(entry => entry.location === 'body').length, queryFields: referenceCoverage.filter(entry => entry.location === 'query').length },
    selectors: { parameterTypes: selectorCoverage.filter(entry => entry.covered).length, occurrences: selectorCoverage.reduce((sum, entry) => sum + entry.covered, 0), actions: catalog.operations.filter(op => op.lookups || op.parameters.some(p => p.slot)).length, definitions: catalog.resourceLookups.length } };
  const mock = generateMocks(spec, catalog, JSON.parse(await readFile('oas/mock-overrides.json', 'utf8')));
  for(const [id,{field,polygon}] of creation.applied){
    const fixture=mock.mocks[id];
    if(!fixture.bindings?.body?.some(b=>b.path.length===1&&b.path[0]===field))throw Error('Missing mock creation reference '+id);
    if(polygon)fixture.body[polygon.field]=catalog.operations.find(o=>o.id===id).payload.examples[0].value[polygon.field];
  }
  const errors = compileErrors(spec, catalog, apiOverrides.errorPolicies, apiOverrides.html404Exclusions, apiOverrides.ambiguous400Exclusions);
  const redaction = compilePreviewRedaction(spec, catalog, apiOverrides.previewRedactions);
  const contracts = compilePayloads(spec, catalog, apiOverrides.payloadExceptions, apiOverrides.readOnlyDiscriminators, apiOverrides.payloadFormats, apiOverrides.conditionalExclusions, apiOverrides.combinedObjectProperties, apiOverrides.conditionalRequirements);
  const validation = payloadCoverage(spec, catalog, contracts);
  const paths = pathReport(catalog);
  const ws = compileStreams(spec);
  const oldStreams=await readFile('generated/websocket-coverage.json','utf8').catch(error=>{
    if(error.code!=='ENOENT')throw error;
  });
  if(oldStreams){
    const changes=streamChanges(JSON.parse(oldStreams),ws.report);
    if(changes.length)throw Error(changes.join(', '));
  }
  const registration = compileRegistration(spec, catalog, webhooks.report.topics, JSON.parse(await readFile('oas/webhook-registration.json', 'utf8')));
  const livePolicy=JSON.parse(await readFile('oas/live-overrides.json','utf8'));
  const liveFiles=liveCoverage(spec,catalog,webhooks.report.topics,ws.report.streams,livePolicy,apiOverrides.previewRedactions);
  const headerPages=headerCoverage(spec,catalog);
  const labPages=headerLabReport(headerPages.report,await readFile('docs/header-pagination-lab-review.csv','utf8'),
    JSON.parse(await readFile('docs/live-22-evidence.json','utf8')));
  const deferred=deferredPagination(spec,catalog,labPages.report,headerPages.report,JSON.parse(liveFiles['generated/live-plan.json']),livePolicy.deferredPagination);
  const crudRules=JSON.parse(await readFile('oas/crud-overrides.json','utf8'));
  const cleanup=cleanupCoverage(spec,catalog,headerPages.report,labPages.report,JSON.parse(deferred['generated/deferred-pagination.json']),
    JSON.parse(await readFile('docs/live-25-evidence.json','utf8')),await readFile('docs/live-09-coverage.csv','utf8'),crudRules);
  const continuation=continuationCoverage(spec,catalog,crudRules,JSON.parse(cleanup['generated/cleanup-coverage.json']),
      JSON.parse(await readFile('docs/live-26-evidence.json','utf8')));
  const guarded=continuationCoverage(spec,catalog,crudRules,JSON.parse(continuation['generated/continuation-coverage.json']),
      JSON.parse(await readFile('docs/live-27-evidence.json','utf8')),27);
  const pilots=continuationCoverage(spec,catalog,crudRules,JSON.parse(guarded['generated/guarded-coverage.json']),
      JSON.parse(await readFile('docs/live-28-evidence.json','utf8')),28);
  const responses=compileResponses(spec,catalog,apiOverrides.responseAdvisories,webhooks.report.topics,apiOverrides.previewRedactions,apiOverrides.metadataPolicies,apiOverrides.counterFamilies);
  const files = {
    ...creation.files,
    'generated/statistics-comparison.json': JSON.stringify(responses.statistics.report,null,2)+'\n',
    'docs/header-pagination-lab.md': labPages.markdown,
    'generated/header-pagination-lab.json': JSON.stringify(labPages.report,null,2)+'\n',
    'docs/header-pagination.md': headerPages.markdown,
    'generated/header-pagination.json': JSON.stringify(headerPages.report,null,2)+'\n',
    'docs/counter-families.md': responses.statistics.counters.markdown,
    'generated/counter-families.json': JSON.stringify(responses.statistics.counters.report,null,2)+'\n',
    'docs/configuration-metadata.md': responses.statistics.metadataMarkdown,
    'docs/statistics-comparison.md': responses.statistics.markdown,
    'nodes/Mist/generated/output-redaction.json': JSON.stringify(compileOutputRedaction(spec,catalog,apiOverrides.previewRedactions))+'\n',
    'nodes/Mist/generated/responses.json': JSON.stringify(responses.contracts)+'\n',
    'generated/response-advisory-coverage.json': JSON.stringify(responses.report,null,2)+'\n',
    'docs/response-advisory-coverage.md': responses.markdown,
    'generated/count-search-paths.json': JSON.stringify(countPaths,null,2) + '\n',
    ...liveFiles,
    ...deferred,
    ...cleanup,
    ...continuation,
    ...guarded,
    ...pilots,
    ...continuationCoverage(spec,catalog,crudRules,JSON.parse(pilots['generated/pilot-coverage.json']),
      JSON.parse(await readFile('docs/live-29-evidence.json','utf8')),29),
    'docs/websocket-coverage.md': ws.markdown,
    'generated/websocket-coverage.json': JSON.stringify(ws.report, null, 2) + '\n',
    'docs/webhook-registration.md': registrationReport(registration, webhooks.report.topics, spec.info.version),
    'generated/webhook-registration.json': JSON.stringify(registration, null, 2) + '\n',
    'nodes/Mist/generated/composites.json': JSON.stringify(compileComposites(catalog,properties,registration),null,2) + '\n',
    'docs/webhook-coverage.md': webhooks.markdown,
    'generated/webhook-coverage.json': JSON.stringify(webhooks.report, null, 2) + '\n',
    'generated/webhook-fixtures.json': JSON.stringify(webhooks.fixtures, null, 2) + '\n',
    'docs/command-result-coverage.md': commands.markdown,
    'generated/command-result-coverage.json': JSON.stringify(commands.report, null, 2) + '\n',
    'nodes/Mist/generated/payloads.json': JSON.stringify(contracts) + '\n',
    'generated/parameter-validation-coverage.json': JSON.stringify(parameters.report, null, 2) + '\n',
    'docs/parameter-validation-coverage.md': parameters.markdown,
    'docs/parameter-review.md': review.markdown,
    'generated/parameter-review.json': JSON.stringify(review.report, null, 2) + '\n',
    'generated/payload-validation-coverage.json': JSON.stringify(validation.report, null, 2) + '\n',
    'docs/payload-validation-coverage.md': validation.markdown,
    'generated/preview-redaction.json': JSON.stringify(redaction.report, null, 2) + '\n',
    'docs/preview-redaction.md': redaction.markdown,
    'nodes/Mist/generated/errors.json': JSON.stringify(errors.contracts, null, 2) + '\n',
    'docs/error-coverage.md': errors.markdown,
    'nodes/Mist/generated/mocks.json': JSON.stringify(mock.mocks, null, 2) + '\n',
    'generated/mock-coverage.json': JSON.stringify(mock.coverage, null, 2) + '\n',
    'docs/mock-coverage.md': mock.markdown,
    'nodes/Mist/generated/catalog.json': JSON.stringify(catalog, null, 2) + '\n',
    'nodes/Mist/generated/properties.json': JSON.stringify(properties, null, 2) + '\n',
    'generated/stats.json': JSON.stringify(stats, null, 2) + '\n',
    'generated/selector-coverage.json': JSON.stringify(selectorCoverage, null, 2) + '\n',
    'generated/object-reference-gaps.json': JSON.stringify(referenceGaps, null, 2) + '\n',
    'generated/object-reference-coverage.json': JSON.stringify(referenceCoverage, null, 2) + '\n',
    'docs/object-reference-gaps.md': referenceGapMarkdown(referenceGaps),
    'docs/object-reference-coverage.md': objectReferenceMarkdown(referenceCoverage, referenceGaps),
    'generated/path-selector-gaps.json': JSON.stringify(paths.gaps, null, 2) + '\n',
    'generated/path-selector-bindings.json': JSON.stringify(paths.bindings, null, 2) + '\n',
    'docs/resource-selector-coverage.md': coverageMarkdown(selectorCoverage, catalog) + '\n' + paths.markdown,
    'docs/api-action-coverage.md': '# Mist REST execution contracts\n\nGenerated from the pinned OAS and exceptions. Coverage describes request handling, not live verification. Preview is the default.\n\n| Operation | Method / path | Response | Pagination | Version 1 saved query | Single request evidence | Time range | Confirmation | Request body |\n| --- | --- | --- | --- | --- | --- | --- | --- | --- |\n' + catalog.operations.map(op => `| [${op.id}](live-operations.md#${op.id.toLowerCase()}) | ${op.method} ${op.requestPath ?? op.path} | ${op.api.response} | ${op.api.series ? 'aligned (emptyPage)' : op.api.pagination ?? '—'} | ${op.api.savedQuery ? 'Single request' : '—'} | ${op.api.singlePage ?? '—'} | ${op.api.timeRange ? 'Yes' : '—'} | ${op.api.previewOnly ? 'Preview only' : op.api.confirm ? 'Required' : '—'} | ${op.contentTypes.join(', ') || '—'} |`).join('\n') + '\n',
    'docs/body-editor-coverage.md': editorCoverage(catalog),
  };
  for (const [path, content] of Object.entries(files)) {
    if (check) {
      if (await readFile(path, 'utf8').catch(() => '') !== content) throw new Error(`Generated output is stale: ${path}; run npm run generate`);
    } else {
      await mkdir(resolve(path, '..'), { recursive: true });
      await writeFile(path, content);
    }
  }
  console.log(`${check ? 'Verified' : 'Generated'} ${stats.operations} operations, ${stats.resources} resources, ${stats.scopes.length} scopes, ${stats.properties} fields`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generate(process.argv.includes('--check'));
}
