// The catalog already contains dereferenced OAS request fields and validated list contracts.
const labels = {
  observed_mfg_company: 'Observed BLE Manufacturer ID', observed_last_vlan: 'Observed Last VLAN ID',
  secintelprofile: 'SecIntel Profile', observed_lldp_port: 'Observed LLDP Port', observed_vlan: 'Observed VLAN', ssr: 'SSR Device', dst_org: 'Destination Organization', sdkclient: 'SDK Client', default_idp: 'Default Identity Provider', pbn: 'PBN', sirt: 'SIRT', msp: 'MSP', ap: 'Access Point', org: 'Organization', usermac: 'User MAC',
  evpn_topology: 'EVPN Topology', sso: 'SSO Provider',
  aamwprofile: 'Advanced Anti-Malware Profile', aptemplate: 'AP Template', assetfilter: 'Asset Filter',
  avprofile: 'Antivirus Profile', deviceprofile: 'Device Profile', idpprofile: 'IDP Profile',
  mapstack: 'Map Stack', mxcluster: 'Mist Edge Cluster', mxedge: 'Mist Edge', mxtunnel: 'Mist Tunnel',
  nacportal: 'NAC Portal', nacrule: 'NAC Rule', orggroup: 'Organization Group', psk: 'PSK',
  pskportal: 'PSK Portal', rftemplate: 'RF Template', secpolicy: 'Security Policy', securityzone: 'Security Zone',
  servicepolicy: 'Service Policy', sitegroup: 'Site Group', template: 'WLAN Template',
  wlan: 'WLAN', wxtag: 'WxLAN Tag', wxtunnel: 'WxLAN Tunnel', wxtunnel_remote: 'Remote Tunnel Session',
};

function names(parameter, multiple) {
  const stem = parameter.replace(/_id$/, '');
  const itemName = labels[stem] ?? stem.replace(/template$/, ' template').replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase());
  return { itemName, displayName: !multiple ? itemName : itemName.endsWith('cy') ? itemName.slice(0, -1) + 'ies' : itemName + 's' };
}

export function acceptsCsv(description = '') {
  return description.split(/\.\s+/).some(sentence =>
    /comma[- ]separated/i.test(sentence) && !/not supported|single value|only one|does not support/i.test(sentence));
}

function wireShape(field, location, allowRequired = false, numericBody = false) {
  const s = field.schema;
  if (!s || s.readOnly || s.items?.readOnly || s.enum || s.const !== undefined || s.oneOf || s.anyOf || s.allOf) return;
  const types = [s.type].flat().filter(t => t !== 'null');
  if (types.length !== 1 || (location === 'query' && ((field.required && !allowRequired) || Array.isArray(s.type)))) return;
  if (types[0] === 'array' && s.items?.type === 'string' && !s.items.enum && !s.items.oneOf && !s.items.anyOf && !s.items.allOf) return 'array';
  if ((location === 'query' || numericBody) && types[0] === 'integer' && !field.required) return 'integer';
  if (types[0] !== 'string') return;
  if (location === 'query' && acceptsCsv(field.description)) return 'csv';
  if (!field.name.endsWith('_ids')) return 'scalar';
}

function sourceFor(catalog, op, parameter, rule, location) {
  const has = key => op.parameters.some(p => p.in === 'path' && p.name === key);
  const sources = catalog.resourceLookups.filter(d => d.parameter === parameter && !d.actionOnly && d.kind === 'collection' &&
    ['id', parameter].includes(d.identifier) && d.parents.length === 1 && (!d.bodyOnly || location === 'body' || op.path === d.path + '/search') &&
    (!d.modelFilter || (location === 'body' && rule?.parameter === parameter)) &&
    (!/Stats$/.test(d.operationId) || d.statistics === true) &&
    (!rule?.operationId || rule.operationId === d.operationId));
  // Prefer a collection owned directly by the selected site over one owned by its organization.
  const scopes = [];
  if (has('site_id')) scopes.push(['site_id', 'pathSite'], ['org_id', 'siteOrganization']);
  else if (has('org_id')) scopes.push(['org_id', 'pathOrganization']);
  if (has('msp_id')) scopes.push(['msp_id', 'pathMsp']);
  for (const [parent, context] of scopes) {
    const matches = sources.filter(d => d.parents[0] === parent);
    if (matches.length > 1) return;
    if (matches.length) return { operationId: matches[0].operationId, context };
  }
}

