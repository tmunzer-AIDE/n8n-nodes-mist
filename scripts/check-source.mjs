import { strict as assert } from 'node:assert';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { findPackageRoot } from '../release/node_modules/@n8n/scan-community-package/dist/scanner.js';

const read = file => readFileSync(file, 'utf8');
const pkg = JSON.parse(read('package.json'));
assert.equal(pkg.name, 'n8n-nodes-mist');
assert.equal(findPackageRoot(process.cwd(),pkg.name),resolve('.'),'Scanner must discover the published name at the source root');
assert.equal(pkg.license,'MIT');
assert.equal(pkg.dependencies,undefined);
assert.deepEqual(pkg.peerDependencies,{'n8n-workflow':'*'});
assert.equal(pkg.n8n.nodes.length,3);
assert.equal(pkg.n8n.credentials.length,3);
for (const path of [...pkg.n8n.nodes,...pkg.n8n.credentials]) {
  const file=path.replace(/^dist\//,'').replace(/\.js$/,'.ts');
  assert.ok(existsSync(file),file);
}
for (const file of readdirSync('examples/installed')) {
  const workflow=JSON.parse(read('examples/installed/'+file));
  assert.equal(workflow.active,false);
  const nodes=workflow.nodes.filter(node=>node.type.startsWith(pkg.name+'.'));
  assert.equal(nodes.length,1,file);
  assert.ok(!nodes[0].credentials && !nodes[0].retryOnFail);
  assert.notEqual(nodes[0].parameters.executionMode,'request');
}
for (const dir of ['nodes','credentials','lib']) {
  for (const file of readdirSync(dir,{recursive:true})) {
    if(file.endsWith('.ts'))assert.doesNotMatch(read(dir+'/'+file),/process\.env|['"](?:node:)?(?:fs|child_process)(?:\/promises)?['"]/,file);
  }
}
for(const match of read('README.md').matchAll(/\]\((?!https?:)([^)#]+)/g))assert.ok(existsSync(match[1]),match[1]);
console.log('Verified scanner discovery, three nodes, credentials, offline examples and README links');
if (process.argv.includes('--publish')) {
  const errors=[];
  if (!pkg.author?.name?.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pkg.author?.email??'')) errors.push('public author and email');
  if (!pkg.homepage?.startsWith('https://')) errors.push('HTTPS homepage');
  const repo=process.env.GITHUB_REPOSITORY;
  if (!repo || pkg.repository?.url!=='git+https://github.com/'+repo+'.git') errors.push('matching GitHub repository');
  const ref = 'refs/tags/v'+pkg.version;
  if (process.env.GITHUB_ACTIONS!=='true' || process.env.GITHUB_EVENT_NAME!=='push' ||
    process.env.GITHUB_REF_PROTECTED!=='true' || process.env.GITHUB_REF!==ref ||
    process.env.GITHUB_WORKFLOW_REF!==repo+'/.github/workflows/publish.yml@'+ref) errors.push('approved version workflow');
  if (errors.length) throw Error('Publication blocked. Missing '+errors.join(', '));
}
