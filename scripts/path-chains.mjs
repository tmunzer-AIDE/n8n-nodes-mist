import { resolveSchema, schemaType } from './oas-schema.mjs';

const safe = op => op.method === 'GET' && op.api?.confirm === false &&
  op.parameters.every(p => p.in === 'path' ? p.required && p.schema.format === 'uuid' && p.schema.type === 'string' : !p.required);
const simple = s => !s.writeOnly && !s.oneOf && !s.anyOf && !s.allOf;
const one = matches => matches.length === 1 ? matches[0] : undefined;
const pathKeys = op => [...(op.path ?? '').matchAll(/\{(\w+)\}/g)].map(m => m[1]);

// Walk only exact owner -> collection links. Multiple possible bridges, missing
// identity evidence or a conflicting detail schema leave the chain unavailable.
export function addPathChains(spec, catalog, definitions, bind, policies = []) {
  const reads = catalog.operations.filter(safe);
  const resolve = v => resolveSchema(spec,v ?? {});
  function record(op) {
    const response = resolve(spec.paths[op.path]?.get?.responses?.[200]);
    const body = resolve(response.content?.['application/json']?.schema);
    const row = body.type === 'array' ? resolve(body.items) : body;
    if (simple(body) && body.type === op.api.response && simple(row) && row.type === 'object') return row;
  }
  const prop = (row,k) => resolve(row?.properties?.[k]);
  const string = (row,k) => simple(prop(row,k)) && schemaType(prop(row,k)) === 'string';
  const uuid = (row,k) => string(row,k) && prop(row,k).format === 'uuid';
  const owned = (row,k) => uuid(row,k) && prop(row,k).readOnly === true;
  const collection = op => op.api.response === 'array' && [undefined,'page'].includes(op.api.pagination);
  const contract = op => ({ operationId:op.id,path:op.path,response:op.api.response,...(op.api.pagination && { pagination:op.api.pagination }) });
  function bridge(owner,parameter) {
    const path = '/api/v1/' + owner.slice(0,-3) + 's/{' + owner + '}/' + parameter.slice(0,-3) + 's';
    const registry = one([...definitions.values()].filter(d => d.kind === 'collection' && !d.actionOnly && d.path === path &&
      d.parameter === parameter && d.identifier === 'id' && d.parents.join() === owner && !d.filterType));
    const list = one(reads.filter(o => o.id === registry?.operationId && o.path === path && collection(o)));
    if (!list || !owned(record(list),'id') || !owned(record(list),owner)) return;
    const scoped = path + '/{' + parameter + '}';
    const direct = '/api/v1/' + parameter.slice(0,-3) + 's/{' + parameter + '}';
    const verifyPath = catalog.operations.some(o => o.method === 'GET' && o.path === scoped) ? scoped : direct;
    const detail = one(reads.filter(o => o.path === verifyPath && o.api.response === 'object' && !o.api.pagination));
    if (!detail || !owned(record(detail),'id') || !owned(record(detail),owner)) return;
    return { parameter,owner,source:contract(list),label:string(record(list),'name') ? 'name' : undefined,
      verify:contract(detail) };
  }

  const used = new Set();
  for (const action of catalog.operations) {
    const [root,parameter,...extra] = pathKeys(action);
    if (!parameter || extra.length || action.lookups?.[parameter] || !action.path.endsWith('/{' + parameter + '}')) continue;
    const paths = action.parameters.filter(p => p.in === 'path' && p.required && p.schema.type === 'string');
    const id = paths.find(p => p.name === parameter);
    if (!id || paths.find(p => p.name === root)?.schema.format !== 'uuid') continue;
    const resource = action.path.split('/').at(-2);
    const scope = action.path.split('/')[3];
    if (scope !== root.slice(0,-3) + 's' || action.path !== '/api/v1/' + scope + '/{' + root + '}/' + resource + '/{' + parameter + '}') continue;
    let source, field, format, policy;
    // A detail exposing both the MAC and a foreign owner can reuse that
    // owner's same-resource inventory, provided both MAC descriptions agree.
    if (action.method === 'GET' && action.api?.confirm === false && action.api.response === 'object' &&
        parameter.endsWith('_mac') && id.schema.pattern === '^[0-9a-fA-F]{12}$') {
      const row = record(action);
      const identity = parameter.slice(0,-4).replaceAll('_',' ') + ' mac address';
      const matches = data => string(data,'mac') && prop(data,'mac').description?.toLowerCase().startsWith(identity);
      if (!matches(row) || !prop(row,'mac').readOnly) continue;
      source = one(reads.filter(o => {
        const [owner] = pathKeys(o);
        return owner && owner !== root && o.path === '/api/v1/' + owner.slice(0,-3) + 's/{' + owner + '}/' + resource &&
          owned(row,owner) && collection(o) && matches(record(o)) && owned(record(o),owner) && bridge(root,owner);
      }));
      field = 'mac';
      format = 'mac';
    } else if (id.schema.format === 'uuid' && resource === parameter.slice(0,-3) + 's') {
      policy = one(policies.filter(p => p.parameter === parameter && p.chainFrom?.includes(scope)));
      if (!policy) continue;
      const approved = one([...definitions.values()].filter(d => d.parameter === parameter && d.reviewed?.bridge &&
        d.reviewed.observed && d.reviewed.field === 'id' && d.reviewed.format === 'uuid' && d.reviewed.sources.length === 1 && d.operationId === policy.sources[0]));
      source = one(reads.filter(o => o.id === approved?.operationId && collection(o) && o.path.endsWith('/' + resource)));
      if (!source || !owned(record(source),'id') || !uuid(record(source),pathKeys(source).at(-1))) continue;
      field = 'id';
      format = 'uuid';
    }
    if (!source) continue;
    const parents = pathKeys(source);
    if (!parents.length || parents.length > 3 || new Set([root,...parents]).size !== parents.length+1) continue;
    const steps = parents.map((p,i) => bridge(i ? parents[i-1] : root,p));
    if (steps.some(step => !step)) continue;
    const key = 'chain_' + root + '_' + parameter;
    if (definitions.has(key)) throw new Error('Ambiguous path chain ' + key);
    if (policy) used.add(policy.parameter + ':' + scope);
    for (const step of steps) {
      step.method = key + '_via_' + step.parameter;
      step.input = 'lookupChain_' + step.parameter;
    }
    const chain = { steps, source:contract(source),field,format,label:string(record(source),'name') ? 'name' : undefined,
      observed:Boolean(policy) };
    bind(action,parameter,{ lookupId: key,kind:'pathChain',parameter,actionOnly:true,parents:[root],
      operationId:source.id,pagination:source.api.pagination,chain });
  }
  for (const p of policies) for (const scope of p.chainFrom ?? []) {
    if (!used.has(p.parameter + ':' + scope)) throw new Error('Unverified parent chain for ' + p.parameter);
  }
}
