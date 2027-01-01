import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

test('release tree has one public identity and exactly the intended entry points',()=>{
  const pkg=JSON.parse(readFileSync('package.json','utf8'));
  const lock=JSON.parse(readFileSync('package-lock.json','utf8'));
  assert.equal(pkg.name,'n8n-nodes-mist');
  for(const entry of [lock,lock.packages['']]){
    assert.equal(entry.name,pkg.name);
    assert.equal(entry.version,pkg.version);
  }
  for(const key of ['dependencies','optionalDependencies','overrides','resolutions'])assert.ok(!(key in pkg));
  assert.deepEqual(pkg.n8n.nodes,['Mist','MistTrigger','MistWebSocketTrigger'].map(n=>'dist/nodes/'+n+'/'+n+'.node.js'));
  for(const node of pkg.n8n.nodes)for(const icon of ['mist.svg','mist.dark.svg']){
    assert.deepEqual(readFileSync(join(dirname(node.slice(5)),icon)),readFileSync('nodes/Mist/'+icon));
  }
  assert.equal(JSON.parse(readFileSync('nodes/Mist/Mist.node.json','utf8')).node,pkg.name+'.mist');
});

test('release documentation has local targets and the four public examples carry no credentials',()=>{
  const docs=['README.md','CHANGELOG.md','SECURITY.md','CONTRIBUTING.md',...readdirSync('docs').filter(f=>f.endsWith('.md')).map(f=>'docs/'+f)];
  for(const file of docs)for(const match of readFileSync(file,'utf8').matchAll(/\]\((?!https?:|#)([^)# ]+)/g)){
    assert.ok(existsSync(join(dirname(file),match[1])),file+' links to '+match[1]);
  }
  const workflows=readdirSync('examples/installed').filter(f=>f.endsWith('.json'));
  assert.equal(workflows.length,4);
  for(const file of workflows){
    const wf=JSON.parse(readFileSync('examples/installed/'+file,'utf8'));
    assert.equal(wf.active,false);
    for(const n of wf.nodes){
      assert.ok(n.type.startsWith('n8n-nodes-mist.')||n.type.startsWith('n8n-nodes-base.'));
      assert.ok(!n.credentials && !n.retryOnFail);
      assert.notEqual(n.parameters.executionMode,'request');
    }
  }
});