export function discoverReferences(catalog, { exceptions = [], queryAliases = {}, dependentIdentifiers = {}, statisticsSources = {}, observedStatistics = {}, observedQueryAliases = {}, observedAssignments = {}, destinationEligibility = {}, resolveDictionary, resolveInterface, resolveObserved, resolveDependent, resolveScoped, resolveParent, resolveExisting } = {}) {
  const matches = [], gaps = [];
  const unusedDestinations = new Set(Object.entries(destinationEligibility).flatMap(([field, policies]) =>
    Object.keys(policies).map(scope => field + '.' + scope)));
  const unusedAssignments = new Set(Object.keys(observedAssignments));
  const unusedResults = new Set(Object.keys(observedQueryAliases));
  const unusedObserved = new Set(Object.entries(observedStatistics).flatMap(([name, sources]) =>
    typeof sources === 'string' ? [name] : Object.keys(sources).map(scope => name + '.' + scope)));
  const unusedStatistics = new Set(Object.keys(statisticsSources));
  const unusedDependent = new Set(Object.keys(dependentIdentifiers));
  const unusedAliases = new Set(Object.keys(queryAliases));
  const used = new Map(exceptions.map(rule => [rule, new Set()]));
  for (const op of catalog.operations) {
    function visit(fields, location, prefix = '') {
      for (const field of fields) {
        const path = prefix + field.name;
        if (field.children) visit(field.children, location, path + '.');
        const rules = exceptions.filter(rule => rule.location === location && rule.paths.includes(path) &&
          (!rule.operations || rule.operations.includes(op.id)));
        const alias = location === 'query' && Object.hasOwn(queryAliases, field.name) ? queryAliases[field.name] : undefined;
        if (alias) {
          if (!alias.evidence.some(term => term && field.description?.toLowerCase().includes(term.toLowerCase()))) {
            throw new Error(`Missing reference alias evidence: ${op.id}.${path}`);
          }
          unusedAliases.delete(field.name);
          rules.push(alias);
        }
        if (rules.length > 1) throw new Error(`Overlapping reference exceptions: ${op.id}.${path}`);
        let rule = rules[0];
        if (!rule && !/_ids?$/.test(field.name)) continue;
        const key = `${location}.${op.id}.${path}`;
        if (rule && !alias) {
          used.get(rule).add(path);
          used.get(rule).add(op.id + '.' + path);
        }
        let condition;
        if (rule?.when !== undefined) {
          const driver = fields.find(f => f.name === rule.when?.field);
          if (location !== 'body' || prefix || !field.required || rule.skip || !driver?.required ||
            driver === field || driver.encoding !== 'value' || driver.schema.type !== 'string' ||
            !Array.isArray(driver.schema.enum) || !driver.schema.enum.includes(rule.when.equals)) {
            throw new Error(`Invalid reference condition: ${key}`);
          }
          condition = { ...rule.when, parameter: driver.parameter };
        }
        const parameter = rule?.parameter ?? field.name.replace(/_ids$/, '_id');
        if (resolveDictionary && !rule && prefix && location === 'body' && field.encoding === 'json' &&
            !field.required && field.schema?.type === 'object' && field.schema.additionalProperties) {
          const scoped = sourceFor(catalog, op, parameter, undefined, location);
          const mapping = scoped && resolveDictionary(op, field, parameter, scoped);
          if (mapping) {
            matches.push({ id: op.id, location, path, mapping, origin: mapping.resolved.where ? 'exception' : 'inferred' });
            continue;
          }
        }
        const requiredQuery = location === 'query' && field.required;
        const reviewed = observedStatistics[parameter];
        const scoped = reviewed && typeof reviewed === 'object';
        const sourceId = scoped ? reviewed[op.scope] : reviewed;
        const numericBody = location === 'body' && !prefix && sourceId && !field.required && field.schema.type === 'integer';
        const wire = wireShape(field, location, requiredQuery && !!reviewed, numericBody);
        if (rule?.allowObserved && (!rule.skip || location !== 'query')) throw new Error('Invalid observed fallback: ' + key);
        let source = rule?.skip || requiredQuery || wire === 'integer' ? undefined : sourceFor(catalog, op, parameter, rule, location);
        // Prefer authoritative lists over a partial history of matching values.
        const resultAlias = location === 'query' && observedQueryAliases[field.name];
        const observed = !source && (location === 'query' || numericBody) && (!rule || rule.allowObserved) && wire &&
          resolveObserved?.(op, field, wire, sourceId, path, resultAlias);
        if (resultAlias && observed) unusedResults.delete(field.name);
        if (observed?.resolved?.statistics) unusedObserved.delete(scoped ? parameter + '.' + op.scope : parameter);
        if (observed) {
          source = observed;
          rule = undefined;
        }
        const interfaces = !source && !rule && wire && resolveInterface?.(op, location, path, field, wire);
        if (interfaces) source = interfaces;
        // Explicit reuse exceptions still require a matching safe collection.
        const assignment = location === 'body' && !prefix && op.method === 'POST' && Object.hasOwn(observedAssignments, field.name) &&
          catalog.operations.some(read => read.id === observedAssignments[field.name] && read.path === op.path);
        if (assignment) {
          if (source || rule || field.required || wire !== 'scalar') throw new Error('Invalid observed assignment: ' + key);
          source = resolveObserved?.(op, field, wire, observedAssignments[field.name]);
          if (!source?.resolved?.observed?.assignment) throw new Error('Unverified observed assignment: ' + key);
          unusedAssignments.delete(field.name);
        }
        const eligibility = location === 'body' && !prefix && destinationEligibility[field.name]?.[op.scope];
        if (eligibility) {
          if (source || rule || field.required || wire !== 'scalar') throw new Error('Invalid destination reference: ' + key);
          source = resolveScoped?.(op, location, field, wire, prefix, undefined, eligibility);
          if (!source?.resolved?.eligibility || !source.condition) throw new Error('Unverified destination reference: ' + key);
          unusedDestinations.delete(field.name + '.' + op.scope);
        }
        const dependent = location === 'body' && Object.hasOwn(dependentIdentifiers, field.name);
        if (dependent) {
          if (source || rule || wire !== 'scalar' || field.required) throw new Error('Invalid dependent reference: ' + key);
          source = resolveDependent?.(op, prefix, field, fields, dependentIdentifiers[field.name]);
          if (!source) throw new Error('Unverified dependent reference: ' + key);
          unusedDependent.delete(field.name);
        }
        const statistics = location === 'body' && Object.hasOwn(statisticsSources, field.name);
        if (statistics) {
          if (source || rule || prefix || field.required || wire !== 'scalar') throw new Error('Invalid statistics reference: ' + key);
          source = resolveScoped?.(op, location, field, wire, prefix, statisticsSources[field.name]);
          if (!source?.resolved?.statistics) throw new Error('Unverified statistics reference: ' + key);
          unusedStatistics.delete(field.name);
        }
        if (!source && !rule && wire && wire !== 'integer' && !requiredQuery) source = resolveScoped?.(op, location, field, wire, prefix);
        if (!source && !rule && wire && wire !== 'integer' && !requiredQuery) {
          const resolved = resolveParent?.(op, location, path, parameter, wire);
          if (resolved) source = { resolved, context: resolved.parents[0] === 'msp_id' ? 'pathMsp' : 'pathOrganization' };
        }
        if (!source && !rule && wire && location === 'body') {
          const resolved = resolveExisting?.(op, path, wire);
          if (resolved) source = { resolved, context: 'existing' };
        }
        if (!source && !rule && location === 'body' && op.method === 'POST' && wire === 'scalar')
          source = resolveObserved?.(op, field, wire, undefined, path);
        const description = field.description ?? field.input?.description ?? '';
        const reason = rule?.skip ||
          (field.schema?.items?.readOnly ? 'Array items marked read-only by OAS' :
          !wire || (location === 'body' && field.encoding !== 'value') ? 'Unsupported ID shape' :
          prefix && field.required ? 'Required nested field' :
          op.scope === 'sites' && /only for org level/i.test(description) ? 'Organization-only field' :
          /external (?:provider|system)/i.test(description) ? 'External identifier' :
          !source ? 'No unique scoped collection with a verified identifier' : undefined);
        if (rule && !rule.skip && (reason || !(alias && Array.isArray(rule.wire) ? rule.wire.includes(wire) : rule.wire === wire))) throw new Error(`Invalid reference exception: ${key}`);
        if (reason) {
          const gap = classifyGap(op, field.name, path, reason);
          gaps.push({ operation: op.id, location, field: path, blocker: reason, ...gap,
            ...gapDisposition(op, field.name, path, gap.category) });
          continue;
        }
        matches.push({ id: op.id, location, path, origin: alias || resultAlias ? 'alias' : interfaces || rule || eligibility || assignment || dependent || statistics || observed?.resolved?.statistics ? 'exception' : 'inferred',
          mapping: { ...source, ...(rule?.singleSelection && { singleSelection: true }), ...(condition && { condition }), parameter, wire, ...names(interfaces || observed ? 'observed_' + parameter : parameter, ['array', 'csv'].includes(wire) && !rule?.singleSelection) } });
      }
    }
    visit(op.bodyEditor?.fields ?? [], 'body');
    visit(op.parameters.filter(p => p.in === 'query'), 'query');
  }
  if (unusedDestinations.size) throw new Error('Unused destination eligibility: ' + [...unusedDestinations].join(', '));
  if (unusedAssignments.size) throw new Error('Unused observed assignments: ' + [...unusedAssignments].join(', '));
  if (unusedResults.size) throw new Error('Unused observed query aliases: ' + [...unusedResults].join(', '));
  if (unusedObserved.size) throw new Error('Unused observed statistics sources: ' + [...unusedObserved].join(', '));
  if (unusedStatistics.size) throw new Error('Unused statistics sources: ' + [...unusedStatistics].join(', '));
  if (unusedDependent.size) throw new Error('Unused dependent identifiers: ' + [...unusedDependent].join(', '));
  if (unusedAliases.size) throw new Error(`Unused reference aliases: ${[...unusedAliases].join(', ')}`);
  for (const [rule, applied] of used) {
    for (const path of rule.paths) {
      const expected = rule.operations?.map(id => id + '.' + path) ?? [path];
      for (const key of expected) if (!applied.has(key)) throw new Error(`Unused reference exception: ${key}`);
    }
  }
  return { matches, gaps };
}

