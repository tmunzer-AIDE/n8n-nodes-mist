import {execFileSync as exec} from 'node:child_process';
import {appendFileSync,readFileSync as read,mkdtempSync,rmSync,mkdirSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const pkg=JSON.parse(read('package.json'));
const archive=resolve('artifacts/'+pkg.name+'-'+pkg.version+'.tgz');
mkdirSync('artifacts',{recursive:true});
const stage=mkdtempSync('release/check-');
try{
  const pack=()=>{
    exec(process.execPath,['scripts/pack-mist.mjs']);
    return createHash('sha256').update(read(archive)).digest('hex');
  };
  const hash=pack();
  assert.equal(pack(),hash);
  exec('tar',['-xzf',archive,'--strip-components=1','-C',stage]);
  const manifest=JSON.parse(read(join(stage,'package.json')));
  assert.equal(manifest.name,'n8n-nodes-mist');
  assert.ok(!manifest.private&&!manifest.dependencies&&!manifest.scripts);
  for(const name of ['README.md','LICENSE','dist/MIST-OAS-LICENSE',...manifest.n8n.nodes,...manifest.n8n.credentials])assert.ok(read(join(stage,name)).length);
  assert.equal(JSON.parse(read(join(stage,'dist/nodes/Mist/Mist.node.json'))).node,pkg.name+'.mist');
  const files=exec('tar',['-tzf',archive],{encoding:'utf8'}).trim().split('\n');
  for(const f of files)assert.ok(/^package\/(README.md|LICENSE|package.json|dist\/[\w./-]+)$/.test(f)&&!/jev|\.\.|\.map$|\.env/i.test(f),f);
  console.log(archive,hash,files.length,'files');
  for (const entry of files.filter(f=>f.includes('/generated/')&&f.endsWith('.json'))) {
    const path=entry.slice('package/'.length);
    const packed=read(join(stage,path),'utf8');
    assert.equal(packed,JSON.stringify(JSON.parse(read(path,'utf8'))),path);
  }
  assert.deepEqual(manifest.n8n,pkg.n8n);
  assert.equal(manifest.version,pkg.version);
  for(const entry of manifest.n8n.nodes)for(const icon of ['mist.svg','mist.dark.svg'])
    assert.ok(read(join(stage,entry.slice(0,entry.lastIndexOf('/')),icon)).length);
}finally{rmSync(stage,{recursive:true,force:true});}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT,'archive='+archive+'\n');
