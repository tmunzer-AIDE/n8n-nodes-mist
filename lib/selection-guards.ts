import { createHash } from 'node:crypto';
import type { ICredentialDataDecryptedObject, ILoadOptionsFunctions, INodeListSearchResult } from 'n8n-workflow';
import type { Operation } from './preview';
import { requestInputs } from './saved-query';

type Fields = Record<string, unknown>;
type Get = (name: string) => unknown;
export interface SelectionGuard {
  path: string[];
  method: string;
  parents: string[];
}

function field(value: unknown, key: string): unknown {
  return value && typeof value === 'object' && Object.hasOwn(value, key) ? (value as Fields)[key] : undefined;
}

// A locator's native cached label survives workflow serialization. Keep its
// value a plain ID for n8n expressions, manual mode and all wire encodings.
function marker(guard: SelectionGuard, credentials: Fields, get: Get) {
  const values = guard.parents.map(input => {
    const [root, key] = input.split('.');
    const container = get(root);
    const raw = key ? field(container, key) : container;
    const value = typeof raw === 'object' ? field(raw, 'value') : raw;
    if (input === 'queryParameters.wired') return [input, String(value ?? false)];
    const id = typeof value === 'string' ? value.trim() : '';
    return [input, id || (root === 'lookupOrgId' || root === 'path_org_id' ? String(credentials.orgId ?? '').trim() : '')];
  });
  const digest = createHash('sha256').update(JSON.stringify([credentials.cloud, guard.method, values])).digest('hex');
  return ' [Mist#' + digest.slice(0, 12) + ']';
}

export function savedMarker(value: unknown) {
  const label = field(value, 'cachedResultName');
  return field(value, 'mode') === 'list' && typeof label === 'string' && label.match(/ \[Mist#[a-f0-9]{12}\]$/)?.[0];
}

function check(value: unknown, guard: SelectionGuard, credentials: Fields, get: Get, path: string) {
  const saved = savedMarker(value);
  if (saved && saved !== marker(guard, credentials, get)) {
    throw new Error('Parent changed for ' + path + '. Reselect from the current list or enter a verified value By ID.');
  }
}

export async function scopedList(context: ILoadOptionsFunctions, op: Operation, method: string,
  load: (credentials: ICredentialDataDecryptedObject) => Promise<INodeListSearchResult>) {
  const credentials = await context.getCredentials('mistTokenApi');
  const guard = op.selectionGuards?.find(g => g.method === method);
  if (!guard) return load(credentials);
  const get = (key: string) => {
    if (key.startsWith('&')) return context.getCurrentNodeParameter(key);
    if (key === 'queryParameters' && op.api?.pagination && context.getNodeParameter('executionMode', 'preview') === 'request') {
      return requestInputs(op.api, context.getNode?.().typeVersion, (name, fallback) => context.getNodeParameter(name, fallback)).fields;
    }
    return context.getNodeParameter(key, '');
  };
  // Check only ancestors consumed by this search. A stale sibling must
  // never stop the user from reloading the correct list.
  for (const input of guard.parents) {
    const path = input.startsWith('&') ? [...guard.path.slice(0, -1), input.slice(1)] : input.split('.');
    const parent = op.selectionGuards?.find(g => g.path.join('.') === path.join('.'));
    if (!parent) continue;
    const [root, key] = input.split('.');
    const container = get(root);
    check(key ? field(container, key) : container, parent, credentials, get, path.join('.'));
  }
  const suffix = marker(guard, credentials, get);
  const list = await load(credentials);
  return { ...list, results: list.results.map(row => ({ ...row, name: row.name + suffix })) };
}

export function checkSelections(op: Operation, parameters: Fields, credentials: Fields) {
  for (const guard of op.selectionGuards ?? []) {
    function visit(value: unknown, depth: number, row: unknown, path: string) {
      if (Array.isArray(value)) {
        value.forEach((entry, i) => visit(entry, depth, row, path + '[' + i + ']'));
      } else if (depth < guard.path.length) {
        const key = guard.path[depth];
        const child = field(value, key);
        if (child !== undefined) visit(child, depth + 1, value, path ? path + '.' + key : key);
      } else if (guard.path.at(-1) !== 'lookupParent') {
        // Lookup-only parents are checked when loading a list. A manual child
        // does not consume them. Listed children already bind the whole chain.
        check(value, guard, credentials, key => key.startsWith('&') ? field(row, key.slice(1)) : parameters[key], path);
      }
    }
    visit(parameters, 0, undefined, '');
  }
}