// These groups explain skipped fields only. They never authorize a lookup.
function gapDisposition(op, name, path, category) {
  if (/^map_maze_map\.(building|campus|floor)_id$/.test(path))
    return {disposition:'external',reason:'MazeMap identifiers belong to the imported campus map.'};
  if (name==='vostio_network_id' && path.includes('zigbee_config.'))
    return {disposition:'external',reason:'Vostio network netId, not a Mist network UUID.'};
  if (name==='routertemplate_id' && op.path.includes('/sitetemplates'))
    return {disposition:'manual',reason:'The site template schema lacks readable owner and target IDs. Gateway templates are a separate resource.'};
  if (category === 'restricted') return { disposition: 'restricted' };
  if (category === 'external') return { disposition: 'external' };
  if (category === 'candidate' && ['sitetemplate_id', 'secintelprofile_id'].includes(name)) {
    return op.method === 'PUT'
      ? { disposition: 'existing', reason: 'List schema omits IDs. Verify saved assignments on the matching detail GET, including repeated policies.' }
      : { disposition: 'existing', reason: 'Check the matching scoped collection and shared assignment schema.' };
  }
  if (path.endsWith('app_limit.wxtag_ids')) return { disposition: 'editor', reason: 'Add hostname tag and bandwidth rows with unique keys.' };
  const manualPorts = {
    clearSiteDeviceMacTable: 'Port statistics cannot establish the intended MAC clearing scope.',
    clearSiteSsrArpCache: 'No verified mapping to the target ARP interface and HA node.',
    releaseSiteDeviceDhcpLease: 'Interface statistics do not identify eligible active DHCP leases.',
    releaseSiteSsrDhcpLease: 'No verified active lease and SSR node mapping.',
    triggerSiteDeviceSyntheticTest: 'No verified mapping to eligible SSR speed test interfaces.',
  };
  if (name === 'port_id' && manualPorts[op.id]) return { disposition: 'manual', reason: manualPorts[op.id] };
  if (category === 'operational' && !name.startsWith('session_'))
    return { disposition: 'override', reason: op.id.startsWith('show')
      ? 'Verify logical interfaces, HA node and protocol-specific statistics for diagnostic commands.'
      : 'Review device-specific port statistics, dictionary keys and device ID or MAC ownership.' };
  if (name === 'last_vlan_id') return { disposition: 'override', reason: 'Verify last_vlan as the numeric source for this text filter.' };
  if (name === 'mfg_company_id') return { disposition: 'override', reason: 'Review scoped asset statistics as partial manufacturer suggestions.' };
  if (op.id === 'createOrg' && name === 'orggroup_ids') return { disposition: 'manual', reason: 'No verified MSP parent for the new organization.' };
  if (op.id === 'suppressOrgAlarm' && path === 'applies.org_id') return { disposition: 'manual', reason: 'Scope and targeting evidence conflict.' };
  if (category === 'unverified' && ['device_id', 'tag_id', 'asset_ids', 'alarmtemplate_id'].includes(name))
    return { disposition: 'manual' };
  if (name === 'member_id') return { disposition: 'value', reason: 'Virtual chassis member number.' };
  if (name === 'peer_port_id') return { disposition: 'value', reason: 'The service path search returns only a local port.' };
  if (['operational', 'manual'].includes(category)) return { disposition: 'value' };
  return { disposition: 'review' };
}

