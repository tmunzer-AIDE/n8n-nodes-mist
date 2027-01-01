import { NodeConnectionTypes } from 'n8n-workflow';
import type { IRun, ILoadOptionsFunctions, INodeProperties, INodeType, INodeTypeDescription, ITriggerFunctions, ITriggerResponse } from 'n8n-workflow';
import { owners, streams } from '../../generated/websocket-coverage.json';
import catalog from '../Mist/generated/catalog.json';
import { buildRequest, locatorValue, type Catalog } from '../../lib/preview';
import { executeApi } from '../../lib/api';
import { searchOrganizations, searchSites, searchResource, type ResourceLookup } from '../../lib/lookups';
import { listen, sample, subscription } from '../../lib/websocket-stream';
import { uuid } from '../../lib/webhook-diagnostics';

function locator(name:string,label:string,method:string,parents:string[],scopes:string[]):INodeProperties{
  return {displayName:label,name,type:'resourceLocator',required:true,default:{mode:'id',value:''},
    displayOptions:{show:{stream:streams.filter(s=>scopes.includes(s.scope)).map(s=>s.id)}},
    typeOptions:{loadOptionsDependsOn:parents},
    modes:[{displayName:'From List',name:'list',type:'list',typeOptions:{searchListMethod:method,searchable:true}},
      {displayName:'By ID',name:'id',type:'string'}]};
}
function ids(ctx:ILoadOptionsFunctions|ITriggerFunctions){
  return ['orgId','siteId','mapId'].map(key=>locatorValue(ctx.getNodeParameter(key,'')));
}
async function verify(ctx:ILoadOptionsFunctions|ITriggerFunctions,scope:Record<string,string>){
  const credentials=await ctx.getCredentials('mistTokenApi');
  const {org_id,site_id,map_id}=scope;
  async function check(id:string,expected:Record<string,string>){
    const op=(catalog as Catalog).operations.find(o=>o.id===id);
    if(!op?.api||op.method!=='GET'||op.api.confirm)throw Error('Missing stream scope contract');
    const plan=buildRequest(catalog,{scope:op.scope,resource:op.resource,operation:id,path_org_id:org_id,
      path_site_id:site_id,path_map_id:map_id},credentials);
    const {records}=await executeApi(o=>ctx.helpers.httpRequest(o),credentials,plan,op.api);
    if(records.length!==1||Object.entries(expected).some(([k,v])=>records[0][k]!==v))
      throw Error('Reselect the Mist stream scope');
  }
  if(site_id)await check(owners.site_id,{id:site_id,org_id});
  else await check(owners.org_id,{id:org_id});
  if(map_id)await check(owners.map_id,{id:map_id,site_id});
  return credentials;
}
function allow(ctx:ILoadOptionsFunctions){
  if(ctx.getNodeParameter('loadLists',false)!==true)throw Error('Enable Load Resource Lists to search Mist');
}
export class MistWebSocketTrigger implements INodeType {
  description:INodeTypeDescription={
    displayName:'Juniper Mist WebSocket Trigger',subtitle:'={{$parameter.stream}}',name:'mistWebSocketTrigger',version:1,icon: { light: 'file:mist.svg', dark: 'file:mist.dark.svg' },group:['trigger'],
    description:'Receive continuous Mist statistics, location and event updates',defaults:{name:'Juniper Mist WebSocket Trigger'},
    inputs:[],outputs:[NodeConnectionTypes.Main,NodeConnectionTypes.Main],outputNames:['Updates','Diagnostics'],
    credentials:[{name:'mistTokenApi',required:true}],
    properties:[
      {displayName:'Stream',name:'stream',type:'options',required:true,default:'site-clients-stats',noDataExpression:true,
        options:streams.map(s=>({name:s.name,value:s.id,description:s.channel+' · '+s.fields.slice(0,8).join(', ')}))},
      {displayName:'Manual Test',name:'testMode',type:'options',default:'sample',noDataExpression:true,
        options:[{name:'Offline Sample',value:'sample'},{name:'Listen Live',value:'live'}]},
      {displayName:'Sample Options',name:'sampleOptions',type:'collection',default:{},placeholder:'Add Sample Option',
        displayOptions:{show:{testMode:['sample']}},options:[
          {displayName:'Sample Updates',name:'sampleCount',type:'number',default:1,typeOptions:{minValue:1,maxValue:50,numberPrecision:0},
            description:'Emit a synthetic sequence as one manual execution'},
          {displayName:'Sample Device Type',name:'deviceType',type:'options',default:'',
            options:[{name:'As Documented',value:''},...Array.from(new Set(streams.flatMap(s=>s.deviceTypes??[]))).map(value=>({name:value.toUpperCase(),value}))],
            displayOptions:{show:{'/stream':streams.filter(s=>s.deviceTypes?.length).map(s=>s.id)}}},
          {displayName:'Simulate Recovery',name:'simulateRecovery',type:'boolean',default:false,
            description:'Whether to include synthetic gap and resubscription diagnostics'},
        ]},
      {displayName:'Publishing opens a live stream. Offline Sample applies only to manual tests. Updates can contain sensitive client and location data.',
        name:'liveNotice',type:'notice',default:''},
      {displayName:'Load Resource Lists',name:'loadLists',type:'boolean',default:false},
      locator('orgId','Organization','organizations',[],['org','site','map']),
      locator('siteId','Site','sites',['orgId'],['site','map']),
      locator('mapId','Map','maps',['orgId','siteId'],['map']),
      {displayName:'Delivery',name:'delivery',type:'options',default:'individual',options:[
        {name:'Individual Messages',value:'individual'},{name:'Batch by Time',value:'time'},{name:'Batch by Size',value:'size'}]},
      {displayName:'Batch Options',name:'batchOptions',type:'collection',default:{},placeholder:'Add Batch Option',
        displayOptions:{show:{delivery:['size','time']}},options:[
          {displayName:'Batch Size',name:'size',type:'number',default:50,typeOptions:{minValue:1,maxValue:500,numberPrecision:0},
            displayOptions:{show:{'/delivery':['size']}}},
          {displayName:'Maximum Wait (Milliseconds)',name:'ms',type:'number',default:1000,typeOptions:{minValue:100,maxValue:60000,numberPrecision:0}},
        ]},
      {displayName:'Advanced Options',name:'advancedOptions',type:'collection',default:{},placeholder:'Add Advanced Option',options:[
        {displayName:'Detailed Diagnostics',name:'verbose',type:'boolean',default:false,
          description:'Whether to include additional stream status information'},
        {displayName:'Maximum Concurrent Update Executions',name:'concurrency',type:'number',default:0,
          description:'Zero disables waiting for downstream completion',typeOptions:{minValue:0,maxValue:100,numberPrecision:0}},
        {displayName:'Maximum Update Executions Per Second',name:'rate',type:'number',default:0,
          description:'Zero keeps default pacing. A limit may delay batches.',typeOptions:{minValue:0,maxValue:100,numberPrecision:0}},
      ]},
    ],
  };
  methods={listSearch:{
    async organizations(this:ILoadOptionsFunctions,filter=''){
      allow(this);
      return searchOrganizations(o=>this.helpers.httpRequest(o),await this.getCredentials('mistTokenApi'),filter);
    },
    async sites(this:ILoadOptionsFunctions,filter=''){
      allow(this);
      const [org]=ids(this);
      if(!uuid(org))throw Error('Choose an organization');
      return searchSites(o=>this.helpers.httpRequest(o),await this.getCredentials('mistTokenApi'),org,filter);
    },
    async maps(this:ILoadOptionsFunctions,filter=''){
      allow(this);
      const [org_id,site_id]=ids(this);
      if(!uuid(org_id)||!uuid(site_id))throw Error('Choose an organization and site');
      const credentials=await verify(this,{org_id,site_id});
      const lookup=(catalog.resourceLookups as ResourceLookup[]).find(l=>l.lookupId==='lookup_listSiteMaps_map_id');
      if(!lookup)throw Error('Missing map lookup');
      return searchResource(o=>this.helpers.httpRequest(o),credentials,lookup,{site_id},filter);
    },
  }};
  async trigger(this:ITriggerFunctions):Promise<ITriggerResponse>{
    const [org,site,map]=ids(this);
    const target=subscription(this.getNodeParameter('stream'),org,site,map);
    const manual=this.getMode()==='manual';
    if(manual && this.getNodeParameter('testMode','sample')!=='live'){
      const options=this.getNodeParameter('sampleOptions',{}) as Record<string,unknown>;
      const count=Number(options.sampleCount ?? 1);
      if(!Number.isInteger(count)||count<1||count>50)throw Error('Choose 1 to 50 sample updates');
      const deviceType=target.stream.deviceTypes?.length ? String(options.deviceType ?? '') : '';
      const events=options.simulateRecovery===true?['gap','resubscribed']:[];
      return {manualTriggerFunction:async()=>this.emit([
        Array.from({length:count},(_,i)=>({json:sample(target,i,deviceType)})),
        events.map((status,i)=>({json:{status,synthetic:true,channel:target.channel,stream:target.stream.id,generation:i+1,dropped:0}}))
      ])};
    }
    const advanced=this.getNodeParameter('advancedOptions',{}) as Record<string,unknown>;
    const concurrency=manual?0:Number(advanced.concurrency ?? 0);
    const mode=String(this.getNodeParameter('delivery','individual'));
    const batch=mode==='individual'?{}:this.getNodeParameter('batchOptions',{}) as Record<string,unknown>;
    const start=()=>listen(target,{mode,concurrency,rate:Number(advanced.rate ?? 0),
      verbose:advanced.verbose===true,size:mode==='size'?Number(batch.size ?? 50):50,
      ms:mode==='individual'?1000:Number(batch.ms ?? 1000)},{
      manual,credentials:()=>verify(this,target.scope),
      emit:rows=>{
        const done=concurrency?this.helpers.createDeferredPromise<IRun>():undefined;
        this.emit([rows.map(json=>({json})),[]],undefined,done);
        return done?.promise;
      },
      diagnostic:json=>this.emit([[],[{json}]]),
      failed:error=>this.emitError(error),
    });
    if(manual){
      let active:ReturnType<typeof start>|undefined;
      return {manualTriggerFunction:async()=>{active=start();await active.subscribed;},
        closeFunction:async()=>active?.close()};
    }
    const session=start();
    await session.subscribed;
    return {closeFunction:async()=>session.close()};
  }
}
