import { safeValue } from './failures';
import { hasControlCharacters } from './control-characters';
import { sleep as hostSleep } from 'n8n-workflow';
import { MistApiError, requestFailure, retryDelay } from './diagnostics';
export { MistApiError } from './diagnostics';
import type { ICredentialDataDecryptedObject, IHttpRequestOptions } from 'n8n-workflow';
import { validPayloadFormat } from './payload-formats';
import { authenticateMistRequest } from './credential-auth';

export type HttpRequest = (options: IHttpRequestOptions) => Promise<unknown>;
export interface ApiPlan { method: string; url: string; query: Record<string, unknown>; body?: unknown; contentType?: string }
interface Series {
  axis: string;
  columns: Record<string, string[]>;
  required: string[];
}
export interface ApiContract {
  previewOnly?: boolean;
  operationId?: string;
  timeRange?: boolean;
  series?: Series;
  termination?: string;
  searchEnvelope?: string;
  response: string;
  pagination?: string;
  maxPageSize?: number;
  savedQuery?: { response: string; singlePage: string; allowValues?: boolean; controls: string[] };
  singlePage?: string;
  cursorKey?: string;
  pageContext?: string[];
  rowVariants?: string[][];
  derivedArray?: true;
  numericDictionary?: true;
  metricWindow?: 'window' | 'series';
  emptyResponse?: { kind: string; identity?: string; omit?: string };
  confirm?: boolean;
  allowValues?: boolean;
  formFields?: string[];
  formRequired?: string[];
}
export interface ApiOptions {
  confirmed?: boolean;
  returnAll?: boolean;
  limit?: number;
  fullResponse?: boolean;
  signal?: AbortSignal;
  deadline?: number;
  sleep?: (ms: number, signal?: AbortSignal) => Promise<void>;
}
export interface ApiResponse { searchMetadata?: Record<string,number>; statusCode: number; headers: Record<string, string>; body: unknown }
export interface ApiResult { records: Record<string, unknown>[]; pages: ApiResponse[]; complete: boolean; binary?: Buffer }

const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const MAX_PAGES = 100;
const MAX_RECORDS = 10_000;
const MAX_RESPONSE_BYTES = 10_000_000;

export { redacted } from './sensitive';

function cancelled(signal?: AbortSignal): void {
  if (signal?.aborted) throw new MistApiError('Mist request cancelled');
}

async function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  cancelled(signal);
  const elapsed = await hostSleep(ms, signal).then(() => true, () => false);
  if (!elapsed) throw new MistApiError('Mist request cancelled');
}

function responseFrom(value: unknown, format: string): ApiResponse | MistApiError {
  if (!isObject(value) || typeof value.statusCode !== 'number' || !Number.isInteger(value.statusCode) || value.statusCode < 100 || value.statusCode > 599 || !isObject(value.headers)) {
    return new MistApiError('Mist returned an invalid HTTP response');
  }
  const headers = Object.fromEntries(Object.entries(value.headers).map(([key, val]) => [key.toLowerCase(), String(val)]));
  let body = value.body;
  if (value.statusCode >= 400 && body instanceof Uint8Array && body.byteLength <= 65536) body = new TextDecoder().decode(body);
  if ((format !== 'binary' || value.statusCode >= 400) && typeof body === 'string' && body) {
    const text = body;
    const parsed = safeValue<unknown>(() => JSON.parse(text));
    if (parsed !== undefined) body = parsed;
    else {
      if (format === 'auto' || value.statusCode >= 400) return { statusCode: value.statusCode, headers, body };
      if (value.statusCode >= 200 && value.statusCode < 300) return new MistApiError('Mist returned non-JSON data for a JSON operation');
      body = undefined;
    }
  }
  return { statusCode: value.statusCode, headers, body };
}

/** Read-only native n8n adapter. Never log/return raw transport errors containing request headers. */
export async function requestJson(http: HttpRequest, credentials: ICredentialDataDecryptedObject, plan: ApiPlan, options: ApiOptions = {}): Promise<ApiResponse> {
  if (plan.method !== 'GET') throw new MistApiError('Read-only lookup requires GET');
  return send(http, credentials, plan, { response: 'object' }, options);
}

// The host may wrap a socket failure. Never infer retryability from vendor text.
function transientTransport(error: unknown): boolean {
  for (let depth=0; depth<3 && isObject(error); depth++) {
    if (error.response || error.statusCode || error.status || error.name==='AbortError' || error.name==='CanceledError') return false;
    if (typeof error.code==='string') return ['ECONNRESET','ETIMEDOUT','EAI_AGAIN','EPIPE','UND_ERR_CONNECT_TIMEOUT','UND_ERR_SOCKET'].includes(error.code);
    error=error.cause;
  }
  return false;
}

