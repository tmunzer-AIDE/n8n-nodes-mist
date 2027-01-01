import { NodeApiError, NodeOperationError, UserError, type INode } from 'n8n-workflow';

/** Discard parser, URL and transport exceptions that may include user input or secrets. */
export function safeValue<T>(read: () => T): T | undefined {
  try { return read(); } catch { return undefined; }
}

export function parseInput(value: string, message: string): unknown {
  const decoded = safeValue<unknown>(() => JSON.parse(value));
  if (decoded === undefined) throw new UserError(message);
  return decoded;
}

/** Only pass sanitized messages and metadata to n8n. Never attach the original exception. */
export function nativeFailure(node: INode, message: string, itemIndex?: number,
  api?: { statusCode?: number; description?: string; diagnostics?: Record<string, unknown> }) {
  if (!api) return new NodeOperationError(node, message, { itemIndex });
  const failure = new NodeApiError(node, {}, {
    message, itemIndex, description: api.description, httpCode: api.statusCode?.toString(),
  });
  if (api.diagnostics) failure.context.diagnostics = api.diagnostics;
  return failure;
}
