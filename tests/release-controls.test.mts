import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const workflow = readFileSync('.github/workflows/publish.yml','utf8');
const ci = readFileSync('.github/workflows/ci.yml','utf8');
const version = JSON.parse(readFileSync('package.json','utf8')).version;
const ref = 'refs/tags/v'+version;

test('required checks keep stable names and only the gated job may mint an OIDC token',()=>{
  assert.ok(ci.includes('name: installed (${{ matrix.profile }})'));
  assert.deepEqual([...ci.matchAll(/- profile: (\w+)/g)].map(m=>m[1]),['compatibility','deployment']);
  assert.ok(ci.includes("if: matrix.profile == 'deployment'"));
  for (const [,action] of (ci+workflow).matchAll(/uses: (\S+)/g)) {
    if (!action.startsWith('./')) assert.match(action,/@[0-9a-f]{40}$/);
  }
  assert.match(workflow,/verify:\s+needs: preflight\s+uses: \.\/\.github\/workflows\/ci\.yml/);
  const publish=workflow.split('\n  publish:\n')[1].split('\n  github-release:')[0];
  assert.match(publish,/needs: verify[\s\S]*environment: npm[\s\S]*id-token: write/);
  assert.equal((workflow+ci).match(/id-token: write/g)?.length,1);
  assert.ok(publish.indexOf('npm run release:gate')>=0 && publish.indexOf('npm run release:gate')<publish.indexOf('npm publish '));
  assert.match(workflow.split('\n  github-release:')[1],/^    needs: publish$/m);
});

test('release preflight rejects unprotected, mismatched and off-main refs without creating a tag',()=>{
  const script=workflow.split('      - name: Require a protected version tag on main history\n        run: |\n')[1].split('\n  verify:')[0];
  const cwd=mkdtempSync(join(tmpdir(),'mist-release-ref-'));
  const git=(...args:string[])=>execFileSync('git',['-c','user.name=Synthetic','-c','user.email=test@example.invalid',
    '-c','commit.gpgsign=false',...args],{cwd,stdio:'ignore'});
  const check=(tag=ref,protectedRef='true')=>spawnSync('bash',['-ec',script],{
    cwd,env:{...process.env,GITHUB_REF:tag,GITHUB_REF_PROTECTED:protectedRef},
  }).status;
  try {
    git('init','-q');
    writeFileSync(join(cwd,'package.json'),JSON.stringify({version}));
    git('add','package.json');
    git('commit','-qm','Reviewed release');
    git('update-ref','refs/remotes/origin/main','HEAD');
    assert.equal(check(),0);
    assert.equal(check(ref,'false'),1);
    assert.equal(check(ref+'-other'),1);
    assert.equal(check('refs/heads/v'+version),1);
    git('commit','-qm','Unmerged change','--allow-empty');
    assert.equal(check(),1);
  } finally { rmSync(cwd,{recursive:true,force:true}); }
});
