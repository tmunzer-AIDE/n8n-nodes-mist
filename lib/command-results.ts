import { safeValue } from './failures';
import { schedule, cancel as stopTimer } from './deadline';
import type { ICredentialDataDecryptedObject } from 'n8n-workflow';
import catalog from '../nodes/Mist/generated/catalog.json';
import { credentialContext, type Operation } from './preview';
import type { ApiPlan, ApiResult } from './api';

export interface CommandContract {
  channel: string;
  finished?: boolean;
  terminal?: string;
  macEnvelope?: boolean;
}
import { type Connect, nativeSocket, streamUrl, decode, object } from './websocket-client';

function eventData(value:unknown, channel:string, contract:CommandContract) {
  const data = decode(value);
  if (!data || !('event' in data || 'channel' in data)) return data;
  // Some devices wrap the event again with their compact MAC in the inner channel.
  const alias = contract.macEnvelope ? channel.replace(/00000000-0000-0000-1000-([a-f0-9]{12})\/cmd$/i, '$1/cmd') : channel;
  if (data.event !== 'data' || (data.channel !== channel && data.channel !== alias) || 'session' in data) return;
  return decode(data.data);
}

export async function collectCommand(op:Operation, plan:ApiPlan, credentials:ICredentialDataDecryptedObject,
  seconds:number, signal:AbortSignal | undefined, dispatch:()=>Promise<ApiResult>, connect:Connect = nativeSocket) {
  const { cloud } = credentialContext(catalog, credentials);
  const contract = op.command;
  const target = new URL(plan.url);
  const parts = target.pathname.split('/');
  const site = parts[4], device = parts[6];
  const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
  if (!contract || !op.api?.confirm || op.method !== 'POST' || plan.method !== op.method ||
      contract.channel !== '/sites/{site_id}/devices/{device_id}/cmd' || !uuid.test(site) || !uuid.test(device) ||
      !/^\/api\/v1\/sites\/\{site_id\}\/devices\/\{device_id\}\/[a-z0-9_]+$/.test(op.path) ||
      plan.url !== 'https://' + cloud + op.path.replace('{site_id}',site).replace('{device_id}',device))
    throw new Error('Invalid Mist command contract or target');
  if (!Number.isInteger(seconds) || seconds < 1 || seconds > 120) throw new Error('Collection timeout must be 1–120 seconds');
  if (signal?.aborted) throw new Error('Command cancelled before submission');
  const channel = contract.channel.replace('{site_id}',site).replace('{device_id}',device);
  const url = streamUrl(credentials);
  const connection = safeValue(() => connect(url, { Authorization:'Token ' + credentials.token }));
  if (!connection) throw new Error('Cannot open Mist result socket. Command was not sent.');
  const socket = connection;

  let ready!:()=>void, finish!:()=>void;
  const subscribed = new Promise<void>(resolve => { ready = resolve; });
  const stopped = new Promise<void>(resolve => { finish = resolve; });
  let reason = '', session = '', submitted = false, opened = false, bytes = 0, messages = 0;
  let wait!:AbortController;
  const early:Record<string,unknown>[] = [];
  const output:unknown[] = [];
  function stop(why:string) {
    if (reason) return;
    reason = why;
    stopTimer(wait);
    finish();
    try { socket.close(); } catch { /* already disconnected */ }
  }
  function arm(ms:number, why:string) {
    stopTimer(wait);
    wait = schedule(() => stop(why), ms);
  }
  const cancel = () => stop('cancelled');
  const total = schedule(() => stop('deadline'), seconds * 1000);
  function accept(data:Record<string,unknown>) {
    if (data.session !== session) return;
    const raw = data.raw;
    if (typeof raw !== 'string' && !object(raw)) return;
    output.push(raw);
    const terminal = contract?.terminal && typeof raw === 'string' && raw.trim() === contract.terminal
      ? 'terminalMessage' : contract?.finished && decode(raw)?.finished === true ? 'finished' : undefined;
    // A final chunk can precede both socket closure and the HTTP session response.
    if (terminal) {
      if (reason) reason = terminal;
      else stop(terminal);
    } else if (!reason) arm(3000, 'idle');
  }
  try {
    arm(10000,'subscriptionTimeout');
    signal?.addEventListener('abort',cancel,{ once:true });
    socket.onerror = () => stop('socketError');
    socket.onclose = () => stop('disconnected');
    socket.onopen = () => {
      if (opened || reason) return;
      opened = true;
      try { socket.send(JSON.stringify({ subscribe:channel })); }
      catch { stop('subscriptionFailed'); }
    };
    socket.onmessage = ({ data }) => {
      if (reason || !opened) return;
      if (typeof data !== 'string') return stop('unsupportedMessage');
      if (++messages > 512 || (bytes += Buffer.byteLength(data)) > 1024 * 1024) return stop('bufferLimit');
      const frame = decode(data);
      if (!frame) return stop('invalidMessage');
      if (frame.event === 'subscribe_failed' || frame.event === 'error') return stop('subscriptionFailed');
      if (frame.channel !== channel) return;
      if (frame.event === 'channel_subscribed') return ready();
      if (!submitted || frame.event !== 'data') return;
      const item = eventData(frame.data,channel,contract);
      if (!item || typeof item.session !== 'string') return;
      if (session) accept(item);
      else early.push(item);
    };
    await Promise.race([subscribed,stopped]);
    if (reason || signal?.aborted) throw new Error('Mist command subscription failed (' + (reason || 'cancelled') + '). Command was not sent.');
    stopTimer(wait);
    submitted = true;
    const response = await dispatch();
    const id = object(response.pages[0]?.body)?.session;
    if (typeof id !== 'string' || !id.trim() || id.length > 256 || id.trim() !== id) stop('missingSession');
    else {
      session = id;
      if (!reason) arm(15000,'firstResultTimeout');
      for (const data of early) {
        accept(data);
        if (reason === 'finished' || reason === 'terminalMessage') break;
      }
    }
    await stopped;
    const complete = reason === 'finished' || reason === 'terminalMessage';
    const commandResult = { session:session || null, status:complete ? 'completed' : output.length ? 'partial' : 'unknown',
      reason, output };
    return { response, commandResult };
  } finally {
    stopTimer(total);
    signal?.removeEventListener('abort',cancel);
    stop('closed');
    socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null;
  }
}
