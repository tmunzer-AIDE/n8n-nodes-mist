import type { ApiContract } from './api';

type Get = (name: string, fallback: unknown) => unknown;

export function requestInputs(api: ApiContract, version: number, get: Get) {
  const fields = get('apiFilters', {});
  // A populated current collection owns the entire request, including selector alternatives.
  if (version !== 1 || !api.savedQuery || !api.pagination || api.confirm ||
      !fields || typeof fields !== 'object' || Array.isArray(fields) || Object.keys(fields).length) {
    return { fields, contract: api };
  }

  const saved = get('queryParameters', {});
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw new Error('Check Saved Query Parameters');
  if (!Object.keys(saved).length) return { fields, contract: api };

  // Default values are injected by n8n even when absent from the saved node.
  if (get('returnAll', false) || Number(get('resultLimit', 50)) !== 50) {
    if (api.savedQuery.controls.some(key => Object.hasOwn(saved, key))) {
      throw new Error('Remove saved page, limit or cursor parameters before enabling automatic pagination');
    }
    return { fields: saved, contract: api };
  }

  // Construct a single-read contract without cursor, alignment or termination policies.
  const { response, singlePage, allowValues } = api.savedQuery;
  const contract: ApiContract = { operationId: api.operationId, response, singlePage, allowValues, confirm: false };
  return { fields: saved, contract };
}
