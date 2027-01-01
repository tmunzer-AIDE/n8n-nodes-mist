// Reviewed meanings are attached only where the resolved OAS and the
// existing selector or query contracts independently support the rule.
const kinds = ['scope','subject','namedUuid','target','window','membership','metric'];
const uuid = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;
const scalar = p => p?.schema.type === 'string' && !p.schema.enum && !p.schema.format && !p.schema.pattern;

function scopeBranches(op, field, paths, lookups, policy) {
  const plan = lookups.get(op.lookups?.[field.name])?.metricPlan;
  if (plan?.kind !== 'scope' || !scalar(field) || !field.required) return;
  const clauses = [...field.description.matchAll(/`(\w+)`==`(\w+)`/g)];
  const driver = paths.get(clauses[0]?.[1]);
  if (!driver?.required || !driver.schema.enum?.length || clauses.length !== driver.schema.enum.length) return;
  const parent = paths.get('site_id');
  if (!parent?.required || parent.schema.format !== 'uuid') return;
  const branches = {};
  for (const [key, value] of Object.entries(plan.branches)) {
    const kind = value.kind;
    const identifier = { parent:parent.name, devices:'device_id', clients:'mac' }[kind];
    const format = policy.branches?.[kind];
    const line = field.description.split('\n').find(l => l.includes('`' + driver.name + '`==`' + key + '`'));
    if (!driver.schema.enum.includes(key) || !line?.startsWith('* ' + identifier + ' if ') ||
        !format || format !== { parent:'equal', devices:'uuid', clients:'mac' }[kind]) return;
    branches[key] = format;
  }
  if (driver.schema.enum.every(key => Object.hasOwn(branches,key))) return { driver:driver.name, parent:parent.name, branches };
}

function uuidList(p) {
  if (!scalar(p) || p.required || !/\buuid\b/i.test(p.description) ||
      !/comma[- ]separated/i.test(p.description) || /not supported|wildcard|single value;/i.test(p.description)) return false;
  const values = [...(p.schema.examples ?? []), ...(p.schema.example === undefined ? [] : [p.schema.example])];
  if (!values.every(v => typeof v === 'string' && v.split(',').every(t => uuid.test(t)))) return false;
  return p.reference ? p.reference.wire === 'csv' && p.reference.multiple === true : values.some(v => v.includes(','));
}

export function compileSemantics(catalog, policies = {}) {
  const used = new Set();
  const lookups = new Map((catalog.resourceLookups ?? []).map(l => [l.lookupId,l]));
  for (const [key, policy] of Object.entries(policies)) {
    if (!kinds.includes(key) || typeof policy?.reason !== 'string' || !policy.reason.trim() ||
        (key === 'window' && (!Number.isSafeInteger(policy.toleranceSeconds) || policy.toleranceSeconds < 0 || policy.toleranceSeconds > 300))) {
      throw new Error('Invalid semantic policy ' + key);
    }
  }
  for (const op of catalog.operations) {
    const fields = location => new Map(op.parameters.filter(p => p.in === location).map(p => [p.name,p]));
    const paths = fields('path'), queries = fields('query');
    for (const p of op.parameters) {
      delete p.semantic;
      const add = (rule, evidence = {}) => {
        if (!Object.hasOwn(policies,rule)) return;
        if (p.semantic) throw new Error('Ambiguous semantic rules for ' + op.id + '.' + p.name);
        used.add(rule);
        p.semantic = { rule, ...evidence };
      };
      if (p.in === 'path' && policies.scope) {
        const scope = scopeBranches(op,p,paths,lookups,policies.scope);
        if (scope) add('scope',scope);
      }
      if (p.in !== 'query' || p.required || op.method !== 'GET') continue;
      if (uuidList(p)) add('namedUuid');
      if (!scalar(p)) continue;
      const text = p.description;
      const subject = queries.get(p.name + '_type');
      if (policies.subject && /Client MAC \/ Asset MAC \/ SDK UUID/i.test(text) && subject?.schema.enum) {
        const types = policies.subject.types;
        if (types && types.client === 'mac' && types.asset === 'mac' && types.sdkclient === 'uuid' &&
            subject.schema.enum.length === 3 && Object.keys(types).length === 3 &&
            subject.schema.enum.every(v => Object.hasOwn(types,v))) add('subject', { driver:subject.name, types });
      }
      const condition = text.match(/`(\w+)`==`(\w+)`/);
      if (condition && text.split('==').length === 2) {
        const [,driver,value] = condition;
        const peer = queries.get(driver);
        if (peer && !peer.required && peer !== p) {
          const vocabulary = peer.queryWarnings?.find(w => w.rule === 'vocabulary');
          if (/^if /i.test(text) && vocabulary?.comma && vocabulary.values.includes(value)) add('membership',{ driver,value });
          if (/used only with metric/i.test(text) && peer.schema.enum?.length === 1 &&
              peer.schema.enum[0] === value && peer.schema.default === undefined) add('metric',{ driver,value });
        }
      }
      const site = queries.get('site_id');
      if (/required\*\* when troubleshooting device or a client/i.test(text) && site?.schema.format === 'uuid' &&
          !site.required && /required\*\* when troubleshooting site/i.test(site.description)) add('target',{ peer:site.name });
      const order = p.queryWarnings?.find(w => w.rule === 'order');
      const window = op.description?.match(/maximum of last (\d+) days from current time/i);
      if (order && window && policies.window && Number(window[1]) > 0 && Number.isSafeInteger(Number(window[1])*86400)) {
        add('window',{ end:order.end, days:Number(window[1]), toleranceSeconds:policies.window.toleranceSeconds });
      }
    }
  }
  for (const key of Object.keys(policies)) if (!used.has(key)) throw new Error('Unused or incompatible semantic policy ' + key);
}
