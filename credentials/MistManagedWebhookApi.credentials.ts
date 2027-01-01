import type { ICredentialType, INodeProperties } from 'n8n-workflow';
import { MistWebhookApi } from './MistWebhookApi.credentials';
import { MistTokenApi } from './MistTokenApi.credentials';

/** One binding per managed registration. Never inherit automatic API authentication. */
export class MistManagedWebhookApi implements ICredentialType {
  name = 'mistManagedWebhookApi';
  displayName = 'Mist Managed Webhook API';
  icon = 'file:mist.svg' as const;
  hideDomainRestrictionFields = true;
  documentationUrl = 'https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/webhooks-add-portal.html';
  properties: INodeProperties[] = [
    ...new MistTokenApi().properties.filter(field => field.name === 'cloud' || field.name === 'token'),
    ...new MistWebhookApi().properties,
    { displayName: 'Trusted Production Origin', name: 'trustedOrigin', type: 'string', required: true, default: '',
      placeholder: 'https://workflows.example.org', description: 'Exact public HTTPS origin of your trusted n8n server without a path or trailing slash' },
  ];
}
