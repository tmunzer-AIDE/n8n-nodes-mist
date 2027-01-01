import assert from 'node:assert/strict';
import test from 'node:test';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with { type: 'json' };
import contracts from '../nodes/Mist/generated/payloads.json' with { type: 'json' };
import { verify } from './smoke/verify-conditions.cjs';
import { validateBodyValue } from '../lib/body.ts';
import { conditionCompiler } from '../scripts/payload-conditions.mjs';
import { compilePayloads } from '../scripts/payload-validation.mjs';

test('every direct, extended and reviewed omission blocks POST or warns on PUT in Preview', async () => {
  await verify(new Mist(), catalog, contracts);
});

test('direct descriptions require one verified writable sibling and literal', () => {
  const prop = (description:string) => ({ type:'string', description });
  const properties = {
    enabled:{ type:'boolean' }, mode:{ type:'string', enum:['custom'] },
    internal:{ type:'boolean', readOnly:true }, free:{ type:'string' },
    first:prop('Required if `enabled` is `false`.'),
    second:prop('Required when `mode`=`custom`, test value'),
    indirect:prop('Required if `parent.enabled`==`true`'),
    negated:prop('Not required if `enabled`==`true`'),
    compound:prop('Required if `enabled`==`true`, unless local'),
    multiple:prop('Required if `mode`==`custom`, `mode`==`other`'),
    unknown:prop('Required if `mode`==`other`'),
    unbounded:prop('Required if `free`==`yes`'),
    hidden:prop('Required if `internal`==`true`'),
    computed:{ ...prop('Required if `enabled`==`true`'), readOnly:true },
  };
  const output:any = { properties };
  conditionCompiler({}).apply({}, { properties }, output);
  assert.deepEqual(output.requiredWhen, [
    { field:'enabled', equals:false, target:'first' }, { field:'mode', equals:'custom', target:'second' },
  ]);
  const compiler = conditionCompiler({}, { demo:{ first:{ field:'enabled', equals:true, reason:'conflict' } } });
  assert.throws(() => compiler.apply({ $ref:'#/components/schemas/demo' }, { properties }, output), /Incompatible/);
  assert.throws(() => compiler.verify(), /Unused/);
  assert.throws(() => compilePayloads({}, { operations:[] }, {}, {}, {}, {}, { stale:['x','y'] }), /Unused/);
});

function check(id:string, body:unknown) {
  const missing = new Set<string>();
  validateBodyValue(body, (contracts as any)[id]['application/json'], 'Body', 0, undefined, missing);
  return [...missing].map(message => message.split(' ')[0]);
}

test('honors explicit modes, omissions, exclusions and allowed nulls', () => {
  assert.deepEqual(check('createOrgSso', { name:'lab' }), []);
  assert.deepEqual(check('createOrgSso', { name:'lab', idp_type:'saml', ldap_type:'custom',
    idp_sign_algo:'sha256', idp_sso_url:'https://example.test' }), []);
  assert.deepEqual(check('createOrgWebhook', { type:'splunk', splunk_token:null }), []);
  assert.deepEqual(check('createOrgWebhook', { type:'splunk', splunk_token:'' }), []);
  assert.deepEqual(check('createOrgWlan', { ssid:'lab', portal:{ facebook_enabled:true } }), []);
  assert.throws(() => check('updateOrgSso', { name:'lab', idp_type:'ldap', ldap_bind_dn:0 }), /must be/);
});

test('each row and dictionary entry is independent and closed switch schemas stay closed', () => {
  const privilege = { role:'read', scope:'site' };
  assert.deepEqual(check('inviteOrgAdmin', { privileges:[
    { ...privilege, site_id:'00000000-0000-4000-8000-000000000123' }, privilege,
  ] }), ['Body.privileges[1].site_id']);
  const networks = { 'private-key':{ vlan_id:1, isolation:true } };
  assert.ok(check('updateSiteSettings', { switch:{ networks } }).some(p => p.startsWith('Body.switch.networks.*.')));
  assert.throws(() => check('updateSiteSettings', { switch:{ unexpected:true } }), /unknown field/);
  assert.throws(() => check('updateSiteSettings', { switch:{ networks:1 } }), /must be/);
});

