import catalog from '../nodes/Mist/generated/catalog.json';
import { credentialContext } from './preview';

export function streamUrl(credentials:Record<string,unknown>) {
  const {cloud}=credentialContext(catalog,credentials);
  return 'wss://' + cloud.replace(/^api\./,'api-ws.') + '/api-ws/v1/stream';
}
export type Socket = Pick<WebSocket, 'onopen'|'onmessage'|'onclose'|'onerror'|'send'|'close'>;
export type Connect = (url:string, headers:Record<string,string>) => Socket;
// Node's native WebSocket accepts WebSocketInit headers. DOM typings only expose protocols.
export const nativeSocket: Connect = (url, headers) =>
  new (WebSocket as unknown as new(url:string, options:{ headers:Record<string,string> }) => WebSocket)(url, { headers });

export function object(value:unknown): Record<string,unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string,unknown> : undefined;
}
export function decode(value:unknown) {
  try { return object(typeof value === 'string' ? JSON.parse(value) : value); }
  catch { return undefined; }
}