async function send(http: HttpRequest, credentials: ICredentialDataDecryptedObject, plan: ApiPlan, contract: ApiContract, options: ApiOptions, page?: number): Promise<ApiResponse> {
  if (contract.previewOnly) throw new MistApiError('Preview only. This authorization flow does not support Mist API token authentication.');
  const method = plan.method;
  if (method !== 'GET' && method !== 'POST' && method !== 'PUT' && method !== 'DELETE') throw new MistApiError('Unsupported HTTP method');
  const guarded = method !== 'GET' || contract.confirm;
  if (guarded && options.confirmed !== true) throw new MistApiError('Enable Confirm Action before sending this request');
  const binary = contract.response === 'binary';
  const started = Date.now();
  for (let attempt = 0; attempt < 3; attempt++) {
    cancelled(options.signal);
    const remaining = Math.min(started + 60_000, options.deadline ?? Infinity) - Date.now();
    if (remaining <= 0) throw new MistApiError('Mist request exceeded its time budget');
    const request = await authenticateMistRequest(credentials, {
      method, url: plan.url, arrayFormat: 'repeat', qs: plan.query as IHttpRequestOptions['qs'],
      headers: { Accept: binary ? '*/*' : 'application/json',
        ...(plan.body !== undefined && { 'Content-Type': plan.contentType ?? 'application/json' }) },
      ...(plan.body !== undefined && { body: plan.body as IHttpRequestOptions['body'] }),
      ...(binary ? { encoding: 'arraybuffer' as const } : { json: !plan.contentType }),
      returnFullResponse: true,
      ignoreHttpStatusErrors: true, timeout: Math.min(15_000, remaining), abortSignal: options.signal,
    });
    const context = { operationId: contract.operationId, method, guarded: !!guarded, attempts: attempt + 1, page };
    let value: unknown;
    try { value = await http(request); }
    catch (error) {
      if (!guarded) {
        cancelled(options.signal);
        const delay = 500 * 2 ** attempt;
        if (attempt < 2 && Date.now()+delay < Math.min(started+60_000,options.deadline??Infinity)
            && safeValue(()=>transientTransport(error))) {
          await (options.sleep ?? sleep)(delay,options.signal);
          continue;
        }
      }
      throw requestFailure(context, credentials.token);
    }
    if (guarded && options.signal?.aborted) throw requestFailure(context, credentials.token);
    cancelled(options.signal);
    const response = safeValue(() => responseFrom(value, contract.response));
    if (!response || response instanceof MistApiError) {
      if (guarded || !response) throw requestFailure(context, credentials.token);
      throw response;
    }
    if (response.statusCode >= 200 && response.statusCode < 300) return response;
    const retryable = [429, 502, 503, 504].includes(response.statusCode);
    const delay = retryDelay(response.headers['retry-after']) ?? 500 * 2 ** attempt;
    if (guarded || !retryable || attempt === 2 || delay > 30_000 ||
        Date.now() + delay >= Math.min(started + 60_000, options.deadline ?? Infinity)) {
      throw requestFailure(response.statusCode === 400 ? { ...context, queryKeys: Object.keys(plan.query) } : context, credentials.token, response);
    }
    await (options.sleep ?? sleep)(delay, options.signal);
  }
  throw new MistApiError('Mist retry budget exhausted');
}

const pagingHeaders = ['x-page-total', 'x-page-limit', 'x-page-page'];
function pagination(response: ApiResponse, page: number): { more: boolean; total: number } {
  const values = pagingHeaders.map(key => response.headers[key]);
  if (values.every(value => value === undefined)) {
    throw new MistApiError('Mist omitted pagination headers; completeness cannot be established. Use Limit mode to retrieve a bounded result.');
  }
  const [total, size, returnedPage] = values.map(Number);
  if (values.some(value => value === undefined || !/^\d+$/.test(value)) || !Number.isSafeInteger(total) || !Number.isSafeInteger(size) || size < 1 || returnedPage !== page) {
    throw new MistApiError('Mist returned invalid pagination headers; results were not emitted as a complete list');
  }
  return { more: size * page < total, total };
}

export async function executeRead(http: HttpRequest, credentials: ICredentialDataDecryptedObject, plan: ApiPlan, contract: ApiContract, options: ApiOptions = {}): Promise<ApiResult> {
  if (plan.method !== 'GET') throw new MistApiError('Read-only lookup requires GET');
  return executeApi(http, credentials, plan, contract, options);
}

function nextPage(base: string, next: unknown): string | undefined {
  if (next === undefined || next === null || next === '') return;
  if (typeof next !== 'string') throw new MistApiError('Invalid next page');
  if (!URL.canParse(next, base)) throw new MistApiError('Invalid pagination URL');
  const target = new URL(next, base);
  const original = new URL(base);
  if (target.origin !== original.origin || target.pathname !== original.pathname || target.username || target.password || target.hash || !target.search) {
    throw new MistApiError('Unsafe next page link. Expected the same cloud and operation path');
  }
  return target.href;
}

