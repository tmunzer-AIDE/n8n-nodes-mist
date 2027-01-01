import { queryEvidence } from './query-constraints.mjs';

// Report only. Description matches must never populate runtime contracts.
const policies = {
  unique: ['automatic', 'Reject duplicate strings in uniqueItems arrays. Compare exactly and preserve order.'],
  array: ['manual', 'Item types already checked. No uniqueness constraint. Allow duplicates.'],
  single: ['automatic', 'Reject a comma only. Keep partial MACs, wildcards and opaque IDs intact.'],
  integerText: ['automatic', 'Check decimal integer tokens, including zero, in documented CSV text. Keep single values and original spelling.'],
  suffix: ['automatic', 'Reject only a leading `*` followed by nonempty text without another `*`. Preserve `prefix*`, `*contains*` and unspecified forms. Check individual tokens only for explicit CSV.'],
  wildcard: ['manual', 'Wildcard support alone does not establish a forbidden search form.'],
  covered: ['covered', 'Phase 5A or an existing enum already checks this syntax.'],
  typedCsv: ['override', 'Use the separate list input for documented integer or boolean CSV. The original scalar input keeps its type.'],
  enumCsv: ['override', 'Select multiple declared fields or All Fields (`*`) by itself. The original dropdown remains available.'],
  namedUuid: ['override', 'Check every comma-separated UUID after resolving the selector or manual value.'],
  textList: ['manual', 'Free text, wildcard, or open list. No universal token grammar, escaping or empty-element rule.'],
  example: ['manual', 'A comma in an example alone does not establish list syntax.'],
  vocabulary: ['warning', 'Extract only the explicit enum clause. Warn on unknown tokens without closing an extensible string field.'],
  applicability: ['warning', 'Warn on explicit driver mismatch only. A filter description does not require the filter or its driver.'],
  scope: ['override', 'Match site scope to the path site. Use a device UUID for AP, switch and gateway scopes or a compact MAC for clients.'],
  subject: ['override', 'Check a compact client or asset MAC or an SDK client UUID. Keep untyped users manual.'],
  membership: ['override', 'Warn if the explicit CSV driver omits the required type. Mixed types are allowed.'],
  metric: ['override', 'Warn when a switch MAC is supplied without its documented metric type.'],
  target: ['override', 'Require a MAC or a site ID. Both may be supplied.'],
  intent: ['manual', 'Target intent cannot be inferred reliably from optional filters.'],
  availability: ['manual', 'Result availability, feature support, or live device state is determined by Mist.'],
  order: ['warning', 'Compare only two explicit whole epoch seconds. Warn if end precedes start. Do not infer relative units or reject equal bounds.'],
  range: ['manual', 'No documented precedence or exclusion between duration and explicit bounds. Keep manual combinations and relative expressions.'],
  window: ['override', 'Warn on recognizable bounds outside the rolling lookback, allowing for clock skew. Preserve unsupported time expressions.'],
};

