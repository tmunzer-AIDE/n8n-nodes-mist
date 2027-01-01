import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRequest, createPreview } from '../lib/preview.ts';
import { previewValue } from '../lib/sensitive.ts';
import { compilePreviewRedaction } from '../scripts/preview-redaction.mjs';
import catalog from '../nodes/Mist/generated/catalog.json' with { type:'json' };
import coverage from '../generated/preview-redaction.json' with { type:'json' };

const probe = 'FAKE/secret?#%+123';
const mask = '[REDACTED]';
const credentials = { cloud:'api.eu.mist.com',token:'SYNTHETIC_credential' };
const params = (id:string,fields:object) => {
  const operation = catalog.operations.find(o => o.id === id)!;
  return { scope:operation.scope,resource:operation.resource,operation:id,path_site_id:'50000000-0000-4000-8000-000000000200',path_org_id:'50000000-0000-4000-8000-000000000201',...fields };
};
const preview = (id:string,fields:object) => createPreview(catalog,params(id,fields),credentials).request;

test('all generated paths mask a synthetic value including wildcard, query and encoded path segments', () => {
  for (const {operation,path} of coverage) {
    if (path[0] === 'path') {
      const input = params(operation,{ ['path_'+path[1]]:probe,body:{ device_id:'00000000-0000-4000-8000-000000000009' } });
      assert.ok(buildRequest(catalog,input,credentials).url.endsWith('/'+encodeURIComponent(probe)));
      assert.ok(createPreview(catalog,input,credentials).request.url.endsWith('/'+mask));
      continue;
    }
    const rules = catalog.operations.find(o => o.id === operation)!.previewRedactions!;
    for (const wildcard of ['0','sample']) {
      const value = path.reduceRight<unknown>((v,key) => key === '*' && wildcard === '0' ? [v] : { [key === '*' ? wildcard : key]:v },probe);
      assert.ok(!JSON.stringify(previewValue(value,rules,credentials.token)).includes(probe),operation + '.' + path.join('.'));
    }
  }
  assert.deepEqual(preview('searchOrgInventory',{ queryParameters:{ magic:probe,limit:10 } }).query,{ magic:mask,limit:10 });
  assert.deepEqual(preview('addOrgInventory',{ body:[probe,probe + '-2'] }).body,[mask,mask]);
});

test('schema compilation merges media types, variants, arrays and maps without copying examples', () => {
  const op = { id:'renamed',path:'/demo',method:'POST',parameters:[] };
  const secret = { type:'string',writeOnly:true,examples:[probe] };
  const components = { schemas:{ row:{ properties:{
    alias:secret, contact:{ format:'password' }, normal:{ type:'string' }, special:{ type:'string' },
  } } } };
  const content = {
    'application/json':{ schema:{ allOf:[{ oneOf:[{ properties:{ entries:{ type:'array',items:{ $ref:'#/components/schemas/row' } } } }] }] } },
    'multipart/form-data':{ schema:{ anyOf:[{ properties:{ values:{ additionalProperties:secret } } }] } },
  };
  const spec = { components,paths:{ '/demo':{ post:{ requestBody:{ content } } } } };
  const compile = (rules:object) => compilePreviewRedaction(spec,{ operations:[op] },rules);
  const { report } = compile({ row:['special'] });
  assert.deepEqual(report.map((r:any) => r.path.join('.')),['body.entries.*.alias','body.entries.*.contact','body.entries.*.special','body.values.*']);
  assert.ok(!JSON.stringify(report).includes(probe));
  assert.throws(() => compile({ row:['missing'] }),/exception/);
  assert.throws(() => compile({ unknown:['alias'] }),/exception/);
});

test('preserves public fields and input objects across Raw JSON, dictionaries and credential-like extensions', () => {
  const body = { ssid:'Guest',enabled:false,auth:{ type:'psk',psk:probe },dynamic_psk:{ enabled:true,default_psk:probe },
    auth_servers:[{ host:'radius.example.test',secret:probe }], other:{ accessToken:probe,'X-API-Key':probe,
      url:'https://demo.example.test/?signature='+encodeURIComponent(probe),text:credentials.token,
      nested:JSON.stringify({ password:probe }),psk_ids:['id'],key_mgmt:'wpa',zero:0,nullable:null } };
  const original = structuredClone(body);
  for (const raw of [body,JSON.stringify(body)]) {
    const result = preview('createSiteWlan',{ body:raw });
    assert.deepEqual(result.body,{ ssid:'Guest',enabled:false,auth:{ type:'psk',psk:mask },
      dynamic_psk:{ enabled:true,default_psk:mask },auth_servers:[{ host:'radius.example.test',secret:mask }],
      other:{ accessToken:mask,'X-API-Key':mask,url:mask,text:mask,nested:JSON.stringify({ password:mask }),psk_ids:['id'],key_mgmt:'wpa',zero:0,nullable:null } });
  }
  assert.deepEqual(body,original);
  assert.deepEqual(buildRequest(catalog,params('createSiteWlan',{ body }),credentials).body,original);
  assert.deepEqual(preview('updateOrgSettings',{ body:{ device_cert:{ key:probe,cert:probe },enable_two_factor:false } }).body,
    { device_cert:{ key:mask,cert:mask },enable_two_factor:false });
});

test('webhook exception and claim, OAuth and login secrets are display-only masks', () => {
  for (const [operation,body] of Object.entries({
    createOrgWebhook:{ name:'Test',url:'https://example.test/in/'+probe,headers:{ 'X-Private':probe },secret:probe },
    login:{ email:'demo@example.test',password:probe,two_factor:probe },
    loginOauth2:{ code:probe }, importSitePsks:[{ name:'Example',ssid:'Guest',passphrase:probe }],
  })) {
    const input = params(operation,{ path_provider:'google',body });
    const output = createPreview(catalog,input,credentials);
    assert.ok(!JSON.stringify(output).includes(probe));
    assert.deepEqual(buildRequest(catalog,input,credentials).body,body);
  }
});

test('authorization redirect masking preserves the submitted query and identifies account-link and identity-bearing responses',()=>{
  const id='getOrgOauthAppLinkedStatus';
  const fields={path_app_name:'zoom',query_forward:'https://example.invalid/'+probe};
  assert.equal(preview(id,fields).query.forward,mask);
  assert.equal(buildRequest(catalog,params(id,fields),credentials).query.forward,fields.query_forward);
  assert.ok(!JSON.stringify(preview(id,fields)).includes(probe));
});