function singlePageComplete(contract: ApiContract, query: ApiPlan['query'], response: ApiResponse, count: number) {
  const body = isObject(response.body) ? response.body : undefined;
  if (response.statusCode === 204 || (query.page !== undefined && query.page !== 1) || query.search_after ||
      body?.next || body?.search_after || (body?.page !== undefined && body.page !== 1)) return false;
  const headers = response.headers;
  const hasPaging = ['x-page-total', 'x-page-limit', 'x-page-page'].some(key => headers[key] !== undefined);
  if (hasPaging) {
    try {
      const state = pagination(response, 1);
      if (state.more || state.total !== count) return false;
    } catch { return false; }
  }
  if (contract.response === 'array') return hasPaging;
  return contract.singlePage === 'matchingTotal' && body?.total === count &&
    (body.limit === undefined || (Number.isSafeInteger(body.limit) && Number(body.limit) >= count));
}

// Ignore JSON property and row order when detecting a replayed page.
function pageSignature(rows: unknown[]): string {
  const canonical = (row: unknown) => JSON.stringify(row, (_, field) =>
    isObject(field) ? Object.fromEntries(Object.keys(field).sort().map(key => [key, field[key]])) : field);
  return JSON.stringify(rows.map(canonical).sort());
}

function checkVariant(contract: ApiContract, rows: Record<string, unknown>[], previous?: number) {
  for (const row of rows) {
    const matches = contract.rowVariants!.filter(keys => keys.every(key => Object.hasOwn(row, key)));
    const current = contract.rowVariants!.indexOf(matches[0]);
    if (matches.length !== 1 || (previous !== undefined && previous !== current)) {
      throw new MistApiError('Unexpected or changing results variant');
    }
    previous = current;
  }
  return previous;
}

// Convert columns to samples for the shared collection budgets and Limit, then transpose once.
class AlignedSamples {
  private metadata?: Record<string, unknown>;
  private keys?: string[];
  private previous?: number;
  private direction?: number;

  constructor(private readonly series: Series) {}

  read(body: Record<string, unknown>) {
    const { axis, columns, required } = this.series;
    const times = body[axis];
    const keys = Object.keys(columns).filter(key => Object.hasOwn(body, key));
    if (!Array.isArray(times) || times.length > 100 || !keys.length || required.some(key => !keys.includes(key)) ||
        (this.keys && (keys.length !== this.keys.length || keys.some((key, i) => key !== this.keys![i]))) ||
        Object.keys(body).some(key => Array.isArray(body[key]) && key !== axis && !keys.includes(key))) {
      throw new MistApiError('Missing or changing time-series columns');
    }
    const { start, end, interval } = body;
    if (![start, end, interval].every(Number.isSafeInteger) || Number(end) <= Number(start) || Number(interval) <= 0 ||
        (this.metadata && ['start','end','interval'].some(key => this.metadata![key] !== body[key]))) {
      throw new MistApiError('Invalid or changing time-series window');
    }
    this.metadata ??= { start, end, interval, page: body.page, limit: body.limit };
    this.keys ??= keys;
    const rows = times.map(time => {
      const current = typeof time === 'string' ? Date.parse(time) : NaN;
      if (!Number.isFinite(current)) throw new MistApiError('Invalid time-series timestamp');
      if (this.previous !== undefined) {
        const direction = Math.sign(current - this.previous);
        if (!direction || (this.direction && direction !== this.direction)) {
          throw new MistApiError('Repeated or out-of-order time-series timestamp');
        }
        this.direction = direction;
      }
      this.previous = current;
      return { [axis]: time } as Record<string, unknown>;
    });
    for (const key of keys) {
      const values = body[key];
      if (!Array.isArray(values) || values.length !== times.length) throw new MistApiError('Misaligned time-series samples');
      values.forEach((value, i) => {
        if (!columns[key].some(type => type === 'integer' ? Number.isSafeInteger(value) :
            type === 'number' ? Number.isFinite(value) : type === 'string' && typeof value === 'string')) {
          throw new MistApiError('Unexpected time-series sample type');
        }
        rows[i][key] = value;
      });
    }
    return rows;
  }

  merge(rows: Record<string, unknown>[]) {
    const keys = [this.series.axis, ...this.keys!];
    return { ...this.metadata, ...Object.fromEntries(keys.map(key => [key, rows.map(row => row[key])])) };
  }
}

