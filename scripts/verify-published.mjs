// Read-only follow-up. Never repeat the publish step on a propagation delay.
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
const {name,version}=JSON.parse(readFileSync('package.json'));
const bytes=readFileSync('artifacts/'+name+'-'+version+'.tgz');
const integrity='sha512-'+createHash('sha512').update(bytes).digest('base64');
for (let i=0;i<12;i++){
  const response=await fetch('https://registry.npmjs.org/'+name+'/'+version,{signal:AbortSignal.timeout(15000)});
  if (response.ok){
    const metadata=await response.json();
    assert.equal(metadata.dist.integrity,integrity,'Published package differs from the checked archive');
    if (metadata.dist.attestations?.url) break;
  } else if (response.status!==404) throw Error('Registry returned '+response.status);
  if (i===11) throw Error('Registry metadata or provenance unavailable. Recheck without publishing.');
  await wait(10000);
}
execFileSync('release/node_modules/.bin/scan-community-package',[name+'@'+version,'--output','artifacts/published-scan.json'],{stdio:'inherit'});
const result=JSON.parse(readFileSync('artifacts/published-scan.json'));
assert.equal(result.skippedChecks.length,0);
assert.ok(result.source);
if (process.env.GITHUB_SHA) assert.equal(result.source.gitCommit,process.env.GITHUB_SHA);
