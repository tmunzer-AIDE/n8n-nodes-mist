import type { ICredentialType, INodeProperties, ICredentialTestRequest } from 'n8n-workflow';
import catalog from '../nodes/Mist/generated/catalog.json';

export class MistTokenApi implements ICredentialType {
  name = 'mistTokenApi';
  displayName = 'Mist Token API';
  // n8n 2.44.6 supports this flag. The node's internal adapter owns request policy.
  icon = 'file:mist.svg' as const;
  hideDomainRestrictionFields = true;
  documentationUrl = 'https://www.juniper.net/documentation/us/en/software/mist/automation-integration/topics/task/create-token-for-rest-api.html';
  // A self-contained test is needed for CUSTOM extensions: n8n omits their
  // supportedNodes metadata, so node-level testedBy functions are undiscoverable.
  test: ICredentialTestRequest = {
    request: {
      method: 'GET',
      url: `={{ (() => {
        const cloud = $credentials.cloud;
        const token = $credentials.token;
        const org = $credentials.orgId;
        if (!${JSON.stringify(catalog.clouds.map(c => c.host))}.includes(cloud)) throw new Error('Choose a documented Mist cloud');
        if (typeof token !== 'string' || !token || /\\s/.test(token)) throw new Error('Set an API token without whitespace or the Token prefix');
        if (org !== undefined && typeof org !== 'string') throw new Error('Organization ID must be text');
        return 'https://' + cloud + '/api/v1/' + (org && org.trim() ? 'orgs/' + encodeURIComponent(org.trim()) : 'self');
      })() }}`,
      headers: { Authorization: '=Token {{ $credentials.token }}', Accept: 'application/json' },
      allowedDomains: '={{ $credentials.cloud }}',
      disableFollowRedirect: true, sendCredentialsOnCrossOriginRedirect: false,
      skipSslCertificateValidation: false, timeout: 15_000, json: true,
    },
  };
  properties: INodeProperties[] = [
    {
      displayName: 'Cloud', name: 'cloud', type: 'options', required: true, default: '',
      options: catalog.clouds.map((cloud) => ({ name: `${cloud.name} (${cloud.host})`, value: cloud.host })),
      description: 'The Mist cloud containing your organization',
    },
    {
      displayName: 'API Token', name: 'token', type: 'string', required: true,
      typeOptions: { password: true }, default: '',
      description: 'Organization or user API token, without the Token prefix',
    },
    {
      displayName: 'Organization ID (Optional)', name: 'orgId', type: 'string', default: '',
      description: 'Default org_id for operations that need it. An explicit node path parameter overrides this value.',
    },
    {
      displayName: 'Credential testing contacts the selected Mist cloud. With an Organization ID it checks that organization; otherwise it checks the account endpoint. Preview execution does not contact Mist.',
      name: 'previewNotice', type: 'notice', default: '',
    },
  ];
  // Deliberately no authenticate/genericAuth/OAuth inheritance: those advertise proxy
  // authentication and cause n8n to inject Custom API Call into every selector.
  // Future node transports use the internal cloud-pinned credential-auth helper.
  // A direct test is independent of generic proxy authentication.
}
