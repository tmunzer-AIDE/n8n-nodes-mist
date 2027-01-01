import { safeValue } from './failures';
import type { ICredentialDataDecryptedObject, IHttpRequestOptions } from 'n8n-workflow';
import catalog from '../nodes/Mist/generated/catalog.json';
import { credentialContext } from './preview';

/** Internal node adapter policy; not advertised as generic HTTP Request authentication. */
export async function authenticateMistRequest(
  credentials: ICredentialDataDecryptedObject,
  options: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
  const { cloud } = credentialContext(catalog, credentials);
  const target = typeof options.url === 'string' && options.url.trim()
    ? safeValue(() => new URL(options.url, options.baseURL)) : undefined;
  if (!target) {
    throw new Error('Use an HTTPS API URL on the Mist cloud selected in this credential');
  }
  if (target.protocol !== 'https:' || target.hostname !== cloud || target.port || target.username || target.password) {
    throw new Error('This Mist credential can only be used with HTTPS on its selected cloud');
  }
  const headers = Object.fromEntries(Object.entries(options.headers ?? {})
    .filter(([name]) => !['authorization', 'host'].includes(name.toLowerCase())));
  return {
    ...options,
    url: target.href,
    baseURL: undefined,
    headers: { ...headers, Authorization: `Token ${credentials.token}` },
    allowedDomains: cloud,
    // Fail closed on redirects; even a same-host redirect must not downgrade HTTPS.
    disableFollowRedirect: true,
    sendCredentialsOnCrossOriginRedirect: false,
    skipSslCertificateValidation: false,
  };
}