test('extended discovery requires complete alternatives and unambiguous schema references', () => {
  const spec = { components:{ schemas:{ channel:{ type:'string', enum:['a','b'] } } } };
  const ref = { $ref:'#/components/schemas/channel' };
  const discover = (description:string, other = {}) => {
    const properties = { route:ref, detail:{ type:'string', description }, ...other };
    const output:any = { properties };
    conditionCompiler(spec).apply({}, { properties }, output);
    return output.requiredWhen;
  };
  assert.deepEqual(discover('Required if `channel`==`a`'), [
    { field:'route', target:'detail', equals:'a', kind:'component' },
  ]);
  assert.equal(discover('Required if `channel`==`a`', { second:ref }), undefined);
  assert.equal(discover('Required if `route`==`a` or `route`==`bad`'), undefined);
  assert.equal(discover('Required if `route`==`a` or `other`==`b`', { other:ref }), undefined);
  assert.equal(discover('Required if\n - `route`==`a`\n - `route`==`b`\nif enabled'), undefined);
  assert.equal(discover('Required if enabled, unless local', { enabled:{ type:'boolean' } }), undefined);
  assert.equal(discover('Required if enabled', { enabled:{ type:'string', enum:['true'] } }), undefined);
  assert.equal(discover('Required if `first`==`true` and `second`==`true`',
    { first:{ type:'boolean' }, second:{ type:'boolean', readOnly:true } }), undefined);
});

test('both RADIUS flags must be explicit, with no inference from omitted or false settings', () => {
  const radius = (settings:object) => check('createOrgNetworkTemplate', { switch_mgmt:{ radius:settings } });
  for (const settings of [{}, { enabled:true }, { use_different_radius:true },
    { enabled:false, use_different_radius:true }, { enabled:true, use_different_radius:false }]) {
    assert.deepEqual(radius(settings), []);
  }
  assert.deepEqual(radius({ enabled:true, use_different_radius:true }), [
    'Body.switch_mgmt.radius.auth_servers', 'Body.switch_mgmt.radius.auth_servers_retries',
    'Body.switch_mgmt.radius.auth_servers_timeout',
  ]);
  assert.deepEqual(check('createOrgNetworkTemplate', { acl_tags:{ hidden:{ type:'any' } } }), []);
  assert.deepEqual(check('createOrgGatewayTemplate', { name:'lab', bgp_config:{ hidden:{ via:'vpn' } } }), []);
});

test('spectrum presence preserves structural errors and chassis actions only inspect supplied rows', () => {
  assert.throws(() => check('initiateSiteAnalyzeSpectrum', { band:'5', device_ids:[] }), /minimum/);
  for (const id of ['updateInstallerVirtualChassisMember','updateSiteVirtualChassisMember']) {
    assert.deepEqual(check(id, { op:'add' }), []);
    assert.deepEqual(check(id, { members:[{}] }), []);
    assert.deepEqual(check(id, { op:'remove', members:[{ member:0 }, {}] }), ['Body.members[1].member']);
    assert.deepEqual(check(id, { op:'preprovision', members:[{ member_id:0, mac:'020000000001' }] }), []);
    assert.deepEqual(check(id, { op:'renumber', members:[{}] }), []);
  }
});

