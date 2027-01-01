import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
mkdirSync('artifacts',{recursive:true});
const cache=mkdtempSync(join(tmpdir(),'mist-scan-'));
try {
  const result=spawnSync('release/node_modules/.bin/scan-community-package',
    ['.','--output','artifacts/release-scan.json'],{stdio:'inherit',env:{...process.env,npm_config_cache:cache}});
  if(result.error)throw result.error;
  process.exitCode=result.status??1;
} finally { rmSync(cache,{recursive:true,force:true}); }
