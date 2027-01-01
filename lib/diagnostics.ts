import generated from '../nodes/Mist/generated/errors.json';
import type { ApiResponse } from './api';

type Profile = { kind: string; keys?: string[]; phrases?: Partial<Record<string, string[]>>; hint?: string };
type BadRequest = { method: string; path: string; query: string[]; grouping?: boolean; body?: boolean };
type Contract = { statuses: Record<string, number>; fields: string[]; html404Path?: string; badRequest?: BadRequest };
const contracts: { operations: Record<string, Contract>; profiles: Profile[] } = generated;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export class MistApiError extends Error {
  constructor(message: string, readonly statusCode?: number, readonly diagnostics?: ReturnType<typeof diagnose>) {
    super(message);
    this.name = 'MistApiError';
  }
}

const guidance: Record<number, [string, string]> = {
  400: ['validation', 'Mist rejected the parameters. Check the selected operation and input values.'],
  401: ['authentication', 'Mist rejected authentication. Check the API token and selected cloud.'],
  403: ['permission', 'Check the token scope, role and verification requirements for this operation.'],
  404: ['notFound', 'The Mist resource was not found. Check its ID, parent organization or site and cloud.'],
  405: ['method', 'Check the operation and whether this cloud supports it.'],
  408: ['timeout', 'The request timed out. Check connectivity and the target state.'],
  409: ['conflict', 'Check for an existing resource or a conflicting change.'],
  413: ['size', 'Reduce the request body or upload size.'],
  415: ['format', 'Check the body format and upload content type.'],
  422: ['validation', 'Check required fields, types and allowed values.'],
  429: ['rateLimit', 'Mist rate limit reached. Reduce concurrency and wait before another request.'],
};

function project(profile: Profile, fields: string[], body: unknown) {
  const result: { reason?: string; field?: string; counts?: { added: number; duplicated: number; rejected: number } } = {};
  if (profile.hint) result.reason = profile.hint;
  if (profile.kind === 'inventoryCounts' && object(body)) {
    const { added, duplicated, error } = body;
    if ([added, duplicated, error].some(Array.isArray) && [added, duplicated, error].every(v => v === undefined || Array.isArray(v))) {
      result.counts = { added: Array.isArray(added) ? added.length : 0, duplicated: Array.isArray(duplicated) ? duplicated.length : 0,
        rejected: Array.isArray(error) ? error.length : 0 };
    }
  }
  for (const key of profile.keys ?? (profile.kind === 'text' ? ['text'] : [])) {
    const text = key === 'text' ? body : object(body) && Object.hasOwn(body, key) ? body[key] : undefined;
    if (typeof text !== 'string' || text.length > 512) continue;
    // Return only a known schema path, a fixed diagnosis, or an exact build-time phrase.
    const match = /^(?:invalid (?:field|parameter)[: ]+|missing (?:field|parameter)[: ]+|invalid |missing )([a-z][\w.-]{0,119})[.]?$/i.exec(text);
    const issue = /^([a-z][\w.-]{0,119}): (?:this field is )?(required|invalid|invalid value|missing)\.?$/i.exec(text);
    const field = issue?.[1] ?? match?.[1].replace(/\.$/, '');
    if (field && fields.includes(field)) {
      result.field = field;
      result.reason = /^missing/i.test(text) || /required|missing/i.test(issue?.[2] ?? '') ? 'Required value missing' : 'Invalid value';
    } else if (/^JSON parse error\b/i.test(text)) {
      const location = /\bline (\d{1,6}) column (\d{1,6})\b/i.exec(text);
      result.reason = 'Invalid JSON' + (location ? ' at line ' + location[1] + ', column ' + location[2] : '');
    } else {
      const known = profile.phrases?.[key]?.find(v => v === text);
      if (known && !/^invalid field:/i.test(known)) result.reason = known;
    }
  }
  return result;
}

export function retryDelay(value?: string) {
  if (!value) return;
  if (/^\d{1,10}$/.test(value)) return Number(value) * 1000;
  if (!/^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d\d:\d\d:\d\d GMT$/.test(value)) return;
  const delay = Date.parse(value) - Date.now();
  if (Number.isFinite(delay) && delay >= 0) return delay;
}

// Inspect only the media type and a short prefix. Never include server markup in diagnostics.
function isHtml(response: ApiResponse) {
  const media = response.headers['content-type']?.split(';', 1)[0].trim().toLowerCase();
  if (media && media !== 'text/html' && media !== 'application/xhtml+xml') return false;
  const body = response.body;
  const prefix = typeof body === 'string' ? body.slice(0, 512) :
    body instanceof Uint8Array ? new TextDecoder().decode(body.subarray(0, 512)) : '';
  return /^\s*(?:<!doctype\s+html\b|<html\b|<head\b|<body\b)/i.test(prefix);
}