function classifyGap(op, name, path, reason) {
  if (name === 'port_id' && op.path.includes('/stats/ports/')) return { category: 'observed', reason: 'Port statistics contain recent interface names. Deduplicate within the selected scope.' };
  if (name === 'meeting_id') return { category: 'observed', reason: 'Review time range and coverage of searchSiteCalls meeting IDs' };
  if (name === 'device_id' && /MarvisClient/.test(op.id)) return { category: 'observed', reason: 'Verify Marvis installation UUID coverage and pagination' };
  if (name === 'device_id' && /ScepEvents|IssuedClientCertificates/.test(op.id)) return { category: 'observed', reason: 'Verify SCEP and issued certificate device IDs and pagination' };
  if (['port_id', 'output_port_id', 'ingress_port_ids'].includes(name)) return { category: 'operational', reason: 'Device-specific interface name. No verified complete port inventory.' };
  if (['session_id', 'session_ids'].includes(name)) return { category: 'operational', reason: 'Transient live device session' };
  if (['cp_api_id','ecm_api_id','access_id','name_id'].includes(name) || /^jcloud(_ra)?\./.test(path))
    return { category: 'external', reason: 'Identifier supplied by the linked service or identity provider' };
  const review = {
    'applies.org_id': 'Confirm when application scope permits the action organization',
    subscription_id: 'Verify licenses[].id versus licenses[].subscription_id before binding',
    wxtunnel_remote_id: 'Resolve the selected tunnel and check AP-based versus explicit session IDs',
    sdkclient_id: 'Verify map-scoped SDK statistics for SDK client recordings',
    default_idp_id: 'Review existing mist_nac.idps[].id mappings for realm fallback',
  };
  const check = review[path] ?? review[name];
  if (check) return { category: 'review', reason: check };
  const unresolved = {
    tag_id: 'No verified BLE tag collection', routertemplate_id: 'Router and gateway templates have separate fields',
    dst_org_id: 'Organization visibility does not establish license destination eligibility',
    alarmtemplate_id: 'No owning organization exists yet', account_id: 'Linked-account GET requires a forward URL',
    device_id: 'Activation identifier supplied by the registering device', device_ids: reason,
  };
  if (unresolved[name]) return { category: 'unverified', reason: unresolved[name] };
  if (reason === 'Array items marked read-only by OAS' || reason === 'Organization-only field') return { category: 'restricted', reason };
  if (/(^|_)vlan_ids?$/.test(name)) return { category: 'manual', reason: 'VLAN configuration or filter value' };
  if (/^(router_id|engine_id|remote_engine_id|auth_servers_nas_id|circuit_id|extended_pan_id|pan_id|mfg_company_id|lldp_port_id|peer_port_id)$/.test(name))
    return { category: 'manual', reason: 'Network or radio protocol identifier' };
  if (/^(account_\w+_config|map_jibestream|map_micello|wayfinding\.micello)\./.test(path) && name !== 'map_id')
    return { category: 'external', reason: 'External account or wayfinding identifier' };
  if (/(^|_)(client_id|tenant_id)$/.test(name) || /^(zdx_org_id|broadnet_user_id|puzzel_service_id)$/.test(name))
    return { category: 'external', reason: 'External integration identifier' };
  if (/^External /.test(reason)) return { category: 'external', reason };
  if (/^Router registration/.test(reason)) return { category: 'unverified', reason };
  if (name === 'wxtag_ids' && path.endsWith('app_limit.wxtag_ids')) return { category: 'structure', reason: 'Tag-keyed dictionary requires key and value editing' };
  if (reason === 'Unsupported ID shape' || reason === 'Required nested field') return { category: 'structure', reason };
  if (name === 'ap_ids') return { category: 'candidate', reason: 'Verify an AP-only device list and ID field' };
  if (['alarm_ids', 'usermac_ids'].includes(name)) return { category: 'candidate', reason: 'Verify search response IDs and pagination' };
  if (['secintelprofile_id', 'sitetemplate_id'].includes(name)) return { category: 'candidate', reason: 'Verify a stable collection identifier in the OAS' };
  if (/^privileges\./.test(path) || ['map_id', 'mapstack_id', 'orggroup_ids', 'site_id', 'org_ids'].includes(name))
    return { category: 'context', reason: 'Verify the owning site, organization or MSP before listing' };
  return { category: 'unverified', reason };
}
