// Run against the installed n8n host and also from the offline regression suite.
const assert = require('node:assert/strict');
const { NodeHelpers } = require('n8n-workflow');

async function verifyMocks(node, catalog) {
  const seen = new Set();
  const ids = { site_id: '50000000-0000-4000-8000-000000000052', org_id: '50000000-0000-4000-8000-000000000053', map_id: '50000000-0000-4000-8000-000000000054', guest_mac: '020000000002',
    ticket_id: '50000000-0000-4000-8000-000000000055', upgrade_id: '50000000-0000-4000-8000-000000000056', metric: 'ap-health', classifier: 'capacity', scope: 'site' };
  async function run(id, queryParameters = {}, body = {}) {
    const op = catalog.operations.find(o => o.id === id);
    const parameters = { operation: id, scope: op.scope, resource: op.resource, previewOutput: 'mock',
      outputMode: 'full', queryParameters, body: JSON.stringify(body) };
    for (const p of op.parameters.filter(p => p.in === 'path')) {
      const value = p.semantic?.rule === 'scope' ? ids.site_id : ids[p.name] ?? '50000000-0000-4000-8000-000000000057';
      parameters['path_' + p.name] = op.lookups?.[p.name] || ['site_id','org_id'].includes(p.name)
        ? { __rl: true, mode: 'id', value } : value;
    }
    const step = { type: 'CUSTOM.mist', name: id, typeVersion: 1, parameters };
    const normalize = (params, defaults) => NodeHelpers.getNodeParameters(node.description.properties, params, defaults, false, step, node.description);
    const saved = normalize(normalize(parameters, false), true);
    const [[output]] = await node.execute.call({
      getInputData: () => [{ json: {} }], getNode: () => step, continueOnFail: () => false,
      getNodeParameter: (key, _, fallback) => saved[key] ?? fallback,
      getCredentials: async () => ({ cloud: 'api.eu.mist.com', token: 'SYNTHETIC_TOKEN_NEVER_VALID' }),
      helpers: new Proxy({}, { get: () => assert.fail('Unexpected helper for ' + id) }),
    });
    assert.equal(output.pairedItem.item, 0);
    assert.ok(Array.isArray(output.json.data), id);
    assert.ok(!JSON.stringify(output.json).includes('private-text'), id);
    seen.add(id);
    return output.json.data;
  }

  const bounds = { start: '1700000000', end: '1700003600' };
  const sle = ['getSiteSleClassifierDetails','getSiteSleClassifierSummaryTrend','getSiteSleHistogram',
    'getSiteSleImpactSummary','getSiteSleSummary','getSiteSleSummaryTrend','getSiteSleThreshold',
    ...['Applications','Aps','Chassis','Gateways','Interfaces','Switches','WiredClients','WirelessClients'].map(s => 'listSiteSleImpacted' + s)];
  for (const id of sle) {
    const filter = id.startsWith('list') || id === 'getSiteSleImpactSummary';
    const [row] = await run(id, id.endsWith('Threshold') ? {} : { ...bounds, ...(filter && { classifier: 'coverage' }) });
    if (!id.endsWith('Threshold')) {
      assert.equal(row.start, Number(bounds.start), id);
      assert.equal(row.end, Number(bounds.end), id);
    }
    if (!id.startsWith('getSiteSleSummary')) assert.equal(row.metric, ids.metric, id);
    if (filter) assert.equal(row.classifier, 'coverage', id);
    if (id.includes('Classifier')) assert.equal(typeof row.classifier, 'object', id);
  }
  for (const id of ['getOrgSitesSle', 'getOrgMarvisClientInsights']) {
    const [row] = await run(id, { ...bounds, interval: '10m', page: 2, limit: 1 });
    assert.deepEqual([row.interval,row.page,row.limit,row.start,row.end], [600,2,1,1700000000,1700003600], id);
    if (id === 'getOrgSitesSle') assert.deepEqual([row.results.length,row.total], [1,3]);
  }
  for (const id of ['getSiteSdkStatsByMap','listSiteUnconnectedClientStats']) {
    const rows = await run(id);
    assert.equal(rows.length, 3);
    assert.ok(rows.every(row => row.map_id === ids.map_id && row.id !== ids.map_id));
  }
  for (const id of ['listSiteAllGuestAuthorizations','listSiteAllGuestAuthorizationsDerived']) {
    const rows = await run(id);
    assert.ok(rows[0].wlan_id);
    assert.deepEqual(await run(id, { wlan_id: [rows[0].wlan_id,rows[2].wlan_id].join(',') }), [rows[0],rows[2]]);
  }
  assert.deepEqual((await run('listOrgSuppressedAlarms', { scope: 'org' })).map(r => r.scope), ['org']);
  assert.deepEqual((await run('getOrgMxEdgeUpgradeInfo', { distro: 'sample-2' })).map(r => r.distro), ['sample-2']);
  assert.equal((await run('getOrgLicensesSummary'))[0].licenses[0].org_id, ids.org_id);
  for (const id of ['listOrgAsyncClaims','GetOrgLicenseAsyncClaimStatus']) {
    for (const detail of [true,false]) {
      const [row] = await run(id, { detail });
      const claim = row.claims?.[0] ?? row;
      if (row.claims) assert.equal(claim.org_id, ids.org_id);
      assert.equal(Object.hasOwn(claim, 'details'), detail, id);
      if (detail) assert.ok(claim.details.length);
    }
  }
  for (const [id, key] of Object.entries({ getOrgStats: 'org_id', getSiteStats: 'site_id',
    addOrgTicketComment: 'ticket_id', getOrgSsrUpgrade: 'upgrade_id' })) {
    assert.equal((await run(id, {}, { comment: 'private-text' }))[0].id, ids[key], id);
  }
  for (const id of ['getOrgGuestAuthorization','getSiteGuestAuthorization'])
    assert.equal((await run(id))[0].mac, ids.guest_mac);
  assert.equal((await run('getAdminRegistrationInfo', { recaptcha_flavor: 'hcaptcha' }))[0].flavor, 'hcaptcha');
  const macs = ['020000001123','020000001124'];
  for (const id of ['createOrgWirelessClientsBlocklist','createSiteWatchedStations',
    'createSiteWirelessClientsAllowlist','createSiteWirelessClientsBlocklist'])
    assert.deepEqual((await run(id, {}, { macs }))[0].macs, macs);
  const nodes = macs.map(mac => ({ mac }));
  assert.deepEqual((await run('createSiteDeviceHaCluster', {}, { nodes }))[0].nodes, nodes);
  const [metrics] = await run('listSiteDiscoveredSwitchesMetrics', { threshold: '21' });
  assert.equal(metrics.switch_ap_affinity.details.threshold, 21);
  assert.equal(seen.size, 39);
  for (const id of ['enableOrgE911Report','getOrgE911Report','disableOrgE911Report']) {
    const [row] = await run(id);
    assert.equal(row.status, id.startsWith('enable') ? 'scheduled' : 'disabled');
    assert.ok(!('url' in row || 'last_generated' in row));
  }
  assert.ok((await run('getOrgAsyncClaimStatus', { detail: true }))[0].details.length);
  assert.ok(!(await run('getOrgAsyncClaimStatus', { detail: false }))[0].details);
  assert.equal((await run('listSitePacketCaptures'))[0].site_id, ids.site_id);
  assert.equal(seen.size, 44);
  const a = '11111111-1234-4234-8123-123456789abc', b = '22222222-1234-4234-8123-123456789abc';
  Object.assign(ids, { msp_id: '50000000-0000-4000-8000-000000000230', device_mac: macs[0], rfdiag_id: a });
  for (const id of ['getMspInventoryByMac','getOrgOtherDeviceStats'])
    assert.equal((await run(id))[0].mac, ids.device_mac);
  const recording = await run('getSiteRfdiagRecording');
  assert.equal(recording.length, 1);
  assert.equal(recording[0].id, a);
  const [created] = await run('startSiteRecording', {}, { type: 'sdkclient', sdkclient_id: b, name: 'Lab', duration: 180, mac: macs[0] });
  assert.equal(created.name, 'Lab');
  assert.equal(created.duration, 120);
  assert.equal(created.sdkclient_id, b);
  assert.ok(!('mac' in created));
  const [updated] = await run('updateSiteRfdiagRecording', {}, { type: 'client', mac: macs[0], sdkclient_id: b, name: 'Hall', duration: 45 });
  assert.equal(updated.id, a);
  assert.equal(updated.duration, 45);
  assert.equal(updated.mac, macs[0]);
  assert.ok(!('sdkclient_id' in updated));
  for (const id of ['runSiteApAutoplacement','startSiteApAutoOrientation','startSiteAutoMapAssignment']) {
    const devices = id !== 'startSiteAutoMapAssignment';
    const [dry] = await run(id, {}, { dryrun: true, ...(devices && { macs }) });
    assert.equal(dry.started, false, id);
    if (devices) assert.deepEqual(Object.keys(dry.devices), macs);
    assert.equal((await run(id, {}, { dryrun: false }))[0].started, true, id);
  }
  for (const [id, key] of [['applySiteAutoMapAssignment','accepted_maps'],['clearSiteAutoMapAssignment','rejected_maps']]) {
    assert.deepEqual((await run(id, {}, { map_ids: [a,b] }))[0][key], [a,b]);
    assert.ok((await run(id, {}, { map_ids: [] }))[0][key].length);
  }
  assert.deepEqual((await run('bulkAssignSiteApsToMap', {}, { macs }))[0], { locked: [], moved: macs });
  assert.deepEqual((await run('updateOrgMultipleUserMacs', {}, [{ id: a, mac: macs[0] }, { id: b, mac: macs[1] }]))[0],
    { updated: [a,b], errors: [] });
  assert.deepEqual((await run('setSiteDeviceIotPort', {}, { A2: 1, DI1: 1, DO: 0, A4: 2, unknown: 1 }))[0], { A2: 1, DO: 0 });
  assert.equal((await run('setOrgCustomBucket', {}, { bucket: 'demo-pcap-123' }))[0].bucket, 'demo-pcap-123');
  assert.equal((await run('setupOrgJseIntegration', {}, { cloud_name: 'demo.example.test', username: 'private-text',
    password: 'private-text' }))[0].cloud_name, 'demo.example.test');
  for (const id of ['udpateOrgAtpAllowedList','udpateOrgAtpBlockedList']) {
    const [entries] = await run(id, {}, { domains: [{ value: 'router.example.test', comment: 'private-text' }],
      ip: [{ value: '192.0.2.1', comment: 'private-text' }, { value: '2001:db8::1' }] });
    assert.deepEqual(entries, { domains: [{ value: 'router.example.test' }], ip: [{ value: '192.0.2.1' }, { value: '2001:db8::1' }] });
  }
  assert.equal((await run('submitSiteMarvisConfigFeedback', {}, { type: 'invalid', note: 'private-text' }))[0].feedback_type, 'invalid');
  for (const id of ['listMspTickets','listOrgTickets']) {
    const all = await run(id);
    const time = String(all[1].created_at);
    assert.deepEqual(await run(id, { start: time, end: time }), [all[1]]);
    assert.deepEqual(await run(id, { duration: '10m' }), [all[2]]);
  }
  for (const [id, scope] of [['listMspAdmins','msp'],['listOrgAdmins','org']]) {
    const grants = (await run(id)).flatMap(row => row.privileges);
    const key = scope + '_id';
    assert.equal(grants.find(g => g.scope === scope)[key], ids[key]);
    assert.ok(grants.some(g => g.scope !== scope) && grants.every(g => g.scope === scope || !Object.hasOwn(g, key)));
  }
  const profiles = await run('listSiteDeviceProfilesDerived');
  assert.deepEqual(profiles.map(p => [p.type, p.site_id]), [['ap',ids.site_id],['gateway',undefined],['switch',ids.site_id]]);
  return seen.size;
}
module.exports = verifyMocks;
if (require.main === module) {
  const { Mist } = require('/opt/mist-prototype/dist/nodes/Mist/Mist.node.js');
  const catalog = require('/opt/mist-prototype/dist/nodes/Mist/generated/catalog.json');
  verifyMocks(new Mist(), catalog).then(count => console.log('Verified ' + count + ' mock operations in isolated n8n.'));
}