// A metric response can omit results entirely. Keep recognized window metadata
// separate from samples and never infer exhaustion from the absence of a page.
function alternateWindow(body: Record<string, unknown>, mode: 'window' | 'series', response: ApiResponse, full?: boolean): ApiResult {
  const { start, end, interval, limit, page, rt, ...columns } = body;
  const fail = (): never => { throw new MistApiError('Invalid metric window or unaligned samples'); };
  const integer = (x: unknown): x is number => typeof x === 'number' && Number.isSafeInteger(x);
  if (!integer(start) || !integer(end) || start < 0 || end <= start || !integer(interval) || interval <= 0) return fail();
  const series = mode === 'series';
  if (series ? !integer(limit) || limit < 1 : Object.hasOwn(body,'limit')) return fail();
  const metadata = { start, end, interval, ...(series && { limit }) };
  const pages = (fields: object) => full ? [{ ...response, body: fields }] : [];
  if (!Object.hasOwn(body,'rt') && !Object.hasOwn(body,'page') && !Object.keys(columns).length)
    return { records: [], pages: pages(metadata), complete: false };
  if (!series || page !== 1 || !Array.isArray(rt) || !rt.length || !integer(limit) ||
      rt.length > Math.min(limit,MAX_RECORDS) || !Object.keys(columns).length) return fail();
  let previous: number | undefined;
  for (const timestamp of rt) {
    const time = typeof timestamp === 'string' ? Date.parse(timestamp) : NaN;
    if (!Number.isFinite(time) || (previous !== undefined && time - previous !== interval * 1000)) return fail();
    previous = time;
  }
  for (const [key, values] of Object.entries(columns)) {
    if (!/^[a-z][a-z0-9_]*$/.test(key) || ['constructor','prototype','error','errors','next','total'].includes(key) ||
        !Array.isArray(values) || values.length !== rt.length || values.some(x => x !== null && !Number.isFinite(x))) return fail();
  }
  return { records: [body], pages: pages({ ...metadata, page }), complete: false };
}

type Progress = {
  first?: Record<string,unknown>;
  wrapped?: boolean;
  continuation?: {search_after:string; start:number; end:number; limit:number; page:number};
  variant?: number;
  cursor?: string;
  cursorContext: Map<string,unknown>;
  expectedTotal?: number;
  pageSize?: number;
  link?: string;
  seen: Set<string>;
};

interface PageInput {
  progress: Progress;
  response: ApiResponse;
  query: ApiPlan['query'];
  contract: ApiContract;
  plan: ApiPlan;
  page: number;
  options: ApiOptions;
  records: ApiResult['records'];
  value: unknown;
  envelope?: Record<string,unknown>;
  limit: number;
}

function validateContract(plan: ApiPlan, contract: ApiContract) {
  if (contract.pagination && (plan.method !== 'GET' || contract.confirm)) throw new MistApiError('Cannot paginate a confirmed action');
  const nested = contract.pagination === 'nested';
  const aligned = contract.pagination === 'aligned';
  const searchId=contract.searchEnvelope;
  if (searchId!==undefined && (!/^[a-z][a-z0-9_]*$/.test(searchId) || contract.pagination!=='page' ||
      contract.response!=='array' || contract.allowValues || contract.termination || contract.emptyResponse))
    throw new MistApiError('Invalid alternate search contract');
  const emptyFirst = contract.termination === 'emptyArrayPage';
  const cursorKey = contract.pagination === 'cursor' ? contract.cursorKey : undefined;
  if (contract.derivedArray !== undefined && (contract.derivedArray !== true || contract.confirm ||
      plan.method !== 'GET' || contract.response !== 'object' || contract.pagination || contract.emptyResponse))
    throw new MistApiError('Invalid derived array contract');
  if (contract.numericDictionary !== undefined && (contract.numericDictionary !== true || contract.confirm ||
      plan.method !== 'GET' || contract.response !== 'array' || contract.pagination || contract.singlePage || contract.emptyResponse))
    throw new MistApiError('Invalid numeric dictionary contract');
  if (contract.metricWindow !== undefined && (!['series','window'].includes(contract.metricWindow) || contract.confirm ||
      plan.method !== 'GET' || contract.response !== 'results' || contract.pagination || contract.singlePage || contract.emptyResponse))
    throw new MistApiError('Invalid metric window contract');
  const policy = contract.emptyResponse;
  if (policy && (plan.method !== 'GET' || contract.confirm || !(
    (policy.kind === 'emptyArray' && contract.response === 'object' && !contract.pagination) ||
    (policy.kind === 'zeroBytes' && contract.response === 'array' && (!contract.pagination || contract.pagination === 'page')) ||
    (policy.kind === 'identityRows' && nested && policy.identity && policy.omit &&
      contract.pageContext?.includes(policy.omit) && contract.rowVariants?.every(keys => keys.includes(policy.identity!)))
  ))) throw new MistApiError('Invalid empty response contract');
  if ((contract.pagination && !['page', 'next', 'total', 'nested', 'cursor', 'emptyPage', 'aligned'].includes(contract.pagination)) ||
      (aligned && (contract.termination !== 'emptyPage' || contract.response !== 'object' ||
        !contract.series?.axis || !Object.keys(contract.series.columns ?? {}).length || !Array.isArray(contract.series.required))) ||
      (!aligned && (contract.series || (contract.termination !== undefined && !emptyFirst))) ||
      (emptyFirst && (contract.pagination !== 'page' || contract.response !== 'array' ||
        contract.allowValues || policy || contract.singlePage)) ||
      (contract.pagination === 'emptyPage' && (contract.response !== 'results' || contract.allowValues)) ||
      (nested && (contract.response !== 'object' || !contract.pageContext || !contract.rowVariants?.length)) ||
      (contract.pagination === 'cursor' && (contract.response !== 'results' || !cursorKey || !/^[a-z][a-z0-9_]*$/i.test(cursorKey)))) {
    throw new MistApiError('Invalid pagination contract');
  }
  return { nested, aligned, searchId, cursorKey, policy };
}

