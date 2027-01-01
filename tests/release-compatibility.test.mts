import test from 'node:test';
import assert from 'node:assert/strict';
import { hasControlCharacters } from '../lib/control-characters.ts';
import { Mist } from '../nodes/Mist/Mist.node.ts';
import { MistWebhookApi } from '../credentials/MistWebhookApi.credentials.ts';
import catalog from '../nodes/Mist/generated/catalog.json' with {type:'json'};

test('control checks reject exactly C0 and optionally DEL even inside a string',()=>{
  for(let code=0;code<=65535;code++){
    const value='a'+String.fromCharCode(code)+'b';
    assert.equal(hasControlCharacters(value),code<32);
    assert.equal(hasControlCharacters(value,true),code<32 || code===127);
  }
});
test('selector methods remain stable and manual signing uses the API suffix',()=>{
  const ids=new Set(catalog.resourceLookups.map(entry=>entry.lookupId));
  assert.equal(ids.size,catalog.resourceLookups.length);
  for(const id of ['inventory_fpc0_mac_chassis_mac','inventory_fpc0_mac_mac','interface_showSiteDeviceDot1xTable_port_id'])
    assert.ok(ids.has(id));
  assert.equal(new MistWebhookApi().name,'mistWebhookApi');
});
test('history limits agree in editor and offline execution on both versions',async()=>{
  const node=new Mist();
  assert.equal(node.description.defaultVersion,1.1);
  for(const typeVersion of [1,1.1]){
    const defaults=node.description.properties.filter(p=>p.name==='historySize'&&p.displayOptions?.show?.scope?.includes('orgs'));
    assert.deepEqual(defaults.map(p=>p.default),[50]);
    for(const limit of [undefined,37]){
      const id='00000000-0000-4000-8000-000000000001';
      const params:any={operation:'diagnoseOrgWebhookHistory',scope:'orgs',resource:'orgs:webhookDiagnostics',executionMode:'preview',path_org_id:id,path_webhook_id:id,historySize:limit,deliveryTopic:'alarms'};
      const [items]=await node.execute.call({getCredentials:()=>({cloud:'api.eu.mist.com',token:'SYNTHETIC'}),
        getNode:()=>({typeVersion}),getInputData:()=>[{}],continueOnFail:()=>false,
        getNodeParameter:(name:string,_i:number,fallback:unknown)=>params[name]??fallback} as any);
      assert.equal(items[0].json.limit,limit??defaults[0].default);
    }
  }
});
