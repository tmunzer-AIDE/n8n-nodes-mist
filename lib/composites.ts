import type { ICredentialDataDecryptedObject, INodeProperties } from 'n8n-workflow';
import groups from '../nodes/Mist/generated/composites.json';
import catalog from '../nodes/Mist/generated/catalog.json';
import { checkSelections } from './selection-guards';
import { diagnoseWebhook, SetupError } from './webhook-diagnostics';
import type { HttpRequest } from './api';
import { resolveOperation } from './preview';

export const hideComposites = {resource:groups.map(g=>g.resource)};

export function withComposites(fields: INodeProperties[]): INodeProperties[] {
  const merged = fields.map(field => {
    if (field.name !== 'resource') return field;
    const additions = groups.filter(g=>field.displayOptions?.show?.scope?.includes(g.scope))
      .map(g=>({name:g.name,value:g.resource}));
    return {...field, options:[...(field.options ?? []), ...additions]};
  });
  return [...merged, ...groups.flatMap(g=>g.inputs) as INodeProperties[]];
}

export function composite(scope:string, resource:string, id:string) {
  const group = groups.find(g=>g.resource===resource);
  if (!group) return;
  const action = group.actions.find(a=>a.id===id);
  if (group.scope!==scope || !action) throw new SetupError('Reselect a diagnostic action for this scope.');
  const detail = catalog.operations.find(op=>op.scope===scope && op.id===group.read);
  if (!detail) throw new SetupError('Regenerate the Mist diagnostic contracts.');
  return {group,action,detail:resolveOperation(catalog,scope,detail.resource,detail.id)};
}

export async function executeComposite(binding:NonNullable<ReturnType<typeof composite>>,
  http:HttpRequest, credentials:ICredentialDataDecryptedObject, mode:unknown, get:(name:string,fallback?:string|number|boolean)=>unknown,
  count:number, retry:boolean) {
  const {group,action,detail}=binding;
  const operation=action.kind;
  if (operation==='ping' && mode==='request' && (count!==1 || retry))
    throw new SetupError('Use one input item and disable Retry On Fail before sending a ping.');
  const values=Object.fromEntries(group.selectors.map(name=>[name,get(name)]));
  checkSelections(detail,values,credentials);
  return diagnoseWebhook(http,credentials,{
    operation,mode,scope:group.owner,orgId:values[group.orgInput],siteId:values.path_site_id,webhookId:values.path_webhook_id,
    ...((operation==='setup'||operation==='ping') && {expectedUrl:get('expectedUrl')}),
    ...(operation==='ping' && mode==='request' && {confirmPing:get('confirmPing',false)}),
    ...((operation==='history'||operation==='counts') && {topic:get('deliveryTopic','ping'),duration:get('deliveryDuration','1h')}),
    ...(operation==='history' && {limit:get('historySize',50)}),
  });
}
