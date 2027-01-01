// Maintainer-only. Keep shapes and protocol discriminators, never vendor example values.
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
const base='https://networkingdocs.hpe.com/documentation/us/en/software/mist/api/';
const fetchPage=url=>execFileSync('curl',['--fail','--silent','--show-error','--max-time','30',url],{encoding:'utf8'});
export function pages(directory){
  if(directory)return readdirSync(directory).filter(f=>f.endsWith('.md')).sort().map(f=>readFileSync(join(directory,f),'utf8'));
  const index=fetchPage(base+'llms.txt');
  const urls=[...index.matchAll(/\((https:[^()\s]+\/websocket-samples\/[a-z0-9-]+\.md)\)/g)].map(m=>m[1]);
  if(!urls.length||urls.length>100||urls.some(url=>!url.startsWith(base+'llms-pages/http/samples/websocket-samples/')))
    throw Error('Review Mist documentation index');
  return [...new Set(urls)].sort().map(fetchPage);
}

function shape(value,out={},path=''){
  const type=value===null?'null':Array.isArray(value)?'array':typeof value;
  if(path)out[path]=[...new Set([...(out[path]??[]),type])].sort();
  if(type==='array')for(const item of value)shape(item,out,path+'[]');
  if(type==='object')for(const [k,v] of Object.entries(value)){
    if(!/^[a-zA-Z_][a-zA-Z_0-9]{0,62}$/.test(k)||Object.hasOwn(Object.prototype,k)||k==='prototype')continue;
    shape(v,out,path?path+'.'+k:k);
  }
  return out;
}
export function extract(page,rules){
  const source=page.match(/^Source: (https:\/\/networkingdocs\.hpe\.com\/.*\/websocket-samples\/([a-z0-9-]+))$/m);
  const channels=[...page.matchAll(/"subscribe"\s*:\s*"([^"]+)"/g)].map(m=>m[1]);
  if(!source || channels.length!==1 || !page.includes('WS /api-ws/v1/stream'))throw Error('Review stream page structure');
  const [,url,id]=source,channel=channels[0];
  const info={id,name:page.split('\n')[0].slice(2).trim(),source:url,
    sha256:createHash('sha256').update(page).digest('hex'),channel};
  if(Object.hasOwn(rules.exclude,channel.split('/').at(-1)))return {...info,fields:[],variants:[]};
  const variants=[];
  for(const [,raw] of page.matchAll(/```json\s*([\s\S]*?)```/g)){
    if(/"subscribe"\s*:/.test(raw))continue;
    let text=raw.replace(/\s+\/\/.*$/gm,'').replace(/,\s*([}\]])/g,'$1');
    if(rules.missingNumericCommas.includes(id))text=text.replace(/(\d)\s*\n\s*(?="\w+"\s*:)/g,'$1,');
    let frame;
    try{frame=JSON.parse(text);}catch{throw Error('Review invalid JSON block for '+id);}
    if(frame.event!=='data'||!frame.data||Array.isArray(frame.data)||typeof frame.data!=='object')throw Error('Review stream envelope '+id);
    const parts=frame.channel?.split('/');
    if(!parts||parts.length!==channel.split('/').length||channel.split('/').some((p,i)=>p.startsWith('{')?!parts[i]:p!==parts[i]))
      throw Error('Review sample channel '+id);
    const event=frame.data.event_type;
    if(event!==undefined&&!/^[a-z0-9_-]+$/.test(event))throw Error('Review discriminator '+id);
    variants.push({shape:shape(frame.data),...(event&&{event})});
  }
  if(!variants.length)throw Error('Missing stream examples '+id);
  const keys=[...new Set(variants.flatMap(v=>Object.keys(v.shape)))];
  return {...info,fields:keys.filter(k=>!/[.[]/.test(k)),detailFields:keys.filter(k=>/^detail\.\w+$/.test(k)).map(k=>k.slice(7)),
    sampleEvent:variants[0].event,variants};
}
