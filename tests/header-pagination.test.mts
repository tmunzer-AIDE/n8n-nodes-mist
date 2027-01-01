import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {apiContract} from '../scripts/api-contracts.mjs';
import {headerEvidence,headerLabReport} from '../scripts/header-pagination.mjs';

const read=file=>JSON.parse(readFileSync(file,'utf8'));
const spec=read('oas/mist.openapi.json');
const catalog=read('nodes/Mist/generated/catalog.json');
const report=read('generated/header-pagination.json');
const policy=read('oas/api-overrides.json').operations;
const op=id=>catalog.operations.find(o=>o.id===id);
const compile=(o,override,s=spec)=>apiContract(s,'get',s.paths[o.path].get,o.parameters,undefined,override,{},new Set(),o.path);

test('polymorphic paging requires every readable row and a bijective discriminator mapping',()=>{
  const variants=report.operations.filter(r=>r.variants);
  assert.deepEqual(variants.map(r=>r.id),['listOrgDeviceProfiles','listOrgDevicesStats','listSiteDevices','listSiteDevicesStats']);
  for(const r of variants){
    assert.ok(r.compatible);
    assert.deepEqual(r.variants.values,['ap','gateway','switch']);
    assert.equal(r.termination,'headers');
    assert.equal(compile(op(r.id),{termination:'emptyArrayPage'}).allowValues,undefined);
  }
  const o=op('listSiteDevices');
  for(const change of [
    s=>s.config_device.discriminator.mapping.ap=s.config_device.discriminator.mapping.switch,
    s=>s.device_ap.required=[],
    s=>s.device_gateway.writeOnly=true,
    s=>s.device_switch.properties.type={type:'string',enum:['switch','ap']},
    s=>s.config_device.oneOf.push(s.config_device.oneOf[0]),
  ]){
    const changed=structuredClone(spec);
    change(changed.components.schemas);
    assert.ok(!headerEvidence(changed,changed.paths[o.path].get,o.parameters).compatible);
    assert.throws(()=>compile(o,{termination:'emptyArrayPage'},changed),/incompatible/);
  }
  assert.throws(()=>compile(op('getSiteSiteRfdiagRecording'),{termination:'emptyArrayPage'}),/incompatible/);
});

test('positive minimum needs an exact reviewed GET exception that expires on drift',()=>{
  const o=op('listOrgApsMacs'),approved=policy[o.id];
  assert.equal(compile(o,approved).termination,'emptyArrayPage');
  assert.throws(()=>compile(o,{termination:'emptyArrayPage'}),/incompatible/);
  assert.throws(()=>compile(o,{emptyArrayMinimum:approved.emptyArrayMinimum}),/standalone/);
  assert.throws(()=>compile(o,{...approved,emptyArrayMinimum:{...approved.emptyArrayMinimum,schema:'other'}}),/incompatible/);
  for(const minItems of [0,2]){
    const changed=structuredClone(spec);
    changed.components.schemas.ap_radio_macs.minItems=minItems;
    assert.throws(()=>compile(o,approved,changed),/incompatible/);
  }
});

test('lab matrix verifies evidence independently of runtime policies',()=>{
  const csv=readFileSync('docs/header-pagination-lab-review.csv','utf8');
  const observed=read('docs/live-22-evidence.json');
  const rows=headerLabReport(report,csv,observed).report.operations;
  assert.equal(rows.length,79);
  assert.equal(rows.filter(r=>r.sample).length,59);
  assert.equal(rows.filter(r=>r.sample?.forced).length,9);
  assert.equal(rows.filter(r=>r.result==='Headerless empty array').length,2);
  assert.equal(rows.filter(r=>r.result==='Zero bytes').length,1);
  observed.listOrgSites.forced.ordered=false;
  assert.throws(()=>headerLabReport(report,csv,observed),/Inconsistent/);
});
