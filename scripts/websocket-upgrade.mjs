import { readFileSync,writeFileSync,renameSync,unlinkSync,existsSync } from 'node:fs';
import { pages,extract } from './pin-websockets.mjs';
import { compileStreams,streamChanges } from './websocket-streams.mjs';
const [mode,dir]=process.argv.slice(2);
if(!['check','diff','update'].includes(mode))throw Error('Expected check, diff or update');
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const pin='oas/websocket-samples.json', original=readFileSync(pin,'utf8');
const rules=read('oas/websocket-overrides.json');
const samples=pages(dir).map(page=>extract(page,rules));
const old=JSON.parse(original);
const added=samples.filter(s=>!old.some(o=>o.id===s.id)).map(s=>s.id);
const removed=old.filter(o=>!samples.some(s=>s.id===o.id)).map(o=>o.id);
const changed=samples.filter(s=>old.some(o=>o.id===s.id&&o.sha256!==s.sha256)).map(s=>s.id);
const renamed=removed.map(id=>({id,candidate:samples.find(s=>s.channel===old.find(o=>o.id===id).channel)?.id})).filter(x=>x.candidate);
console.log(JSON.stringify({added,removed,changed,renamed},null,2));
const spec=read('oas/mist.openapi.json');
const candidate=compileStreams(spec,samples,rules).report;
const baseline=read('generated/websocket-coverage.json');
const blockers=streamChanges(baseline,candidate);
if(mode==='diff')for(const s of candidate.streams){
  const prior=baseline.streams.find(o=>o.id===s.id);
  if(JSON.stringify(prior?.variants)!==JSON.stringify(s.variants)||prior?.channel!==s.channel)
    console.log(JSON.stringify({id:s.id,previous:prior?.channel,channel:s.channel,before:prior?.variants,after:s.variants}));
}
if(removed.length||blockers.length)throw Error('Review compatibility before updating: '+[...removed,...blockers].join(', '));
const next=JSON.stringify(samples,null,2)+'\n';
if(mode==='check'&&next!==original)process.exitCode=1;
if(mode==='update'&&next!==original){
  const tmp=pin+'.'+process.pid+'.tmp';
  try{
    writeFileSync(tmp,next,{flag:'wx'});
    if(readFileSync(pin,'utf8')!==original)throw Error('Pin changed during validation');
    renameSync(tmp,pin);
    console.log('Updated pin. Run npm run generate and npm run check.');
  }finally{if(existsSync(tmp))unlinkSync(tmp);}
}
