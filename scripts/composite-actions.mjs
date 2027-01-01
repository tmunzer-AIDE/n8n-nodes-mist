// Composite actions reference REST operations without becoming REST endpoints.
export function compileComposites(catalog, properties, registration) {
  const groups = [];
  const ids = new Set(catalog.operations.flatMap(op => [op.id, ...(op.legacyIds ?? [])]));
  const resources = new Set(catalog.resources.map(r => r.id));
  function unique(rows, key) {
    if (rows.length !== 1) throw Error('Missing or ambiguous composite binding ' + key);
    return rows[0];
  }
  for (const [owner, contract] of Object.entries(registration)) {
    if (owner === "capabilities") continue;
    const { diagnostics: d, read, list } = contract;
    function bind(id, method = 'GET') {
      const op = unique(catalog.operations.filter(o => o.id === id), id);
      if (op.method !== method || !op.api || op.api.previewOnly || op.api.confirm !== (method === 'POST'))
        throw Error('Unsafe composite binding ' + id);
      return op;
    }
    const detail = bind(read);
    const { scope } = detail;
    const label = unique(catalog.scopes.filter(s => s.id === scope), scope).name;
    const resource = scope + ':webhookDiagnostics';
    if (resources.has(resource) || !['org','site'].includes(owner) || scope !== owner+'s' ||
        bind(list).resource !== detail.resource || (owner === 'site' && bind(contract.owner).scope !== scope))
      throw Error('Invalid diagnostic scope ' + scope);
    resources.add(resource);
    const lookup = unique(catalog.resourceLookups.filter(l => l.lookupId === detail.lookups?.webhook_id), read);
    if (lookup.operationId !== list || lookup.parameter !== 'webhook_id') throw Error('Invalid webhook collection ' + list);
    const actions = [
      ['setup','Check Setup',read], ['history','Delivery History',d.history],
      ['counts','Delivery Counts',d.counts], ['ping','Send Ping',d.ping],
    ].map(([kind,name,source]) => {
      const op = bind(source, kind === 'ping' ? 'POST' : 'GET');
      const id = 'diagnose' + owner[0].toUpperCase() + owner.slice(1) + 'Webhook' + kind[0].toUpperCase() + kind.slice(1);
      if (ids.has(id) || op.scope !== scope || op.resource !== detail.resource ||
          !(op.path === detail.path || op.path.startsWith(detail.path + '/')))
        throw Error('Incompatible diagnostic operation ' + id);
      ids.add(id);
      return {id,kind,source,name,action:label+' Webhook Diagnostics: '+name};
    });
    if (new Set(actions.map(a=>a.source)).size !== actions.length) throw Error('Duplicate diagnostic operation');
    const inputs = [];
    function add(field, kinds, extra = {}) {
      const operation = actions.filter(a => !kinds || kinds.includes(a.kind)).map(a=>a.id);
      inputs.push({...field, displayOptions:{show:{scope:[scope],resource:[resource],operation,...extra}}});
    }
    inputs.push({displayName:'Operation',name:'operation',type:'options',noDataExpression:true,
      default:actions[0].id,displayOptions:{show:{scope:[scope],resource:[resource]}},
      options:actions.map(({id,name,action})=>({value:id,name,action}))});
    const orgInput = contract.owner ? 'lookupOrgId' : 'path_org_id';
    const selectors = [orgInput,...(contract.owner ? ['path_site_id'] : []),'path_webhook_id'];
    for (const name of selectors) {
      const control = unique(properties.filter(p=>p.name===name && p.type==='resourceLocator' &&
        p.displayOptions?.show.operation?.includes(read)), name);
      if (name !== orgInput && !detail.selectionGuards?.some(g=>g.path[0]===name))
        throw Error('Missing diagnostic parent check ' + name);
      add({...control,required:true,...(name===orgInput && {displayName:'Organization',placeholder:'',
        description:'Select the organization that owns this webhook or enter its ID'})});
    }
    for (const kind of ['setup','ping']) add({name:'expectedUrl',displayName:'Expected Trigger URL',
      type:'string',default:'',required:kind==='ping',description:'Exact HTTPS callback of the Mist Trigger'},[kind]);
    add({name:'confirmPing',displayName:'Confirm Ping',type:'boolean',default:false,noDataExpression:true,
      description:'Whether to send one ping, which can start a workflow'},['ping'],{executionMode:['request']});
    const logs = ['history','counts'];
    add({name:'deliveryTopic',displayName:'Delivery Topic',type:'options',default:'ping',
      options:d.topics.map(value=>({name:value,value})),description:'Availability depends on the selected Mist cloud'},logs);
    add({name:'deliveryDuration',displayName:'Time Range',type:'options',default:'1h',
      options:[1,6,24].map(h=>({name:h===1?'Last Hour':'Last '+h+' Hours',value:h+'h'}))},logs);
    add({name:'historySize',displayName:'History Size',type:'number',default:50,
      typeOptions:{minValue:1,maxValue:100,numberPrecision:0}},['history']);
    groups.push({resource,scope,owner,read,orgInput,selectors,name:'Webhook Diagnostics',actions,inputs});
  }
  if (groups.length !== 2) throw Error('Incomplete webhook diagnostic scopes');
  return groups;
}