test('reciprocal discovery verifies both descriptions, collection branches and schema exclusions', () => {
  const list = { type:'array', items:{ type:'string' } };
  const map = { type:'object', additionalProperties:{ type:'string' } };
  const left = { ...list, description:'Required if `active` is `true` and `right` is empty.' };
  const right = { oneOf:[list,map], description:'Required when `active`==`true` and `left` is empty.' };
  function discover(changes = {}, exclusions = {}, required:string[] = []) {
    const properties = { right, left, active:{ type:'boolean' }, ...changes };
    const output:any = { properties, required };
    const compiler = conditionCompiler({}, exclusions);
    compiler.apply({ $ref:'#/components/schemas/demo' }, { properties }, output);
    compiler.verify();
    return output.nonemptyWhen;
  }
  assert.deepEqual(discover(), [{ field:'active', equals:true, targets:['left','right'] }]);
  for (const changes of [
    { active:{ type:'string' } }, { active:{ type:'boolean', readOnly:true } },
    { right:{ ...right, readOnly:true } }, { left:{ ...left, readOnly:true } },
    { right:{ ...right, oneOf:[list,{ type:'string' }] } },
    { right:{ ...right, description:'Optional' } },
    { right:{ ...right, description:right.description.replace('true','false') } },
    { right:{ ...right, description:right.description.replace('left','other') } },
  ]) assert.equal(discover(changes), undefined);
  assert.equal(discover({}, {}, ['right']), undefined);
  const rule = { kind:'reciprocal', field:'active', equals:true, other:'right', reason:'Test exception' };
  assert.equal(discover({}, { demo:{ left:rule } }), undefined);
  assert.throws(() => discover({}, { demo:{ left:{ ...rule, other:'changed' } } }), /Incompatible/);
});

test('each sponsored portal requires one populated collection only when enabled', () => {
  for (const action of ['create','update']) for (const resource of ['OrgWlan','SiteWlan','OrgSecPolicy']) {
    const id = action + resource;
    const policy = resource === 'OrgSecPolicy';
    const validate = (portal:object) => {
      const row = { ssid:'lab', portal };
      return check(id, policy ? { wlans:[{ ssid:'first', portal:{ sponsor_enabled:true, sponsors:['a@example.test'] } }, row] } : row);
    };
    for (const sponsors of [undefined, [], {}]) for (const sponsor_email_domains of [undefined, []]) {
      const values = { ...(sponsors && { sponsors }), ...(sponsor_email_domains && { sponsor_email_domains }) };
      assert.deepEqual(validate(values), []);
      assert.deepEqual(validate({ ...values, sponsor_enabled:false }), []);
      assert.deepEqual(validate({ ...values, sponsor_enabled:true }), [policy ? 'Body.wlans[1].portal' : 'Body.portal']);
      assert.deepEqual(validate({ ...values, sponsor_enabled:true, sponsor_email_domains:['example.test'] }), []);
    }
    for (const sponsors of [['a@example.test'], { 'a@example.test':'Test' }]) {
      assert.deepEqual(validate({ sponsor_enabled:true, sponsors }), []);
      assert.deepEqual(validate({ sponsor_enabled:true, sponsors, sponsor_email_domains:['example.test'] }), []);
    }
    assert.throws(() => validate({ sponsor_enabled:true, sponsors:null }), /exactly one/);
    assert.throws(() => validate({ sponsor_enabled:true, sponsors:['a@example.test'], sponsor_email_domains:[1] }), /must be/);
  }
});

test('reviewed conditions require matching OAS evidence and reject stale policies', () => {
  const policy = { field:'mode.name', values:['managed'], targetType:'array',
    ignoredWhenEnabled:'service.active', reason:'Uses the external service' };
  const enabled = { type:'boolean', description:'When enabled:\n  * `servers` is ignored' };
  function compile(guard = enabled, rule = policy, exclude = false) {
    const properties = {
      mode:{ type:'object', properties:{ name:{ type:'string', enum:['managed'] } } },
      service:{ type:'object', properties:{ active:guard } },
      servers:{ type:'array', items:{ type:'string' }, description:'Required when `mode.name`==`managed`' },
    };
    const output:any = { properties };
    const compiler = conditionCompiler({}, exclude ? { custom:{ servers:{} } } : {}, { custom:{ servers:rule } });
    compiler.apply({ $ref:'#/components/schemas/custom' }, { properties }, output);
    compiler.verify();
    return output.requiredWhen;
  }
  assert.deepEqual(compile(), [{ target:'servers', field:'mode.name', equals:'managed', override:true,
    ignoredWhenEnabled:'service.active' }]);
  assert.throws(() => compile({ ...enabled, description:'When enabled: no changes' }), /Incompatible/);
  assert.throws(() => compile({ ...enabled, type:'string' }), /Incompatible/);
  assert.throws(() => compile(enabled, { ...policy, targetType:'string' }), /Incompatible/);
  assert.throws(() => compile(enabled, { ...policy, values:['different'] }), /Incompatible/);
  assert.throws(() => compile(enabled, policy, true), /Conflicting/);
  assert.throws(() => conditionCompiler({}, {}, { stale:{ servers:policy } }).verify(), /Unused/);
});