function unwrapSearch(searchId:string, {response,plan,progress,records,page,query}: Omit<PageInput,'value'>) {
  const row=response.body;
  const alternate=isObject(row);
  if (progress.wrapped!==undefined && progress.wrapped!==alternate) throw new MistApiError('Search response shape changed');
  progress.wrapped=alternate;
  if (alternate) {
    const {results,total,limit:size,start,end}=row;
    if (response.statusCode!==200 || !Array.isArray(results) || typeof total!=='number' ||
        !Number.isSafeInteger(total) || total<records.length+results.length ||
        typeof size!=='number' || !Number.isSafeInteger(size) || size<1 || size>Number(query.limit) ||
        results.length>size || (progress.expectedTotal!==undefined&&progress.expectedTotal!==total) ||
        (progress.pageSize!==undefined&&progress.pageSize!==size) || typeof start!=='number' || typeof end!=='number' ||
        !Number.isFinite(start) || !Number.isFinite(end) || start>end ||
        Object.keys(row).some(k=>!['results','limit','total','start','end','page','next'].includes(k)) ||
        (row.page!==undefined&&row.page!==query.page) ||
        (progress.continuation && (start!==progress.continuation.start || end!==progress.continuation.end)) ||
        Object.keys(response.headers).some(k=>['link','content-range','x-total-count','x-next-page'].includes(k)||
          (k.startsWith('x-page-')&&!pagingHeaders.includes(k))))
      throw new MistApiError('Invalid search envelope metadata');
    if (pagingHeaders.some(k=>response.headers[k]!==undefined) &&
        (pagination(response,page).total!==total || Number(response.headers['x-page-limit'])!==size))
      throw new MistApiError('Conflicting search paging headers');
    const next=nextPage(plan.url,row.next);
    if ((!next && records.length+results.length<total) || (next && results.length!==size))
      throw new MistApiError('Inconsistent search continuation');
    progress.continuation=undefined;
    if (next) {
      const params=new URL(next).searchParams;
      const token=params.get('search_after');
      if (!token || token.length>8192 || progress.seen.has('cursor:'+token) ||
          ['page','limit','start','end','search_after'].some(key=>params.getAll(key).length!==1 || !params.get(key)) ||
          params.get('page')!=='1' || Number(params.get('limit'))!==size ||
          Number(params.get('start'))!==start || Number(params.get('end'))!==end)
        throw new MistApiError('Invalid search continuation');
      // Ignore all link filters. Rebuild the query on the original URL.
      progress.seen.add('cursor:'+token);
      progress.continuation={search_after:token,start,end,limit:size,page:1};
    }
    for (const entry of results) {
      const id=isObject(entry)&&entry[searchId];
      if (typeof id!=='string'||!validPayloadFormat(id,'uuid')||progress.seen.has(id.toLowerCase()))
        throw new MistApiError('Invalid or repeated search identity');
      progress.seen.add(id.toLowerCase());
    }
    progress.pageSize=size;
    progress.expectedTotal=total;
    response.searchMetadata={limit:size,total,start,end};
    response.body=results;
  }
}

function headerPage({ contract, response, page, options, records, progress }: PageInput): boolean | 'partial' {
  const emptyFirst = contract.termination === 'emptyArrayPage';
  const body = response.body;
  const missing = pagingHeaders.every(key => response.headers[key] === undefined);
  if (emptyFirst && missing) {
    const conflict = Object.keys(response.headers).some(key => key.startsWith('x-page-') ||
      ['link', 'content-range', 'x-total-count', 'x-next-page'].includes(key));
    if (conflict || page !== 1) throw new MistApiError('Missing or conflicting pagination evidence');
    // Reviewed exception only for an explicit empty first response. Never probe a populated headerless page.
    if (response.statusCode === 200 && Array.isArray(body) && body.length === 0) {
      return false;
    }
  }
  if (!options.returnAll && missing) {
    return 'partial';
  }
  const state = pagination(response, page);
  if (emptyFirst && Array.isArray(body)) {
    const size = Number(response.headers['x-page-limit']);
    if ((progress.expectedTotal !== undefined && progress.expectedTotal !== state.total) ||
        (progress.pageSize !== undefined && progress.pageSize !== size) || body.length > size || records.length > state.total)
      throw new MistApiError('Conflicting pagination totals or page size');
    progress.expectedTotal = state.total;
    progress.pageSize = size;
    if (body.length) {
      const signature = pageSignature(body);
      if (progress.seen.has(signature)) throw new MistApiError('Repeated pagination results');
      progress.seen.add(signature);
    }
  }
  const more = state.more;
  if (!more && records.length !== state.total) throw new MistApiError('Mist pagination total does not match the collected records');
  return more;
}

