// Inputs are structural types only. Never copy a vendor example or live update.
const strings={mac:'020000000001',ap_mac:'020000000002',device_id:'00000000-0000-0000-1000-020000000001',
  version:'1.2.3',name:'Example',vendor:'Example',status:'success',manufacture:'Example',os:'Linux',hostname:'demo-client',
  model:'Demo',family:'Desktop',ssid:'Example',vlan_id:'20',band:'5',proto:'ac',ip:'192.0.2.10',ext_ip:'198.51.100.10',
  ip6:'2001:db8::10',gateway:'192.0.2.1',gateway6:'2001:db8::1',dns:'192.0.2.53',netmask:'255.255.255.0',
  netmask6:'/64',state:'up',power_src:'PoE',port_id:'ge-0/0/1',running_state:'running',type:'static'};
const numbers={last_seen:1700000000,timestamp:1700000000,_time:1700000000,x:12,y:18,x_m:1.2,y_m:1.8,rssi:-58,
  snr:34,uptime:300,num_sites:3,num_clients:12,channel:36,tx_rate:866,rx_rate:433,usage:34,progress:45,
  bandwidth:40,tx_bytes:30000,rx_bytes:12000};
export function synthesize({shape,event},schema){
  const output={};
  for(const [path,types] of Object.entries(shape)){
    if(/status_id|password|secret|token|key_mgmt|psk|guest\.|username|email|serial|\.raw\.|^raw\.|prototype|constructor|__proto__/i.test(path))continue;
    const steps=path.replaceAll('[]','.0').split('.');
    if(steps.length>8)continue;
    const key=steps.at(-1)==='0'?steps.at(-2):steps.at(-1);
    const type=types[0];
    const prop=schema(path);
    if(prop?.writeOnly||prop?.format==='password')continue;
    let value;
    if(type==='object')value={};
    else if(type==='array')value=[];
    else if(type==='number')value=numbers[key]??(key.startsWith('sle_')?0.92:key.startsWith('num_')?1:10);
    else if(type==='boolean')value=false;
    else if(type==='string'){
      if(key==='event_type')value=event;
      else if(key==='status'&&event==='fwupdate')value='inprogress';
      else if(Object.hasOwn(strings,key))value=strings[key];
      else if(prop?.format==='uuid'||/^(id|uuid|\w+_id)$/.test(key))value='11111111-2222-4333-8444-555555555555';
    }
    const parent=steps.slice(0,-1).reduce((obj,k)=>obj?.[k],output);
    if(parent && typeof parent==='object' && value!==undefined)parent[steps.at(-1)]=value;
  }
  return output;
}