test('reviewed ACL, tunnel and chassis checks exclude unrelated modes and preserve row scope', () => {
  for (const type of ['radius_group','aruba_user_role']) {
    assert.deepEqual(check('createOrgNetworkTemplate', { acl_tags:{ secret:{ type }, other:{ type, radius_group:'x' } } }),
      ['Body.acl_tags.*.radius_group']);
  }
  assert.deepEqual(check('createOrgNetworkTemplate', { acl_tags:{ a:{ type:'static_gbp', gbp_tag:0 } } }), []);
  const ports = (usage:string, extra = {}) => check('createOrgNetworkTemplate',
    { switch_matching:{ rules:[{ port_config:{ private:{ usage, ...extra } } }] } });
  assert.deepEqual(ports('vlan_tunnel'), ['Body.switch_matching.rules[0].port_config.*.port_network']);
  assert.deepEqual(ports('vlan_tunnel', { port_network:'lab' }), []);
  for (const usage of ['inet','custom_vlan_tunnel','VLAN_TUNNEL']) assert.deepEqual(ports(usage), []);
  for (const id of ['updateInstallerVirtualChassisMember','updateSiteVirtualChassisMember']) {
    const member = { mac:'020000000001' };
    assert.deepEqual(check(id, { op:'add', members:[{ ...member, vc_role:'backup' }, member] }), ['Body.members[1].vc_role']);
    assert.deepEqual(check(id, { op:'preprovision', members:[{ ...member, member_id:0 }] }), []);
  }
});

test('reviewed WLAN dependencies use explicit settings in the same row and keep structural errors blocking', () => {
  const wlan = (fields:object) => check('updateOrgWlan', { ssid:'test', ...fields });
  const auth = { type:'eap' };
  for (const mist_nac of [{}, { enabled:false }]) assert.deepEqual(wlan({ auth, mist_nac }), ['Body.auth_servers']);
  assert.deepEqual(wlan({ auth:{ type:'eap192' } }), []);
  assert.deepEqual(wlan({ auth, mist_nac:{ enabled:true } }), []);
  assert.deepEqual(wlan({ auth, auth_servers:[] }), []);
  assert.throws(() => wlan({ auth, mist_nac:{ enabled:true }, auth_servers:1 }), /must be/);
  const portal = { facebook_enabled:true, facebook_client_id:'custom' };
  for (const facebook_client_id of [null,'']) assert.deepEqual(wlan({ portal:{ ...portal, facebook_client_id } }), []);
  for (const facebook_client_secret of [null,'','synthetic']) {
    assert.deepEqual(wlan({ portal:{ ...portal, facebook_client_secret } }), []);
  }
  assert.deepEqual(wlan({ portal:{ ...portal, facebook_enabled:false } }), []);
  assert.deepEqual(check('createOrgSecPolicy', { wlans:[
    { ssid:'one', auth, mist_nac:{ enabled:true }, portal },
    { ssid:'two', auth, portal:{ facebook_enabled:true } },
  ] }), ['Body.wlans[0].portal.facebook_client_secret','Body.wlans[1].auth_servers']);
});