function emptyTerminatedPage({ contract, response, envelope, page, query, value, records, progress }: PageInput): boolean | 'partial' {
  const aligned = contract.pagination === 'aligned';
  const size = envelope?.limit;
  if (!envelope || envelope.page !== page || typeof size !== 'number' || !Number.isSafeInteger(size) ||
      size < 1 || size > Number(query.limit) || (progress.pageSize !== undefined && size !== progress.pageSize) ||
      !Array.isArray(value) || value.length > size || envelope.next || envelope.search_after) {
    throw new MistApiError('Invalid emptyPage pagination metadata or page size');
  }
  progress.pageSize = size;
  const more = value.length > 0;
  // A short page may still be followed by data. Only an explicit empty array ends the list.
  if (more && !aligned) {
    const signature = pageSignature(value);
    if (progress.seen.has(signature)) throw new MistApiError('Repeated pagination results before an empty page');
    progress.seen.add(signature);
  }
  const totals: unknown[] = [];
  if (envelope.total !== undefined) totals.push(envelope.total);
  if (['x-page-total', 'x-page-limit', 'x-page-page'].some(key => response.headers[key] !== undefined)) {
    const state = pagination(response, page);
    if (Number(response.headers['x-page-limit']) !== size) throw new MistApiError('Conflicting pagination limits');
    totals.push(state.total);
  }
  for (const total of totals) {
    if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < records.length ||
        (progress.expectedTotal !== undefined && total !== progress.expectedTotal)) throw new MistApiError('Conflicting pagination total');
    progress.expectedTotal = total;
  }
  if (!more && progress.expectedTotal !== undefined && progress.expectedTotal !== records.length) {
    throw new MistApiError('Premature empty page for incomplete results');
  }
  return more;
}

function linkedPage({ plan, envelope, options, records, limit, progress }: PageInput): boolean | 'partial' {
  if (!options.returnAll && records.length >= limit && envelope?.next) {
    return 'partial';
  }
  progress.link = nextPage(plan.url, envelope?.next);
  if (progress.link && progress.seen.has(progress.link)) throw new MistApiError('Repeated pagination link');
  if (progress.link) progress.seen.add(progress.link);
  const more = Boolean(progress.link);
  if (!more && envelope?.total !== undefined && Number(envelope.total) !== records.length) {
    if (options.returnAll) throw new MistApiError('Missing next page for incomplete results');
    return 'partial';
  }
  return more;
}

function cursorPage({ contract, envelope, options, records, progress }: PageInput): boolean | 'partial' {
  const cursorKey = contract.cursorKey!;
  for (const key of contract.pageContext ?? []) {
    const field = envelope?.[key];
    if (field === undefined) continue;
    if (!Number.isFinite(field) || (progress.cursorContext.has(key) && progress.cursorContext.get(key) !== field)) {
      throw new MistApiError('Inconsistent cursor search window');
    }
    progress.cursorContext.set(key, field);
  }
  const token = envelope?.[cursorKey];
  const total = envelope?.total;
  if (total !== undefined) {
    if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < records.length ||
        (progress.expectedTotal !== undefined && total !== progress.expectedTotal)) throw new MistApiError('Invalid cursor pagination total');
    progress.expectedTotal = total;
  }
  const more = token !== undefined && token !== null && token !== '';
  if (more) {
    if (typeof token !== 'string' || !token.trim() || token.length > 8192 || hasControlCharacters(token, true)) {
      throw new MistApiError('Invalid pagination cursor');
    }
    if (progress.seen.has(token)) throw new MistApiError('Repeated pagination cursor');
    if (progress.expectedTotal === records.length) throw new MistApiError('Unexpected cursor after final result');
    progress.seen.add(token);
    progress.cursor = token;
  } else if (progress.expectedTotal !== records.length) {
    if (options.returnAll) throw new MistApiError('Missing cursor or total for incomplete results');
    return 'partial';
  }
  return more;
}

