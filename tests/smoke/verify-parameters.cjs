// Exercise the complete generated parameter contract with synthetic inputs only.
const assert = require('node:assert/strict');
const { sample } = require('./verify-conditions.cjs');
const uuid = 'ABCDEF00-0000-0000-0000-000000000001';
const values = { uuid, uuidCsv:uuid + ',' + uuid.toLowerCase(), ipv4:'192.0.2.1', mac:'ABcd12345678', ratings:'1,5,2', country:'Us' };
const invalid = { uuid:'private-id', uuidCsv:uuid + ',,private-id', ipv4:'192.0.2.999', mac:'AB:cd:12:34:56:78', ratings:'2,6', country:'USA' };

async function verifyParameters(node, catalog, contracts) {
  let total = 0;
  let excluded = 0;
  const locator = value => ({ __rl:true, mode:'list', value });
  async function run(op, fields, mode = 'preview', orgId = '', helpers) {
    const params = { scope:op.scope, resource:op.resource, operation:op.id, executionMode:mode,
      ['confirm_' + op.id]:true, ...fields };
    const [[item]] = await node.execute.call({
      getInputData:() => [{ json:{} }], getNode:() => ({ name:'Synthetic', typeVersion:1.1 }),
      getNodeParameter:(key, _, fallback) => params[key] ?? fallback, continueOnFail:() => true,
      getCredentials:async () => ({ cloud:'api.eu.mist.com', token:'SYNTHETIC_TOKEN_NEVER_VALID', orgId }),
      helpers:helpers ?? new Proxy({}, { get:() => assert.fail('Unexpected transport or file access') }),
    });
    return item.json;
  }
  for (const op of catalog.operations) {
    const checks = op.parameters.filter(p => p.checks || p.excludedFormat);
    if (!checks.length) continue;
    const base = {};
    for (const p of op.parameters.filter(p => p.required)) {
      base[p.in + '_' + p.name] = values[p.checks?.[0]] ?? p.schema.enum?.[0] ??
        (p.schema.type === 'integer' ? p.schema.minimum ?? 1 : 'x'.repeat(p.schema.minLength || 1));
    }
    if (op.parameters.some(p => p.semantic?.rule === 'scope')) base.path_scope_id = uuid;
    if (op.parameters.some(p => p.semantic?.rule === 'target')) base.queryParameters = { mac:'020000000001' };
    if (op.hasBody) base.body = sample(contracts[op.id][op.contentTypes[0]]);
    for (const p of checks) {
      const field = (value, mode) => p.in === 'path' ? { ['path_' + p.name]:value } :
        { [mode === 'request' && op.api.pagination ? 'apiFilters' : 'queryParameters']:{ [p.name]:value } };
      if (p.excludedFormat) {
        assert.equal(op.id + '.' + p.name, 'searchOrgPskPortalLogs.name_id');
        const result = await run(op, { ...base, ...field('sso@example.test') });
        assert.equal(result.request.query.name_id, 'sso@example.test');
        excluded++;
        continue;
      }
      for (const check of p.checks) {
        const input = values[check];
        const description = op.id + '.' + p.name;
        const result = await run(op, { ...base, ...field(input) });
        assert.equal(result.error, undefined, description + ' ' + result.error);
        assert.equal(result.sentToMist, false);
        if (p.in === 'query') assert.equal(result.request.query[p.name], input, description);
        else assert.ok(result.request.url.includes(input), description);
        for (const mode of ['preview','request']) {
          const bad = invalid[check];
          const failure = await run(op, { ...base, ...field(bad, mode) }, mode);
          assert.ok(failure.error?.includes(p.in + ' parameter ' + p.name + ' '), description + ' ' + failure.error);
          assert.ok(!JSON.stringify(failure).includes(bad), description);
        }
        total++;
      }
    }
  }
  // Drive valid active inputs through the whole API path using a synthetic
  // response, and require invalid inputs to fail before any helper is called.
  const cases = {
    unique: { good:['Staff','staff','Staff '], bad:['private','other','private'], error:'unique' },
    single: { good:'abc*', bad:'private,second', error:'one value' },
    integerText: { good:'0,-12,007', bad:'0,,private', error:'integer' },
    suffix: { good:'*part*', bad:'*private', error:'suffix-only' },
    suffixCsv: { good:'abc*,*part*,literal', bad:'abc*,*private,ok', error:'suffix-only' },
  };
  const counts = {};
  for (const op of catalog.operations) {
    const fields = Object.fromEntries(op.parameters.filter(p => p.in === 'path').map(p => ['path_' + p.name, uuid]));
    for (const p of op.parameters) for (const check of p.queryChecks ?? []) {
      const { good, bad, error } = cases[check];
      const label = [op.id,p.name,check].join('.');
      const input = (value, request) => ({ ...fields,
        [request && op.api.pagination ? 'apiFilters' : 'queryParameters']:{ [p.name]:value } });
      const preview = await run(op, input(good, false));
      assert.equal(preview.error, undefined, label + ' ' + preview.error);
      assert.equal(preview.sentToMist, false);
      assert.deepEqual(preview.request.query[p.name], good, label);
      const calls = [];
      const helpers = { httpRequest:async options => {
        calls.push(options);
        const row = { ok:true };
        const body = op.api.response === 'results' ? { results:[row] } : op.api.response === 'array' ? [row] : row;
        return { statusCode:200, headers:{ 'x-page-total':'1', 'x-page-limit':'50', 'x-page-page':'1' }, body };
      } };
      const result = await run(op, input(good, true), 'request', '', helpers);
      assert.equal(result.error, undefined, label + ' ' + result.error);
      assert.equal(calls.length, 1, label);
      assert.deepEqual(calls[0].qs[p.name], good, label);
      if (check === 'unique') assert.equal(calls[0].arrayFormat, 'repeat');
      for (const output of ['request','mock','both','api']) {
        const failed = await run(op, { ...input(bad, output === 'api'), previewOutput:output },
          output === 'api' ? 'request' : 'preview');
        assert.ok(failed.error?.includes('query parameter ' + p.name + ' ') && failed.error.includes(error),
          label + ' ' + failed.error);
        assert.ok(!JSON.stringify(failed).includes('private'), label);
      }
      counts[check] = (counts[check] ?? 0) + 1;
    }
  }
  assert.deepEqual(counts, { unique:7, single:4, integerText:1, suffix:33, suffixCsv:24 });
  const operation = name => catalog.operations.find(op => op.id === name);
  const search = (name, queryParameters) => run(operation(name), { path_org_id:uuid, path_site_id:uuid, queryParameters });
  for (const mac of ['*','abc*','*abc*','abc','abc,**']) {
    assert.equal((await search('searchOrgDevices', { mac })).request.query.mac, mac);
  }
  assert.equal((await search('searchOrgInventory', { mac:'*abc' })).request.query.mac, '*abc');
  assert.equal((await search('searchSiteDevices', { mac:'abc,*part' })).request.query.mac, 'abc,*part');
  assert.deepEqual((await search('searchOrgUserMacs', { labels:['a','a'] })).request.query.labels, ['a','a']);
  assert.deepEqual((await search('searchOrgNacClients', { usermac_label:[] })).request.query.usermac_label, []);
  for (const reason_code of ['1,','1.2','1, 2','1e2',',1','', '1,,3']) {
    assert.match((await search('searchOrgWirelessClientEvents', { reason_code })).error, /reason_code.*integer/);
  }
  const nac = operation('searchOrgNacClients');
  const site = nac.parameters.find(p => p.name === 'site_id').reference.inputName;
  assert.match((await run(nac, { path_org_id:uuid, apiFilters:{ [site]:locator('a,b') } }, 'request')).error, /site_id.*one value/);
  const lldp = operation('searchOrgDevices').parameters.find(p => p.name === 'lldp_port_id').reference.inputName;
  const ports = { selection:{ ids:[locator('ge-0/0/1'),locator('*port')] } };
  assert.match((await search('searchOrgDevices', { type:'ap', [lldp]:ports })).error, /lldp_port_id.*suffix-only/);
  assert.equal(total, 1522);
  assert.equal(excluded, 1);
  const list = catalog.operations.find(o => o.id === 'listOrgSites');
  assert.match((await run(list, {}, 'preview', 'private-id')).error, /org_id.*UUID/);
  assert.ok((await run(list, {}, 'preview', uuid)).request.url.includes(uuid));
  assert.match((await run(list, { path_org_id:locator('private-id') })).error, /org_id.*UUID/);
  const inventory = catalog.operations.find(o => o.id === 'searchOrgInventory');
  for (const value of [',' + uuid, uuid + ',', uuid + ', ' + uuid, uuid + ',,' + uuid]) {
    assert.match((await run(inventory, { path_org_id:uuid, queryParameters:{ site_id:value } })).error, /site_id.*UUID/);
  }
  const input = inventory.parameters.find(p => p.name === 'site_id').reference.inputName;
  const select = value => ({ path_org_id:uuid, apiFilters:{ [input]:{ selection:{ ids:[locator(uuid),locator(value)] } } } });
  assert.match((await run(inventory, select('private-id'), 'request')).error, /site_id.*UUID/);
  const logs = catalog.operations.find(o => o.id === 'searchOrgPskPortalLogs');
  assert.match((await run(logs, { path_org_id:uuid, queryParameters:{ id:'private-id' } })).error, /id.*UUID/);
}
module.exports = { verifyParameters };
if (require.main === module) {
  const root = '/opt/mist-prototype/dist/nodes/Mist/';
  const { Mist } = require(root + 'Mist.node.js');
  verifyParameters(new Mist(), require(root + 'generated/catalog.json'), require(root + 'generated/payloads.json'))
    .then(() => console.log('Verified 1522 format and pattern checks, 69 blocking query rules, NameID, locators, CSV and credential fallback in isolated n8n.'))
    .catch(error => { console.error(error); process.exitCode = 1; });
}
