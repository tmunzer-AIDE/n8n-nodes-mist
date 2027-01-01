// Review dispositions only. This module runs after discovery and never grants access.
function review(op, parameter) {
  const name = parameter.name;
  if (parameter.schema.enum?.length) return ['enum', 'Already rendered as OAS options'];
  if (name === 'scope_id') return ['automatic', parameter.description ? 'Use the documented scope-to-identifier mapping' : 'Verify the shared SLE mapping against narrower UUID scopes'];
  if (name === 'metric') {
    if (op.path.includes('/sle/')) return ['automatic', 'Use supported and enabled metrics for the selected SLE scope'];
    if (op.path.includes('/insights/device/')) return ['policy', 'Resolve AP versus device in the metric scope'];
    return ['automatic', 'Project dictionary keys from listInsightMetrics for the matching scope'];
  }
  if (name === 'classifier') return ['automatic', 'Use listSiteSleMetricClassifiers for this scope and metric'];
  if (['sitetemplate_id','secintelprofile_id'].includes(name)) return ['observed', 'List schema omits id. Suggest scoped assignments only'];
  if (name === 'device_mac' && op.scope !== 'msps') return ['policy', 'Verify device family and MAC identity for the matching collection'];
  if (name === 'sdkclient_id' && op.scope === 'sites') return ['policy', 'Verify statistics source and lookup-only map ownership'];
  const policy = {
    client_mac: 'Review wired, wireless or call statistics source',
    rogue_bssid: 'Distinguish rogues from neighboring APs',
    mxtunnel_id: 'Resolve owning organization and require explicit site association',
    marvisclient_id: 'Verify device_id mapping in Marvis Client statistics',
  };
  if (Object.hasOwn(policy, name)) return ['policy', policy[name]];
  const manual = {
    token: 'Sensitive verification token', secret: 'Sensitive verification value',
    image_name: 'Caller-supplied image name',
    account_id: 'Linked accounts excluded from discovery',
  };
  if (Object.hasOwn(manual, name)) return ['manual', manual[name]];
  const candidates = {
    device_mac:'Requires a lookup-only managed organization under the selected MSP',
    sdkclient_id:'Requires verified lookup-only site and map parents for organization SDK clients',
  };
  if (Object.hasOwn(candidates,name)) return ['policy', candidates[name]];
  const missing = {
    provider: 'Provider example without authoritative enum',
    site_name: 'Organization missing for name disambiguation', upgrade_id: 'No verified site-owned upgrade inventory',
    invite_id: 'No pending invitation collection',
  };
  if (name === 'id' && op.path.includes('/iotendpoints/')) return ['evidence','UUID path conflicts with 16-character example identifier'];
  if (Object.hasOwn(missing,name)) return ['evidence',missing[name]];
  return ['review','Review new OAS evidence'];
}

