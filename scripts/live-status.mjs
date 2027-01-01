// Offline reconciliation only. Operator evidence and OAS prerequisites are independent.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const { operations } = JSON.parse(readFileSync('generated/live-plan.json', 'utf8'));
const remaining = new Map(operations.map(o => [o.id, o]));
const file = 'docs/live-09-coverage.csv';
const snapshot = readFileSync(file, 'utf8');
const columns = ['operation','method','plan category','offline','live result','notes'];
const derived = 'remaining prerequisite';
const totals = new Map();
const discrepancies=[];
const {operations:contracts}=JSON.parse(readFileSync('nodes/Mist/generated/errors.json','utf8'));
const catalog=new Map(JSON.parse(readFileSync('nodes/Mist/generated/catalog.json','utf8')).operations.map(o=>[o.id,o]));
const targets = new Set(['device_id','device_mac','client_mac','mxedge_id','ap_mac','switch_mac'].map(k => 'path.' + k));

// This report uses one record per line, with every field quoted.
const encode = fields => fields.map(v => '"' + v.replaceAll('"','""') + '"').join(',');
function decode(line) {
  const fields = [...line.matchAll(/"((?:[^"]|"")*)"/g)].map(m => m[1].replaceAll('""','"'));
  assert.equal(encode(fields),line);
  return fields;
}
const review = new Map();
for (const phase of [12,13]) {
  const lines = readFileSync(`docs/live-${phase}-review.csv`,'utf8').trimEnd().split(/\r?\n/);
  const headers = decode(lines.shift());
  for (const line of lines) {
    const values = decode(line);
    assert.equal(values.length,headers.length);
    const row = Object.fromEntries(headers.map((key,i)=>[key,values[i]]));
    const id = row.Operation;
    const op = remaining.get(id);
    assert.ok(op?.method === 'GET' && op.path === row['GET path'] && op.category === row['Plan category'] && !review.has(id),
      'Reassess changed LIVE-' + phase + ' candidate ' + id);
    const required = op.required.filter(key=>!['path.org_id','path.site_id'].includes(key));
    assert.deepEqual(required.sort(),(row['Required additional inputs']?.split(', ') ?? []).sort(),id);
    assert.ok(['Now','Candidate','Prerequisite','Manual'].includes(row.Recommendation));
    review.set(id,row.Recommendation);
  }
}

// A later lab review may narrow a manual search to a controlled data prerequisite.
// This only changes reporting, never the action's permission or request.
for(const row of JSON.parse(readFileSync('generated/deferred-pagination.json','utf8')).operations){
  const op=remaining.get(row.id);
  assert.ok(op?.method==='GET'&&op.path===row.path&&op.pagination==='page','Reassess deferred GET '+row.id);
  if(row.review==='prerequisite'&&review.get(row.id)==='Manual')review.set(row.id,'Prerequisite');
}

function prerequisite(op, result) {
  if (result.startsWith('Passed')) return '';
  if (result !== 'Not run') return 'Endpoint review';
  if (op.previewOnly) return 'Unsupported authentication';
  if (op.command) return 'Device and confirmed command';
  if (op.confirmation) return op.category;
  if (review.get(op.id) === 'Manual') return 'Manual review';
  if (review.get(op.id) === 'Prerequisite') return 'Additional lab prerequisites';
  if (op.path.includes('webhook')) return 'Operator deferred webhook';
  if (!/^\/api\/v1\/(sites|orgs|const)\//.test(op.path)) return 'Other access scope';
  if (op.required.some(key => targets.has(key))) return 'Device or client target';
  if (op.required.some(key => !['path.org_id','path.site_id'].includes(key))) return 'Additional required inputs';
  return 'Scope only or no required input';
}

const [header,...rows] = snapshot.trimEnd().split(/\r?\n/);
assert.ok([encode(columns),encode([...columns,derived])].includes(header));
const updated = [encode([...columns,derived])];
for (const line of rows) {
  const fields = decode(line);
  assert.equal(fields.length, header === encode(columns) ? columns.length : columns.length+1);
  const [id,method,category,,result] = fields;
  const op = remaining.get(id);
  assert.ok(op && op.method === method && op.category === category,'Review missing, duplicate or changed operation ' + id);
  assert.match(result,/^(Not run|Passed|Passed with inputs|HTTP [45]\d\d)$/);
  if(result.startsWith('HTTP ')){
    const status=Number(result.slice(5)),contract=contracts[id],source=catalog.get(id);
    assert.ok(source.method===method&&(source.requestPath??source.path)===op.path);
    const guidance=status===404&&contract.html404Path===op.path?'HTML 404':
      status===400&&contract.badRequest?'Ambiguous 400':'Standard';
    discrepancies.push({id,method,status,documented:source.path,effective:op.path,
      documentedStatus:Object.hasOwn(contract.statuses,status),guidance,evidence:fields[5]});
  }
  remaining.delete(id);
  const need = prerequisite(op,result);
  updated.push(encode([...fields.slice(0,columns.length),need]));
  const key = result === 'Not run' ? result + ' / ' + need : result;
  totals.set(key,(totals.get(key) ?? 0)+1);
}
assert.equal(remaining.size,0,'Review new operations before updating the snapshot');
const output = updated.join('\n')+'\n';
if (process.argv.includes('--write')) writeFileSync(file,output);
else if (output !== snapshot) throw Error('Review prerequisites and rerun npm run live:status -- --write');
console.table(Object.fromEntries(totals));

const report=['# Unresolved REST endpoints','',
  'From the live coverage matrix. Guidance describes available diagnostics, not the cause. Never replay a request or select another route based on this report.','',
  '| Operation | HTTP | Effective route | OAS status | Guidance | Evidence |',
  '| --- | ---: | --- | --- | --- | --- |',
  ...discrepancies.map(d=>'| '+d.id+' | '+d.status+' | '+d.method+' '+d.effective+' | '+(d.documentedStatus?'Yes':'No')+
    ' | '+d.guidance+' | '+d.evidence.replaceAll('|','&#124;')+' |')].join('\n')+'\n';
for(const [path,data] of [['docs/endpoint-discrepancies.md',report],['generated/endpoint-discrepancies.json',JSON.stringify(discrepancies,null,2)+'\n']]){
  if(process.argv.includes('--write'))writeFileSync(path,data);
  else assert.ok(readFileSync(path,'utf8')===data,'Review endpoint changes and rerun npm run live:status -- --write');
}
