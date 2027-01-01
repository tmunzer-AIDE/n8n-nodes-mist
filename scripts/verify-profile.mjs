import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {readFileSync} from 'node:fs';
const config=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','compose.test.yaml','config','--format','json'],
  {env:{...process.env,MIST_CALLBACK_ORIGIN:'https://workflows.example.org/'}}));
const s=config.services.editor;
const installed=JSON.parse(execFileSync('docker',['compose','--env-file','/dev/null','-f','tests/smoke/installed.yaml','config','--format','json']));
const release=process.argv.includes('--release');
const image=release?installed.services.installed.image:s.image;
assert.equal(installed.services.installed.network_mode,'none');
assert.equal(installed.services.installed.image,s.image,'Use the same image for installed tests and deployment');
const pin=image.match(/^docker[.]n8n[.]io\/n8nio\/n8n:(\d+[.]\d+[.]\d+)@sha256:[a-f0-9]{64}$/);
assert.ok(pin,'Pin an official n8n version and digest');
assert.equal(s.ports.length,1);
assert.equal(s.ports[0].host_ip,'127.0.0.1');
assert.equal(s.environment.N8N_SECURE_COOKIE,'true');
assert.equal(s.environment.EXECUTIONS_DATA_SAVE_ON_ERROR,'none');
assert.equal(s.environment.EXECUTIONS_DATA_SAVE_ON_SUCCESS,'none');
assert.equal(s.environment.EXECUTIONS_DATA_SAVE_MANUAL_EXECUTIONS,'false');
assert.equal(s.environment.N8N_WEBHOOK_URL,'https://workflows.example.org/');
assert.equal(s.extra_hosts,undefined);
assert.equal(s.volumes.length,3);
assert.ok(s.volumes.some(v=>v.type==='volume'&&v.target==='/home/node/.n8n'));
const pkg=JSON.parse(readFileSync('package.json'));
const files={'/mist/install.sh':resolve('deploy/install-mist.sh'),'/mist/package.tgz':resolve('artifacts/'+pkg.name+'-'+pkg.version+'.tgz')};
const args=['run','--rm','-i','--network','none','--entrypoint','node'];
for(const [target,source] of Object.entries(files)){
  if(!release||target==='/mist/install.sh')assert.ok(s.volumes.some(v=>v.type==='bind'&&v.read_only&&v.source===source&&v.target===target));
  args.push('-v',source+':'+target+':ro');
}
for(const [key,value] of Object.entries(s.environment))args.push('-e',key+'='+value);
args.push('-e','MIST_PACKAGE='+pkg.name,image,'-');
execFileSync('docker',args,{input:'const expectedHost='+JSON.stringify(pin[1])+'; const command='+JSON.stringify(s.entrypoint)+';\n'+readFileSync('tests/smoke/verify-profile.cjs','utf8'),
  stdio:['pipe','inherit','inherit'],timeout:300000});