export function pathReport(catalog) {
  const gaps = [], bindings = [];
  const definitions = new Map(catalog.resourceLookups.map(d => [d.lookupId,d]));
  for (const op of catalog.operations) for (const param of op.parameters.filter(p => p.in === 'path')) {
    const row = { operation: op.id, method: op.method, path: op.path, parameter: param.name };
    const d = definitions.get(op.lookups?.[param.name]);
    if (param.slot) {
      bindings.push({ ...row, coverage:'numbered', source:param.slot.detail?.operationId ?? 'OAS integer bounds',
        parents:param.slot.detail?.parents ?? [], slot:param.slot });
    } else if (!d) {
      const [category,reason] = review(op,param);
      gaps.push({ ...row, category, reason });
    } else {
      bindings.push({ ...row, source: d.operationId ?? d.kind, parents: d.parents,
        coverage: d.chain?.observed || d.reviewed?.observed || d.projection?.observed || d.assignmentSources ? 'observed' : 'scoped', pagination: d.pagination ?? d.reviewed?.sources[0]?.pagination ?? null,
        ...(d.chain && { chain:d.chain }),
        ...(d.assignmentSources && { assignmentSources: d.assignmentSources.map(key => {
          const source = definitions.get(key);
          return { operation: source.operationId, field: [...(source.observed.steps ?? []).map(step =>
            step.key + (step.array ? '[]' : '')), source.identifier].join('.'), variant: source.observed.variant, limit: source.observed.limit };
        }) }),
        ...(d.reviewed || d.metricPlan?.reviewed ? { origin:'override', reviewed:d.reviewed } : {}),
        ...(d.projection && { projection: d.projection }), ...(d.metricPlan && { metricPlan:d.metricPlan }) });
    }
  }
  const categories = { automatic:'OAS discovery candidates', observed:'Observed assignment candidates', policy:'Reviewed policy needed',
    enum:'Existing OAS enum controls', manual:'Intentional manual inputs', evidence:'Manual pending missing or conflicting OAS evidence', review:'New gaps to review' };
  const numbered = bindings.filter(b => b.coverage === 'numbered');
  const observed = bindings.filter(b => b.coverage === 'observed').length;
  const lines = ['## Path selector review', '',
    'The [per-occurrence bindings](../generated/path-selector-bindings.json) include ' + (bindings.length-observed-numbered.length) +
    ' scoped lookups, ' + observed + ' observed suggestions and ' + numbered.length + ' offline numbered choices. Scoped coverage describes the lookup contract and does not guarantee a complete inventory. Searches and time windows may omit older records. Manual IDs remain available.',
    '', 'The [gap report](../generated/path-selector-gaps.json) lists ' + gaps.length + ' other path fields including existing enum controls. Review categories do not enable lookups.',
    '', '| Category | Count | Parameters |','| --- | ---: | --- |'];
  for (const [key,label] of Object.entries(categories)) {
    const group = gaps.filter(g => g.category === key);
    const names = [...new Set(group.map(g => g.parameter))].sort();
    if (group.length) lines.push('| ' + label + ' | ' + group.length + ' | ' + names.map(n => n + ' (' + group.filter(g => g.parameter === n).length + ')').join(', ') + ' |');
  }
  lines.push('', '## Numbered choices', '', 'Slot choices are available offline. Optional checks show reported attachments only. Inferred choices preserve manual integer entry.',
    '', '| Action | Parameter | Slots | Evidence | Optional check |', '| --- | --- | --- | --- | --- |');
  for (const b of numbered) lines.push('| ' + [b.operation,b.parameter,b.slot.values.join(', '),
    b.slot.detail?.fields.join(', ') ?? 'Inclusive integer bounds',b.slot.detail?.operationId ?? '—'].join(' | ') + ' |');
  lines.push('', '## Search and nested collection bindings','','| GET source | Parameter | Occurrences | Coverage |','| --- | --- | ---: | --- |');
  for (const d of definitions.values()) if (d.projection) {
    const targets = bindings.filter(b => b.source === d.operationId && b.parameter === d.parameter);
    lines.push('| ' + d.operationId + ' | ' + d.parameter + ' | ' + targets.length + ' | ' + targets[0].coverage + ' |');
  }
  lines.push('', '## Lookup-only parent chains', '', 'Lookup parents are verified before reading children and never enter the action request.',
    '', '| Action | Lookup-only parents | Verification | Source | Field | Coverage |', '| --- | --- | --- | --- | --- | --- |');
  for (const b of bindings.filter(b => b.chain)) lines.push('| ' + [b.operation,
    b.chain.steps.map(s => s.parameter).join(' → '), b.chain.steps.map(s => s.verify.operationId).join(' → '),
    b.source, b.chain.field, b.coverage].join(' | ') + ' |');
  lines.push('', '## Reviewed path mappings', '', '| Parameter | Actions | GET sources | Field | Coverage |', '| --- | --- | --- | --- | --- |');
  for (const d of definitions.values()) if (d.reviewed || d.metricPlan?.reviewed) {
    const targets = bindings.filter(b => b.origin === 'override' && b.parameter === d.parameter &&
      catalog.operations.find(op => op.id === b.operation).lookups[b.parameter] === d.lookupId);
    lines.push('| ' + [d.parameter, targets.map(t => t.operation).join(', '), d.operationId, d.reviewed?.field ?? 'AP dictionary keys', targets[0].coverage].join(' | ') + ' |');
  }
  lines.push('', '## Observed assignments', '', 'Suggestions include IDs in use in the selected organization. Unassigned objects may be missing. Each source reads up to 500 rows.',
    '', '| Parameter | Occurrences | GET sources |', '| --- | ---: | --- |');
  for (const d of definitions.values()) if (d.assignmentSources) {
    lines.push('| ' + d.parameter + ' | ' + bindings.filter(b => b.parameter === d.parameter && b.assignmentSources).length + ' | ' + d.operationId + ' |');
  }
  lines.push('', '## Scope, metric and classifier selectors', '', '| Selector | Occurrences | Source |','| --- | ---: | --- |');
  for (const [kind,label,source] of [
    ['scope','Scope ID','Selected site, typed site devices or recent wired and wireless client MACs'],
    ['supported','SLE metric','Supported metric names with enabled status'],
    ['dictionary','Insight metric','Metric dictionary keys filtered by entity scope'],
    ['strings','Classifier','String list for the selected scope and metric'],
  ]) lines.push('| ' + label + ' | ' + bindings.filter(b => b.metricPlan?.kind === kind).length + ' | ' + source + ' |');
  return { gaps, bindings, markdown: lines.join('\n') + '\n' };
}
