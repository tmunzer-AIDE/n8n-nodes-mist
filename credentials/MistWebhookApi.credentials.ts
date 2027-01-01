import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class MistWebhookApi implements ICredentialType {
  name = 'mistWebhookApi';
  displayName = 'Mist Webhook Signing Secret API';
  icon = 'file:mist.svg' as const;
  hideDomainRestrictionFields = true;
  documentationUrl = 'https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/webhooks-add-portal.html';
  properties: INodeProperties[] = [
    { displayName: 'Signing Secret', name: 'secret', type: 'string', typeOptions: { password: true },
      required: true, default: '', description: 'Use a unique random HTTP-POST secret for this registration only. Never use your API token.' },
    { displayName: 'Scope', name: 'scope', type: 'options', default: 'site',
      options: [{ name: 'Site', value: 'site' }, { name: 'Organization', value: 'org' }] },
    { displayName: 'Organization ID', name: 'orgId', type: 'string', required: true, default: '',
      description: 'UUID of the organization owning the registration' },
    { displayName: 'Site ID', name: 'siteId', type: 'string', required: true, default: '',
      displayOptions: { show: { scope: ['site'] } }, description: 'UUID of the registered site' },
  ];
}