function totalPage({ contract, response, envelope, page, value, records, progress }: PageInput): boolean | 'partial' {
  const nested = contract.pagination === 'nested';
  const policy = contract.emptyResponse;
  const total = envelope?.total;
  if (typeof total !== 'number' || !Number.isSafeInteger(total) || total < records.length || Number(envelope?.page) !== page) {
    throw new MistApiError('Invalid results pagination metadata');
  }
  if (!nested) {
    if (progress.expectedTotal !== undefined && progress.expectedTotal !== total) throw new MistApiError('Inconsistent pagination metadata');
    progress.expectedTotal = total;
    if (Array.isArray(value) && value.length) {
      const signature = pageSignature(value);
      if (progress.seen.has(signature)) throw new MistApiError('Repeated pagination results');
      progress.seen.add(signature);
    }
  }
  if (nested) {
    const size = envelope?.limit;
    const sparse = policy?.kind === 'identityRows' && envelope && !Object.hasOwn(envelope, policy.omit!);
    if (!envelope || envelope.page !== page || typeof size !== 'number' || !Number.isSafeInteger(size) ||
        size < 1 || !Array.isArray(value) || value.length !== Math.min(size, total - (page - 1) * size) ||
        (progress.first && (progress.first.limit !== size || progress.first.total !== total)) ||
        contract.pageContext!.some(key => (!(sparse && key === policy?.omit) && !Number.isFinite(envelope[key])) ||
          (progress.first && progress.first[key] !== envelope[key]))) {
      throw new MistApiError('Inconsistent nested pagination metadata or page size');
    }
    if (sparse) {
      const key = policy.identity!;
      if (response.statusCode !== 200 || !value.length) throw new MistApiError('Missing identity rows');
      for (const row of value) {
        const id = row[key];
        if (Object.keys(row).length !== 1 || typeof id !== 'string' ||
            !validPayloadFormat(id, 'uuid') || progress.seen.has(id.toLowerCase())) {
          throw new MistApiError('Invalid or repeated identity row');
        }
        progress.seen.add(id.toLowerCase());
      }
    } else progress.variant = checkVariant(contract, value, progress.variant);
    progress.first ??= envelope;
  }
  return records.length < total;
}


// A limited read can be useful without evidence of exhaustion.
function advance(input: PageInput) {
  if (input.response.searchMetadata) return input.progress.continuation!==undefined;
  switch (input.contract.pagination) {
    case 'page': return headerPage(input);
    case 'aligned':
    case 'emptyPage': return emptyTerminatedPage(input);
    case 'next': return linkedPage(input);
    case 'cursor': return cursorPage(input);
    case 'nested':
    case 'total': return totalPage(input);
    default: throw new MistApiError('Invalid pagination contract');
  }
}

