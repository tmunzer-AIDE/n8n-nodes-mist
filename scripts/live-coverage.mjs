import {applicationKey} from './get-safety.mjs';
import {resolveSchema} from './oas-schema.mjs';
import {evidence} from './preview-redaction.mjs';

export function sensitivity(schema,name){
  const reason=evidence(schema,name);
  if(reason)return reason;
  if(/(?:^|_)(?:email|username|phone|mobile|address|location|latitude|longitude|latlng|mac|ip|ip6|hostname|serial|ssid|client_id|user_id|name|x|y|x_m|y_m)$/i.test(name))return 'identity or location';
  if(/(?:^|_)(?:url|uri|link|command|commands|config|raw|payload|logs|message|text|notes|comment|comments|detail|body)$/i.test(name))return 'free text or configuration';
}
function inspect(spec,inputs,exceptions){
  const paths={};
  function walk(input,path,refs=new Set(),name=''){
    if(!input||typeof input!=='object')return;
    const s=resolveSchema(spec,input), ref=input.$ref;
    const reason=sensitivity(s,name);
    if(reason)paths[path]=reason;
    if((ref&&refs.has(ref))||refs.size>32){paths[path]='recursive boundary';return;}
    const next=ref?new Set(refs).add(ref):refs;
    for(const [key,v] of Object.entries(s.properties??{})){
      const child=path+'.'+key;
      walk(v,child,next,key);
      if(exceptions[ref?.split('/').pop()]?.includes(key))paths[child]='reviewed exception';
    }
    for(const branch of [...s.allOf??[],...s.oneOf??[],...s.anyOf??[]])walk(branch,path,next,name);
    if(s.items)walk(s.items,path+'[]',next);
    if(s.additionalProperties===true||s.type==='object'&&!s.properties&&!s.additionalProperties&&!s.oneOf&&!s.anyOf&&!s.allOf)paths[path]='opaque object';
    if(typeof s.additionalProperties==='object')walk(s.additionalProperties,path+'.*',next);
  }
  for(const [path,input,name] of inputs)walk(input,path,new Set(),name);
  return paths;
}
function classify(op,risk,policy){
  if(op.api.previewOnly)return 'unsupported authentication';
  if(!op.api.confirm){
    if(op.method!=='GET')throw Error('Unconfirmed non-GET '+op.id);
    if(risk||op.previewRedactions?.length)return 'sensitive read';
    if(op.parameters.some(p=>p.required)||!op.path.startsWith('/api/v1/const/'))return 'scoped read';
    return 'initial read candidate';
  }
  if(op.method==='DELETE'||/^(delete|zeroize|erase|clear|remove|truncate|revoke|unclaim|factoryReset)/i.test(op.id))return 'destructive';
  if(op.command||/^(bounce|upgrade|reboot|restart|disconnect|reset|start|stop|deauth|unassign|switch|failover|optimize|power|trigger|toogle)/i.test(op.id))return 'operational disruption';
  if(op.method==='GET'||/invite|notify|email|webhook|sms|send|verify|register|ticket|subscribe|claim|oauth|sync|license/i.test(op.id))return 'external or account effect';
  if(policy.disposableCreates[op.id])return 'disposable create candidate';
  return 'change requiring review';
}
export function liveCoverage(spec,catalog,webhooks,streams,policy,exceptions){
  const byId=new Map(catalog.operations.map(op=>[op.id,op]));
  if(byId.size!==catalog.operations.length)throw Error('Duplicate action');
  for(const [id,cleanup] of Object.entries(policy.disposableCreates)){
    const create=byId.get(id),remove=byId.get(cleanup);
    if(create?.method!=='POST'||!create.api.confirm||remove?.method!=='DELETE'||!remove.api.confirm||
      !remove.path.startsWith(create.path+'/')||!/^\{\w+\}$/.test(remove.path.slice(create.path.length+1)))
      throw Error('Review cleanup pair '+id);
  }
  for(const id of policy.sensitiveReads){
    const op=byId.get(id);
    if(!op||op.method!=='GET'||op.api.confirm||op.api.previewOnly)throw Error('Invalid sensitive read '+id);
  }
  const findings={rest:{},errors:{},webhooks:{},streams:{}};
  const operations=catalog.operations.map(op=>{
    const route=spec.paths[op.path][op.method.toLowerCase()];
    if(route.operationId!==op.id)throw Error('OAS mismatch '+op.id);
    const inputs=[];
    for(const [status,response] of Object.entries(route.responses??{})){
      const resolved=resolveSchema(spec,response);
      for(const [media,value] of Object.entries(resolved.content??{}))inputs.push([status+' '+media,value.schema]);
      for(const [key,header] of Object.entries(resolved.headers??{}))inputs.push([status+' header.'+key,resolveSchema(spec,header).schema,key]);
    }
    const success=([status])=>status.startsWith('2');
    findings.errors[op.id]=inspect(spec,inputs.filter(i=>!success(i)),exceptions);
    const fields=inspect(spec,inputs.filter(success),exceptions);
    if(op.method==='GET' && op.path.endsWith('/count') && op.parameters.some(p=>p.in==='query' && p.name==='distinct')){
      const response=resolveSchema(spec,route.responses?.['200']);
      const schema=resolveSchema(spec,response.content?.['application/json']?.schema);
      const results=resolveSchema(spec,schema.properties?.results);
      const row=resolveSchema(spec,results.items);
      if(results.type==='array' && row.properties && !row.properties.count &&
         Object.keys(row.properties).some(k=>['mac','email','username','user_id'].includes(k)))
        fields.$='identity records in count response';
    }
    if(op.previewRedactions?.some(([location,key])=>location==='query' &&
        op.parameters.some(p=>p.in===location && p.name===key && /authorization_url/i.test(p.description??''))))
      fields.$='account linking URL';
    if(op.api.effect)fields.$=op.api.effect==='registration'?'registration credential':'external integration test';
    if(op.method==='GET' && !op.api.confirm)for(const [prefix,schema] of inputs.filter(success)){
      const key=prefix+'[].key';
      if(fields[key]==='sensitive name' && applicationKey(spec,schema))delete fields[key];
    }
    // Constant catalog labels and hardware addresses carry no customer scope.
    if(op.path.startsWith('/api/v1/const/'))for(const [path,kind] of Object.entries(fields))
      if(kind==='identity or location'&&/\.(?:name|pci_address)$/.test(path))delete fields[path];
    if(op.api.response==='binary')fields.$='binary content';
    if(policy.sensitiveReads.includes(op.id)||/(?:psk|token|password|certificate|secret|credential|registration|audit|backup)/i.test(op.id))fields.$??='credential or audit resource';
    findings.rest[op.id]=fields;
    const flagged=Object.keys(fields).length;
    const category=classify(op,flagged,policy);
    const required=op.parameters.filter(p=>p.required).map(p=>p.in+'.'+p.name);
    if(op.bodyRequired)required.push('body');
    return {id:op.id,method:op.method,path:op.requestPath ?? op.path,category,required,flagged,deprecated:op.deprecated,
      confirmation:op.api.confirm,effect:op.api.effect,previewOnly:!!op.api.previewOnly,pagination:op.api.pagination,
      command:!!op.command,cleanup:policy.disposableCreates[op.id],documentation:'docs/live-operations.md#'+op.id.toLowerCase()};
  });
  for(const t of webhooks)findings.webhooks[t.topic]=inspect(spec,[['event',t.event]],exceptions);
  for(const s of streams){
    const paths={};
    for(const v of s.variants)for(const k of Object.keys(v.shape)){
      const reason=sensitivity(s.metadata[k]??{},k.split('.').at(-1).replaceAll('[]',''));
      if(reason)paths[k]=reason;
    }
    findings.streams[s.id]=paths;
  }
  const totals={};
  for(const o of operations)totals[o.category]=(totals[o.category]??0)+1;
  const matrix={oas:spec.info.version,mode:'plan',totals,operations};
  const docs=['# Mist operation test plan','', 'OAS '+matrix.oas+'. Offline prioritization only. No classification authorizes a request. Effects are conservative hints. Confirm the specific target and review every payload.','',
    '| Review category | Operations |','|---|---:|',...Object.entries(totals).map(([k,n])=>'| '+k+' | '+n+' |'),'',
    ...operations.flatMap(o=>['## '+o.id,'','`'+o.method+' '+o.path+'` · '+o.category+(o.deprecated?' · **Deprecated**':''),
      '',byId.get(o.id).name+'. '+(o.required.length?'Required inputs include `'+o.required.join('`, `')+'`. ':'')+
      (o.previewOnly?'Preview only.':o.confirmation?'Confirmation applies to every item. Disable Retry On Fail.':'Review permissions and returned data.')+
      (o.cleanup?' Verify the new ID and ownership before separate cleanup with `'+o.cleanup+'`.':'')+
      (o.flagged?' Review '+o.flagged+' response flags.':''),''])].join('\n');
  const summary=['# Mist output sensitivity review','', 'OAS '+matrix.oas+'. This inventory includes possible matches in documented variants and errors. Missing evidence does not establish safety. The REST node masks recognized JSON secrets by default. This broader review also includes personal data, unstructured text and binary output. See [field paths](../generated/response-sensitivity.json) and [handling guidance](../SECURITY.md).','',
    '| Surface | Contracts | Flagged | Paths |','|---|---:|---:|---:|',
    ...Object.entries(findings).map(([k,v])=>{const counts=Object.values(v).map(r=>Object.keys(r).length);return '| '+k+' | '+counts.length+' | '+counts.filter(Boolean).length+' | '+counts.reduce((a,b)=>a+b,0)+' |';}),''].join('\n');
  return {'generated/live-plan.json':JSON.stringify(matrix,null,2)+'\n','generated/response-sensitivity.json':JSON.stringify(findings,null,2)+'\n',
    'docs/live-operations.md':docs,'docs/response-sensitivity.md':summary};
}