function listEvidence(p, text, add) {
  const s = p.schema;
  const comma = /\b(?:comma|csv)\b/i.test(text);
  const { checks, examples, explicitList, conflicting } = queryEvidence(p);
  if (s.type === 'string' && /wildcard|substring|prefix\*/i.test(text)) {
    add(checks.includes('suffix') || checks.includes('suffixCsv') ? 'suffix' : 'wildcard', { explicitList, conflicting });
  }
  const tokens = text.match(/enum:\s*((?:`[^`]+`(?:,\s*)?)+)/i)?.[1];
  if (!s.enum && tokens && s.type === 'string') {
    add('vocabulary', { values:tokens.split(/,\s*/).map(v => v.slice(1,-1)), comma });
  }
  if (s.type === 'array') {
    add(checks.includes('unique') ? 'unique' : 'array', { items:s.items?.type, uniqueItems:s.uniqueItems === true });
  } else if (comma) {
    const multiple = examples.some(v => typeof v === 'string' && v.includes(','));
    if (/comma-separated values are not supported/i.test(text)) {
      add(p.checks?.includes('uuid') || s.enum ? 'covered' : checks.includes('single') ? 'single' : 'textList');
    } else if (p.checks?.some(k => ['uuidCsv','ratings'].includes(k))) add('covered');
    else if (s.enum && text.includes('*')) add('enumCsv');
    else if (['integer','boolean'].includes(s.type) && multiple && text.includes('comma-separated ' + s.type)) {
      add('typedCsv', { multipleExample:true });
    } else if (checks.includes('integerText')) add('integerText');
    else if (/\buuid\b/i.test(text)) add('namedUuid');
    else if (!tokens) add('textList');
  } else if (examples.some(v => typeof v === 'string' && v.includes(','))) add('example');
}

function dependencies(op, p, text, add) {
  const peer = name => op.parameters.find(other => other.name === name && other.in === p.in);
  const match = text.match(/`(\w+)`==`([\w]+)`/);
  const driver = match && peer(match[1]);
  if (driver && driver !== p) {
    const values = [...new Set([...text.matchAll(/`\w+`==(`\w+`(?:\/`\w+`)*)/g)]
      .flatMap(m => m[1].split('/').map(v => v.slice(1,-1))))];
    const evidence = { driver:driver.name, values, driverDefault:driver.schema.default };
    if (p.in === 'path') add('scope', evidence);
    else if (/only with metric/i.test(text)) add('metric', evidence);
    else if (/\bcomma\b/i.test(driver.description)) add('membership', evidence);
    else if (values.every(v => driver.schema.enum?.includes(v) ||
        (driver.schema.type === 'boolean' && ['true','false'].includes(v)))) add('applicability', evidence);
    else add('intent', evidence);
  }
  if (/for switches and gateways/i.test(text) && ['switch','gateway'].every(v => peer('type')?.schema.enum?.includes(v))) {
    add('applicability', { driver:'type', values:['switch','gateway'] });
  }
  if (/Client MAC \/ Asset MAC \/ SDK UUID/i.test(text) && peer('user_type')) add('subject', { driver:'user_type' });
  if (/required\*\* when troubleshooting device/i.test(text) && /required\*\* when troubleshooting site/i.test(peer('site_id')?.description)) {
    add('target', { peers:['site_id'] });
  }
  if (/^when troubleshooting site/i.test(text)) add('intent');
  if (/only available for clients|authenticator role|SSR only|can be used with metrics related/i.test(text)) add('availability');
  if (p.name === 'start' && /lower bound.*epoch/i.test(text) && /upper bound.*epoch/i.test(peer('end')?.description)) {
    add('order', { peers:['end'] });
    if (peer('duration')) add('range', { peers:['end','duration'] });
    const window = op.description.match(/maximum of last 7 days from current time/i);
    if (window) add('window', { peers:['end'], operationEvidence:window[0] });
  }
}

export function parameterReview(catalog, version, excluded = new Map()) {
  const rows = [];
  const scanned = { path:0, query:0 };
  for (const op of catalog.operations) for (const p of op.parameters) {
    if (!Object.hasOwn(scanned, p.in)) continue;
    scanned[p.in]++;
    const text = [p.description,p.schema.description].filter(Boolean).join(' ');
    const add = (rule, evidence = {}) => {
      const check = rule === 'suffix' && evidence.explicitList ? 'suffixCsv' : rule;
      const exclusion = excluded.get([op.id, p.name, check].join('.'));
      const csv = ['typedCsv','enumCsv'].includes(rule) && p.csv;
      const semantic = p.semantic?.rule === rule && p.semantic;
      const category = ['window','membership','metric'].includes(rule) ? 'semanticWarning' : 'semanticCheck';
      rows.push({
        operation:op.id, location:p.in, parameter:p.name, type:p.schema.type,
        rule, ...(csv && { csv }), ...(semantic && { semantic }),
        recommendation:semantic ? category : csv ? 'csv' : policies[rule][0], reason:policies[rule][1], description:text, ...evidence,
        ...(p.queryChecks?.includes(check) && { compiledCheck:check }),
        ...(p.queryWarnings?.some(w => w.rule === rule) && { compiledWarning:rule }),
        ...(exclusion && { exclusion }),
      });
    };
    if (p.in === 'query') listEvidence(p,text,add);
    dependencies(op,p,text,add);
  }
  const actions = group => new Set(group.map(r => r.operation)).size;
  const recommendations = ['automatic','warning','csv','semanticCheck','semanticWarning','override','manual','covered'];
  const totals = Object.fromEntries(recommendations.map(k => [k, rows.filter(r => r.recommendation === k).length]));
  const compiled = rows.filter(r => r.compiledCheck);
  const warnings = rows.filter(r => r.compiledWarning);
  const blocking = [...compiled, ...rows.filter(r => r.recommendation === 'semanticCheck')];
  const advisory = [...warnings, ...rows.filter(r => r.recommendation === 'semanticWarning')];
  const report = { version, scanned, actions:actions(rows), totals, compiled:compiled.length, compiledWarnings:warnings.length, blocking:blocking.length, advisory:advisory.length, rows };
  const lines = [
    '# Phase 5B — path and query validation review', '',
    'Generated from Mist ' + version + ' by npm run generate. [Per-rule evidence](../generated/parameter-review.json) · [Phase 5A checks](parameter-validation-coverage.md)', '',
    'Scanned ' + scanned.path + ' effective path and ' + scanned.query + ' query parameters across ' + catalog.operations.length +
      ' operations. Found ' + rows.length + ' review entries across ' + report.actions + ' operations. The node enforces ' + blocking.length + ' Phase 5B checks across ' + actions(blocking) + ' operations and provides ' + advisory.length + ' advisory warnings across ' + actions(advisory) + ' operations.', '',
    'One entry represents one rule on one operation. A time pair or troubleshooting target counts once. A parameter can have several independent rules. The scan covers array uniqueness, list and wildcard syntax, prose enums, explicit filter conditions and selected time and availability wording. It is not a complete interpretation of free text.', '',
    '| Recommendation | Entries | Operations |', '| --- | ---: | ---: |',
  ];
  const labels = { automatic:'OAS blocking rules', warning:'Advisory warnings', csv:'Implemented CSV controls', semanticCheck:'Semantic blocking rules', semanticWarning:'Semantic warnings', override:'Remaining override candidates', manual:'Manual or server-side', covered:'Already enforced list cases' };
  for (const k of recommendations) lines.push('| ' + labels[k] + ' | ' + totals[k] + ' | ' + actions(rows.filter(r => r.recommendation === k)) + ' |');
  lines.push('', 'Preview and API Request check resolved values before dispatch. Only documented CSV filters apply wildcard restrictions per token. JSON rows identify compiled checks and reviewed exclusions. The Phase 5A NameID exclusion remains active. Advisories appear in Request Preview and execution hints without changing the query or blocking dispatch. The semantic policies in `oas/api-overrides.json` are checked against the pinned OAS.',
    '', 'Evaluate resolved inputs only. Preserve omission, zero, false, wildcard spelling and saved scalar controls. Friendly date controls already enforce ordering. The time review concerns manual input. Applicability warnings compare supplied values only and never inject defaults. Runtime ownership, entitlements and unannotated identifiers remain outside the scan.', '');
  const typed = rows.filter(r => r.rule === 'typedCsv');
  const suffix = rows.filter(r => r.rule === 'suffix');
  lines.push('Of ' + suffix.length + ' explicit suffix restrictions, ' + suffix.filter(r => r.explicitList).length +
    ' apply to CSV filters. Typed list conflicts affect ' + typed.filter(r => r.type === 'integer').length +
    ' integer and ' + typed.filter(r => r.type === 'boolean').length +
    ' boolean parameters. The reusable policies in `oas/api-overrides.json` require explicit CSV evidence. Select one input per filter. Lists serialize once under the original parameter name.', '');
  for (const k of recommendations) {
    if (!totals[k]) continue;
    lines.push('## ' + labels[k], '', '| Rule | Entries | Operations | Recommendation |', '| --- | ---: | ---: | --- |');
    for (const [rule,[,reason]] of Object.entries(policies)) {
      const group = rows.filter(r => r.rule === rule && r.recommendation === k);
      if (!group.length) continue;
      lines.push('| ' + rule + ' | ' + group.length + ' | ' + actions(group) + ' | ' + reason + ' |');
    }
    lines.push('');
    if (k === 'manual') continue;
    for (const rule of Object.keys(policies).filter(r => r !== 'order')) {
      const group = rows.filter(r => r.rule === rule && r.recommendation === k);
      for (const op of new Set(group.map(r => r.operation))) {
        const names = group.filter(r => r.operation === op).flatMap(r => [r.parameter,...(r.peers ?? [])]);
        lines.push('- ' + rule + ' — `' + op + '` · ' + names.map(n => '`' + n + '`').join(', '));
      }
    }
    lines.push('');
  }
  return { report, markdown:lines.join('\n') };
}