export async function executeApi(http: HttpRequest, credentials: ICredentialDataDecryptedObject, plan: ApiPlan, contract: ApiContract, options: ApiOptions = {}): Promise<ApiResult> {
  const { nested, aligned, searchId, cursorKey, policy } = validateContract(plan,contract);
  const progress: Progress = { cursorContext:new Map(), seen:new Set() };
  const samples = contract.series && new AlignedSamples(contract.series);
  const limit = options.limit ?? 50;
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_RECORDS) throw new MistApiError(`Limit must be an integer from 1 to ${MAX_RECORDS}`);
  const records: Record<string, unknown>[] = [];
  const pages: ApiResponse[] = [];
  let page = 1;
  let bytes = 0;
  let complete = !contract.pagination && contract.response !== 'results';
  const started = Date.now();
  for (;;) {
    cancelled(options.signal);
    if (Date.now() - started > 120_000) throw new MistApiError('Mist list exceeded the two-minute pagination budget; results were not emitted as complete');
    const query = { ...plan.query };
    if (contract.pagination) {
      if (cursorKey) {
        delete query.page;
        delete query[cursorKey];
        if (progress.cursor !== undefined) query[cursorKey] = progress.cursor;
      } else if (contract.pagination !== 'next') query.page = page;
      // Changing page size between numbered pages changes their offsets.
      const size = contract.maxPageSize ?? 100;
      if (!Number.isSafeInteger(size) || size < 1 || size > 1000) throw new MistApiError('Invalid page size contract');
      query.limit = options.returnAll ? size : Math.min(size, limit);
    }
    if (progress.continuation) Object.assign(query,progress.continuation);
    // A next link can contain just a cursor. Carry the original filters forward.
    const linkedQuery = progress.link && new URL(progress.link).searchParams;
    const request = linkedQuery && progress.link ? {
      ...plan, url: progress.link, query: Object.fromEntries(Object.entries(query).filter(([name]) => !linkedQuery.has(name))),
    } : { ...plan, query };
    const response = await send(http, credentials, request, contract, { ...options, deadline: Math.min(started + 120_000, options.deadline ?? Infinity) }, contract.pagination ? page : undefined);
    if (contract.response === 'binary') {
      const body = response.body;
      if (!(body instanceof Uint8Array || body instanceof ArrayBuffer)) throw new MistApiError('Expected binary response');
      if (body.byteLength > MAX_RESPONSE_BYTES) throw new MistApiError('Mist download exceeded 10 MB');
      const binary = Buffer.from(new Uint8Array(body));
      if (typeof credentials.token === 'string' && binary.includes(credentials.token)) throw new MistApiError('Download contains the configured credential');
      return { records: [{ statusCode: response.statusCode }], pages: [response], complete: true, binary };
    }
    bytes += new TextEncoder().encode(JSON.stringify(response.body ?? null)).length;
    if (bytes > MAX_RESPONSE_BYTES) throw new MistApiError('Mist results exceeded the 10 MB collection budget; use a smaller scope or Limit');
    const input = {progress,contract,plan,page,query,records,response,options,limit};
    if (searchId) unwrapSearch(searchId,input);
    const body = response.body;
    const empty = body === undefined || body === '' || response.statusCode === 204;
    const envelope = (aligned || nested || contract.response === 'results') && isObject(body) ? body : undefined;
    if (contract.metricWindow && response.statusCode === 200 && envelope && !Object.hasOwn(envelope,'results'))
      return alternateWindow(envelope, contract.metricWindow, response, options.fullResponse);
    // Keep dictionary keys intact in one linked item. A documented array
    // continues through the regular row handling below.
    const dictionary = contract.numericDictionary && response.statusCode === 200 && isObject(body);
    if (dictionary) {
      const validKey = (key: string) => key.length <= 256 && !!key.trim() &&
        !['__proto__','constructor','prototype'].includes(key) && !hasControlCharacters(key);
      const entries = Object.entries(body);
      if (!entries.length || entries.length > MAX_RECORDS || entries.some(([key, row]) =>
        !validKey(key) || !isObject(row) || !Object.keys(row).length ||
        Object.entries(row).some(([field, n]) => !validKey(field) || !Number.isFinite(n))))
        throw new MistApiError('Mist returned an invalid numeric dictionary');
    }
    const derived = contract.derivedArray && response.statusCode === 200 && Array.isArray(body);
    if (derived) {
      const seen = new Set<string>();
      for (const row of body) {
        if (!isObject(row) || typeof row.id !== 'string' || !validPayloadFormat(row.id, 'uuid') ||
            typeof row.org_id !== 'string' || !validPayloadFormat(row.org_id, 'uuid') || seen.has(row.id.toLowerCase()))
          throw new MistApiError('Mist returned an invalid derived collection row');
        seen.add(row.id.toLowerCase());
      }
    }
    const emptyArray = policy?.kind === 'emptyArray' && response.statusCode === 200 && Array.isArray(body) && !body.length;
    if (policy?.kind === 'zeroBytes' && response.statusCode === 200 && page === 1 &&
        (body === '' || body === undefined) && response.headers['content-length'] === '0' &&
        !Object.keys(response.headers).some(key => key.startsWith('x-page-'))) {
      if (options.returnAll) throw new MistApiError('Mist returned no body or paging headers. Use Limit because Return All cannot verify completeness.');
      if (options.fullResponse) pages.push(response);
      return { records: [], pages, complete: false };
    }
    if (contract.pagination && empty) throw new MistApiError('Missing paginated response');
    if (aligned && !envelope) throw new MistApiError('Missing time-series envelope');
    const value = envelope && samples ? samples.read(envelope) : envelope ? envelope.results : body;
    if (empty && (contract.confirm || contract.response === 'auto' || response.statusCode === 204)) {
      records.push({ statusCode: response.statusCode });
    } else {
      if ((!contract.allowValues && contract.response !== 'auto' && Array.isArray(value) && value.some(row => !isObject(row))) ||
          (['array', 'results'].includes(contract.response) && !Array.isArray(value) && !dictionary) ||
          (contract.response === 'results' && !envelope) ||
          (nested && (!envelope || !Array.isArray(value))) ||
          (!aligned && !nested && contract.response === 'object' && !isObject(value) && !emptyArray && !derived)) {
        if (plan.method !== 'GET' || contract.confirm) {
          throw requestFailure({ operationId: contract.operationId, method: plan.method, guarded: true, attempts: 1 }, credentials.token, response);
        }
        throw new MistApiError(`Mist returned an unexpected ${contract.response} response shape`);
      }
      for (const row of Array.isArray(value) ? value : [value]) records.push(isObject(row) ? row : { value: row });
    }
    // Keep raw page bodies only when the user explicitly requests full responses.
    if (options.fullResponse) pages.push(response);
    if (records.length > MAX_RECORDS) throw new MistApiError('Mist results exceeded 10,000 records; use a smaller scope or Limit');
    if (!contract.pagination) {
      if (contract.singlePage) complete = singlePageComplete(contract, query, response, records.length);
      else if (envelope) complete = !envelope.next && envelope.total === records.length;
      break;
    }
    const more = advance({...input,value,envelope});
    if (more==='partial') { records.splice(limit); complete=false; break; }
    if (!options.returnAll && records.length >= limit) { complete = !more && records.length === limit; records.splice(limit); break; }
    if (!more) { complete = true; break; }
    if (!Array.isArray(value) || !value.length) throw new MistApiError('Mist returned an empty page while reporting more results; the list is incomplete');
    if (page >= MAX_PAGES) throw new MistApiError('Mist pagination exceeded 100 pages; use a smaller scope or Limit');
    page++;
  }
  if (samples) return { records: [samples.merge(records)], pages, complete };
  return { records: progress.first ? [{ ...progress.first, results: records }] : records, pages, complete };
}
