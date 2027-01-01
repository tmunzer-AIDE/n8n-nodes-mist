import {execFileSync} from 'node:child_process';
import {copyFileSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join,resolve} from 'node:path';
const root=JSON.parse(readFileSync('package.json'));
const dest=resolve('artifacts');
const stage=mkdtempSync(join(tmpdir(),'mist-package-'));
try{
  // The committed manifest is authoritative. Tooling belongs to the source checkout.
  const {scripts,devDependencies,overrides,...manifest}=root;
  const {nodes,credentials}=manifest.n8n;
  if(nodes.length!==3||credentials.length!==3)throw Error('Unexpected Mist entry points');
  writeFileSync(join(stage,'package.json'),JSON.stringify(manifest,null,2)+'\n');
  // Follow compiled local dependencies instead of packing stale build output.
  const seen=new Set();
  function include(path){
    if(seen.has(path))return;
    if(!/^dist\/[\w./-]+$/.test(path)||path.includes('..')||/jev/i.test(path))throw Error('Unexpected dependency '+path);
    seen.add(path);
    mkdirSync(join(stage,dirname(path)),{recursive:true});
    if(path.includes('/generated/') && path.endsWith('.json')) {
      writeFileSync(join(stage,path),JSON.stringify(JSON.parse(readFileSync(path,'utf8'))));
    } else copyFileSync(path,join(stage,path));
    if(path.endsWith('.js'))for(const [,key] of readFileSync(path,'utf8').matchAll(/require\(["']([^"']+)["']\)/g)){
      if(key.startsWith('.'))include(join(dirname(path),key)+(key.endsWith('.json')?'':'.js'));
      else if(key!=='n8n-workflow'&&!key.startsWith('node:'))throw Error('Unexpected runtime dependency '+key);
    }
  }
  for(const entry of [...nodes,...credentials,'dist/MIST-OAS-LICENSE'])include(entry);
  include('dist/credentials/mist.svg');
  for(const entry of nodes)for(const icon of ['mist.svg','mist.dark.svg'])include(join(dirname(entry),icon));
  include('dist/nodes/Mist/Mist.node.json');
  copyFileSync('LICENSE',join(stage,'LICENSE'));
  const readme=readFileSync('README.md','utf8');
  const repo=root.repository?.url?.match(/^git\+https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\.git$/)?.[1];
  writeFileSync(join(stage,'README.md'),repo ? readme.replace(/\]\((?!https?:)([^)]+)\)/g,
    (_,path)=>'](https://github.com/'+repo+'/blob/v'+root.version+'/'+path+')') : readme);
  mkdirSync(dest,{recursive:true});
  console.log(execFileSync('npm',['pack','--ignore-scripts','--cache',join(tmpdir(),'mist-npm-cache'),'--loglevel','error','--pack-destination',dest],{cwd:stage,encoding:'utf8'}).trim());
} finally{rmSync(stage,{recursive:true,force:true});}
