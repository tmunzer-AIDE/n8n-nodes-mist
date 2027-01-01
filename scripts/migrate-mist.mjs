import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function migrateTo(input,target='n8n-nodes-mist'){
  const types=new Set(['mist','mistTrigger','mistWebSocketTrigger']);
  const known=['CUSTOM','n8n-nodes-mist-prototype','n8n-nodes-mist'];
  if(!known.includes(target))throw Error('Unknown Mist target');
  const copy=structuredClone(input);

  for(const workflow of Array.isArray(copy)?copy:[copy]){
    if(!Array.isArray(workflow.nodes))throw Error('Expected an n8n workflow export');
    for(const node of workflow.nodes){
      const [prefix,type,...extra]=String(node.type).split('.');
      if(known.includes(prefix)&&types.has(type)&&!extra.length)node.type=target+'.'+type;
    }
  }
  return copy;
}
export function migrate(input,reverse=false){
  return migrateTo(input,reverse?'CUSTOM':'n8n-nodes-mist-prototype');
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [src,dest,mode]=process.argv.slice(2);
  if(!dest||mode&&!['--local','--release','--prototype'].includes(mode))throw Error('Provide input.json new-output.json [--local|--release|--prototype]');
  const input=JSON.parse(readFileSync(src,'utf8'));
  const data=mode==='--release'?migrateTo(input):migrate(input,mode==='--local');
  writeFileSync(dest,JSON.stringify(data,null,2)+'\n',{flag:'wx',mode:0o600});
}
