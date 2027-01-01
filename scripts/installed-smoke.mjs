import {mappedPlans,pilotPlans,guardedPlans,crudPlans,filteredPlans,batchPlans,credentialPlans,continuationPlans} from './crud-plan.mjs';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
import {chmodSync,readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {migrateTo} from './migrate-mist.mjs';
import {createHash} from 'node:crypto';
const release=true;
const pkg=JSON.parse(readFileSync('package.json'));
const identity=pkg.name;
const suites=process.argv.slice(2).filter(s=>s!=='--release');
if(release){
  process.env.MIST_TEST_PACKAGE=identity;
  process.env.MIST_TEST_ARCHIVE=identity+'-'+pkg.version+'.tgz';
}
function fixture(version){
  const path='tests/fixtures/upgrade/n8n-nodes-mist-prototype-'+version+'.tgz';
  const hash=createHash('sha256').update(readFileSync(path)).digest('hex');
  if(!readFileSync('tests/fixtures/upgrade/SHA256SUMS','utf8').split('\n').includes(hash+'  '+path))throw Error('Review upgrade fixture');
  return resolve(path);
}
const examples=Object.fromEntries(['rest','webhook','diagnostics','stream'].map(key=>[key,JSON.parse(readFileSync('examples/installed/'+key+'.json'))]));
const root='/home/node/.n8n/nodes/node_modules/'+identity;

const certs=mkdtempSync(resolve(tmpdir(),'mist-installed-'));
try{
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1',
  '-keyout',certs+'/key.pem','-out',certs+'/cert.pem','-subj','/CN=api.eu.mist.com',
  '-addext','subjectAltName=DNS:api.eu.mist.com,DNS:api-ws.eu.mist.com','-addext','basicConstraints=critical,CA:TRUE'],{stdio:'ignore'});
// Linux runners and n8n may have different UIDs. The ephemeral CA is
// trusted only by the network-disabled fixture. The mount is read-only.
if(process.platform==='linux'){
  chmodSync(certs,0o711);
  for(const name of ['key.pem','cert.pem'])chmodSync(certs+'/'+name,0o644);
}
for(const suite of suites.length?suites:['live','managed','streams','trigger','upgrade',...(release?['prototype']:[])]){
  const coverage=suite==='mapped'||suite==='pilot'||suite==='continuation'||suite==='guarded';
  const upgrade=['upgrade','prototype'].includes(suite);
  console.log('Isolated package check',identity,suite);
  const legacy=upgrade?fixture(suite==='upgrade'?'0.7.0':'0.8.18'):null;
  const args=upgrade?['-e','CHECK_UPGRADE='+suite,...(release?['-e','MIGRATE_RELEASE=1']:[]),'-v',legacy+':/mist/legacy.tgz:ro']:[];
  if(suite==='streams' && process.env.MIST_STREAM_STRESS==='1')args.push('-e','STRESS=1');
  const migration=release&&upgrade?migrateTo.toString()+'\n':'';
  const input=readFileSync('tests/smoke/verify-'+(upgrade?'live':coverage?'crud':suite)+'.cjs','utf8')
    .replace("const folder = mkdtempSync('/tmp/trigger-');","const folder='/home/node';")
    .replaceAll('/opt/mist-prototype',root).replaceAll('CUSTOM.mist','n8n-nodes-mist-prototype.mist').replaceAll('n8n-nodes-mist-prototype.',identity+'.');
  const fixtures=JSON.parse(readFileSync('generated/webhook-fixtures.json'));
  const labRows=JSON.parse(readFileSync('generated/deferred-pagination.json')).operations;
  const catalog=JSON.parse(readFileSync('nodes/Mist/generated/catalog.json')).operations;
  const deferred=labRows.map(row=>{
    const op=catalog.find(o=>o.id===row.id);
    return {operation:op.id,scope:op.scope,resource:op.resource,path:op.path,shape:row.shape};
  });
  const prefix=coverage?'const continuations='+JSON.stringify(suite==='mapped'?mappedPlans():suite==='pilot'?pilotPlans():suite==='guarded'?guardedPlans():continuationPlans())+';const plans='+JSON.stringify(crudPlans())+';const batches=[];const filteredPlan={actions:{}};const examples='+JSON.stringify(examples)+';const lab=(()=>{const module={exports:{}};'+readFileSync('scripts/lab/crud-runner.cjs','utf8')+';return module.exports})();\n':suite==='crud'?'const batches='+JSON.stringify([...credentialPlans(),...batchPlans()])+';const filteredPlan='+JSON.stringify(filteredPlans()[0])+
    ';const filtered=(()=>{const module={exports:{}};'+readFileSync('scripts/lab/filtered-lifecycle.cjs','utf8')+';return module.exports})();\n'+'const examples='+JSON.stringify(examples)+';const plans='+JSON.stringify(crudPlans())+
    ';const lab=(()=>{const module={exports:{}};'+readFileSync('scripts/lab/crud-runner.cjs','utf8')+';return module.exports})();\n':(upgrade||suite==='live')?'const examples='+JSON.stringify(examples)+';const deferred='+JSON.stringify(deferred)+';\n':suite==='trigger'?'const fixtures='+JSON.stringify(Object.fromEntries(fixtures.map(f=>[f.topic,f])))+';\n':'';
  execFileSync('docker',['compose','-p','mist-public-'+process.pid,'-f','tests/smoke/installed.yaml','run','--rm','-T','-v',certs+':/certs:ro',...args,'installed'],
    {input:migration+prefix+input,stdio:['pipe','inherit','inherit'],timeout:['crud','live','upgrade','prototype','continuation','guarded','pilot','mapped'].includes(suite)?1200000:900000});
}
}finally{rmSync(certs,{recursive:true,force:true});}