type Context = { operationId?: string; method: string; guarded: boolean; attempts: number; page?: number; queryKeys?: string[] };

function ambiguousAdvice(ctx: Context, policy: BadRequest) {
  const active = policy.query.filter(key => ctx.queryKeys?.includes(key)).slice(0, 6);
  return [
    'Mist rejected the request without a specific, recognized reason.',
    'Check the target scope for ' + policy.method + ' ' + policy.path + '.',
    policy.body && 'Review the required payload fields and their formats.',
    active.length && 'Review query fields including ' + active.join(', ') + '.',
    policy.grouping && 'Check the distinct grouping and feature prerequisites for this scope.',
    ctx.guarded ? 'Verify the target state before resubmitting.' : 'If this persists, check endpoint availability with Mist support.',
  ].filter(Boolean).join(' ');
}

function diagnose(ctx: Context, token: unknown, response?: ApiResponse) {
  const operationId = ctx.operationId && Object.hasOwn(contracts.operations, ctx.operationId) ? ctx.operationId : undefined;
  const contract = operationId && contracts.operations[operationId];
  const status = response?.statusCode;
  const profile = contract && status && contracts.profiles[contract.statuses[status]];
  const html404 = response?.statusCode === 404 && ctx.method === 'GET' && !ctx.guarded && contract &&
    contract.html404Path && isHtml(response) ? contract.html404Path : undefined;
  const details = html404 ? { reason: 'HTML 404 instead of the documented JSON response' }
    : profile && contract ? project(profile, contract.fields, response?.body) : {};
  const ambiguous = status === 400 && contract && contract.badRequest?.method === ctx.method &&
    !details.reason && !details.field && !details.counts ? contract.badRequest : undefined;
  const requestId = response?.headers['x-request-id'];
  const delay = retryDelay(response?.headers['retry-after']);
  const [category, advice] = status && status < 300 ? ['response', 'Check the response format and target state.']
    : status === undefined ? ['transport', 'Could not reach the selected Mist cloud. Check connectivity, TLS and request timeout.']
    : guidance[status] ?? (status >= 500 ? ['server', 'Mist returned a server error. Check service availability.']
      : ['http', 'Check the selected cloud, operation and request parameters.']);
  const partial = !!details.counts?.added;
  const unknown = ctx.guarded && (profile && contract && profile.kind === 'inventoryCounts' && !details.counts || !status || status === 408 || status >= 500 || status < 400);
  const action = html404 ? 'Check the selected cloud, target scope and proxy routing. Confirm endpoint and feature availability for GET ' + html404 + '.'
    : partial ? 'Check existing inventory before resubmitting any rejected claims.'
    : unknown ? 'Mist action outcome unknown. Verify the target before retrying.'
    : details.field ? 'Check the value and format of ' + details.field + ' in the request.'
    : ambiguous ? ambiguousAdvice(ctx, ambiguous)
    : advice;
  return {
    ...(operationId && { operationId }), method: ctx.method, category, action,
    ...(html404 && { code: 'html404', pathTemplate: html404 }),
    ...(ambiguous && { code: 'ambiguous400', pathTemplate: ambiguous.path }),
    outcome: partial ? 'partial' : unknown ? 'unknown' : status && status >= 400 && status < 500 ? 'rejected' : 'failed',
    attempts: ctx.attempts, ...(ctx.page && { page: ctx.page }), ...(status && { statusCode: status }),
    ...(requestId && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,95}$/.test(requestId) &&
      !(typeof token === 'string' && token && requestId.includes(token)) && { requestId }),
    ...(delay !== undefined && { retryAfterSeconds: Math.ceil(delay / 1000) }),
    ...details,
  };
}

export function requestFailure(ctx: Context, token: unknown, response?: ApiResponse) {
  const info = diagnose(ctx, token, response);
  const { operationId, statusCode, reason, field, counts, requestId, page, retryAfterSeconds, action } = info;
  const message = [
    operationId, statusCode && 'HTTP ' + statusCode, page && 'Page ' + page, field && 'Field ' + field,
    reason, counts && `Added ${counts.added}, duplicated ${counts.duplicated}, rejected ${counts.rejected}`,
    action, retryAfterSeconds !== undefined && 'Retry-After ' + retryAfterSeconds + 's', requestId && 'Request ID ' + requestId,
  ].filter(Boolean).join(' · ');
  return new MistApiError(message, statusCode, info);
}
