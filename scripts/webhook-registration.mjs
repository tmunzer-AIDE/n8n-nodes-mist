// Inbound schema discovery alone never authorizes registration.
export function compileRegistration(spec, catalog, topics, policy) {
  function check(ok, reason) {
    if (!ok) throw Error('Webhook registration: ' + reason);
  }
  const resolve = value => {
    if (!value?.$ref) return value;
    check(/^#\/components\/(schemas|responses)\/[\w.-]+$/.test(value.$ref), 'unexpected reference');
    return value.$ref.slice(2).split('/').reduce((a,k)=>a?.[k],spec);
  };
  const schema = op => resolve(resolve(op?.responses?.[200])?.content?.['application/json']?.schema);
  function field(row,key,type,writable=false) {
    const property = row?.properties?.[key];
    const value = resolve(property);
    check([value?.type].flat().includes(type) && !(writable && (property.readOnly || value.readOnly)) &&
      !(!writable && (property.writeOnly || value.writeOnly)), 'invalid field ' + key);
    return value;
  }
  function operation(path, method, response) {
    const id = spec.paths[path]?.[method]?.operationId;
    const matches = catalog.operations.filter(o=>o.path===path && o.method===method.toUpperCase() && o.id===id);
    const api = matches[0]?.api;
    check(matches.length===1 && api && !api.previewOnly && api.confirm===(method!=='get') &&
      (!response || api.response===response), 'unverified ' + method + ' ' + path);
    return id;
  }
  const result = {};
  let capability, shared;
  for (const scope of ['org','site']) {
    const parent = '/api/v1/' + scope + 's/{' + scope + '_id}';
    const paths = Object.keys(spec.paths).filter(path => path.startsWith(parent+'/') &&
      resolve(spec.paths[path].post?.requestBody?.content?.['application/json']?.schema)?.properties?.topics &&
      spec.paths[path+'/{webhook_id}']?.delete);
    check(paths.length===1,'ambiguous collection for ' + scope);
    const [path] = paths;
    const detail = path+'/{webhook_id}';
    const post = spec.paths[path].post;
    const row = resolve(post.requestBody.content['application/json'].schema);
    const list = schema(spec.paths[path].get);
    check(row?.type==='object' && schema(post)===row && schema(spec.paths[detail].get)===row &&
      list?.type==='array' && resolve(list.items)===row, 'conflicting object schemas');
    for (const key of ['id', scope+'_id','org_id']) check(field(row,key,'string').format==='uuid','invalid owner or ID');
    for (const key of ['name','url','secret','type']) field(row,key,'string',true);
    for (const key of ['enabled','verify_cert']) field(row,key,'boolean',true);
    check(resolve(row.properties.type).enum?.includes('http-post') && /X-Mist-Signature-v2: HMAC_SHA256/.test(row.properties.secret.description),
      'signature or transport drift');
    const topic = field(row,'topics','array',true);
    check(topic.items?.type==='string','invalid topics');
    const links = [...topic.description.matchAll(/\(\/?#operations\/([\w-]+)\)/g)];
    check(links.length===1 && (!capability || capability===links[0][1]),'ambiguous capability operation');
    capability = links[0][1];
    const methods = { list:operation(path,'get','array'), create:operation(path,'post','object'),
      read:operation(detail,'get','object'), remove:operation(detail,'delete') };
    check(catalog.operations.find(o=>o.id===methods.list).api.pagination==='page','incomplete collection');
    if(scope==='site') {
      methods.owner = operation(parent,'get','object');
      for(const key of ['id','org_id']) field(schema(spec.paths[parent].get),key,'string');
    } else {
      const match = post.description.match(/only ([\w/-]+) Infrastructure topics are supported/i);
      check(match,'missing organization scope evidence');
      shared = match[1].split('/');
    }
    // Discover diagnostic actions from the verified detail prefix. Operation IDs can change.
    const child = (suffix,method) => {
      const paths = Object.keys(spec.paths).filter(p=>p.startsWith(detail+'/') && p.endsWith(suffix) &&
        !p.slice(detail.length).includes('{') && spec.paths[p][method]);
      check(paths.length===1,'ambiguous diagnostic endpoint ' + suffix);
      return paths[0];
    };
    const ping = child('/ping','post');
    const history = child('/search','get');
    const counts = child('/count','get');
    const actions = {ping:operation(ping,'post','auto'), history:operation(history,'get','results'),
      counts:operation(counts,'get','results')};
    const contract = key => catalog.operations.find(o=>o.id===actions[key]);
    check(!contract('ping').hasBody && spec.paths[ping].post.responses?.[200] &&
      /ping event/i.test(spec.paths[ping].post.description) && !contract('ping').parameters.some(p=>p.in==='query'),
      'unexpected ping contract');
    check(contract('history').api.pagination==='next' && contract('history').api.timeRange &&
      contract('counts').api.timeRange && contract('counts').api.singlePage==='bounded','unverified history bounds');
    const results = path => resolve(field(schema(spec.paths[path].get),'results','array').items);
    const delivery = results(history);
    field(delivery,'timestamp','number');
    field(delivery,'status_code','integer');
    for (const key of ['org_id','site_id','webhook_id']) check(field(delivery,key,'string').format==='uuid','invalid delivery owner');
    field(results(counts),'count','integer');
    const query = (action,name) => contract(action).parameters.find(p=>p.in==='query' && p.name===name)?.schema;
    const values = key => {
      const options = field(delivery,key,'string').enum;
      check(options?.length && new Set(options).size===options.length &&
        ['history','counts'].every(action=>JSON.stringify(query(action,key)?.enum)===JSON.stringify(options)),
        'conflicting delivery ' + key);
      return options;
    };
    const supported = values('topic');
    check(supported.every(k=>topics.some(t=>t.topic===k)) && supported.includes('ping') &&
      query('counts','distinct')?.enum?.includes('status') && query('history','sort')?.default==='timestamp' &&
      ['history','counts'].every(action=>['duration','limit'].every(key=>query(action,key))),
      'invalid delivery filter evidence');
    const statuses = values('status');
    check(statuses.every(v=>['success','failure'].includes(v)), 'unreviewed delivery outcome');
    methods.diagnostics = {...actions,topics:supported,statuses};
    result[scope] = methods;
  }
  const source = catalog.operations.find(o=>o.id===capability);
  check(source && !source.parameters.some(p=>p.required),'invalid capability read');
  result.capabilities = operation(source.path,'get','array');
  const definition = resolve(schema(spec.paths[source.path].get)?.items);
  field(definition,'key','string');
  for(const key of ['for_org','internal','has_delivery_results']) field(definition,key,'boolean');
  const {organizationSpelling,additionalSiteTopics,exclusiveSiteFamily} = policy;
  check(Object.keys(policy).length===3 && Object.keys(organizationSpelling).every(k=>shared.includes(k) &&
    k.replaceAll('_','-')===organizationSpelling[k] && k!==organizationSpelling[k]), 'stale spelling override');
  result.org.topics = shared.map(k=>organizationSpelling[k] ?? k);
  result.site.topics = [...result.org.topics,...additionalSiteTopics];
  check(new Set(result.site.topics).size===result.site.topics.length &&
    result.site.topics.every(k=>topics.some(t=>t.topic===k && !t.diagnostic)), 'unknown or duplicate candidate');
  check(exclusiveSiteFamily.length && new Set(exclusiveSiteFamily).size===exclusiveSiteFamily.length &&
    exclusiveSiteFamily.every(k=>additionalSiteTopics.includes(k)), 'invalid site conflict policy');
  result.site.exclusive = exclusiveSiteFamily;
  return result;
}

export function registrationReport(registration,topics,version) {
  const {org,site}=registration;
  return [
    '# Managed webhook registration', '',
    'OAS '+version+' · '+org.topics.length+' organization candidates · '+site.topics.length+' site candidates', '',
    'Manual registration is the default. These candidates require a matching non-internal key from `'+registration.capabilities+
      '`. Organization subscriptions also require `for_org=true`. Mist determines subscription entitlement. This report never grants access.', '',
    '[Generated actions and policies](../generated/webhook-registration.json) · [Setup and recovery](mist-trigger.md)', '',
    '## Diagnostics', '',
    'Explicit ping is a confirmed POST. Delivery history and status counts require positive `has_delivery_results` evidence at run time.', '',
    ...[org,site].map(({diagnostics:d})=>'- `'+d.ping+'`, `'+d.history+'`, `'+d.counts+'` support diagnosis. History topics include '+d.topics.join(', ')+'.'), '',
    '## Registration candidates', '',
    '| Wire topic | Organization | Site |', '| --- | --- | --- |',
    ...topics.map(({topic,diagnostic})=>{
      const fallback=diagnostic?'Diagnostic only':'Manual';
      return '| '+topic+' | '+(org.topics.includes(topic)?'Candidate':fallback)+' | '+
        (site.exclusive.includes(topic)?'Candidate, location conflict check':site.topics.includes(topic)?'Candidate':fallback)+' |';
    }), ''
  ].join('\n');
}
