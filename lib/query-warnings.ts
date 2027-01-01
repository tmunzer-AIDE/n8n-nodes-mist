import type { Parameter } from './preview';

export type QueryWarning =
  | { rule: 'order'; end: string }
  | { rule: 'vocabulary'; values: string[]; comma: boolean }
  | { rule: 'applicability'; driver: string; values: (string | boolean)[] };

function epoch(value: unknown): number | undefined {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return;
  const seconds = Number(value);
  return Number.isSafeInteger(seconds) ? seconds : undefined;
}

// Only the final query is authoritative. UI defaults, inactive filters and
// lookup-only controls are not evidence that a parameter was supplied.
export function queryWarnings(parameters: Parameter[], query: Record<string, unknown>): string[] {
  const messages: string[] = [];
  for (const { name, queryWarnings: rules } of parameters) {
    if (!rules || !Object.hasOwn(query, name)) continue;
    const value = query[name];
    for (const rule of rules) {
      switch (rule.rule) {
        case 'order': {
          const start = epoch(value);
          const end = epoch(query[rule.end]);
          if (start !== undefined && end !== undefined && end < start) {
            messages.push(`Query.${rule.end} precedes Query.${name}. Check the epoch seconds or swap the bounds.`);
          }
          break;
        }
        case 'applicability': {
          if (!Object.hasOwn(query, rule.driver)) break;
          if (!rule.values.some(v => v === query[rule.driver])) {
            messages.push(`Query.${name} may be ignored. It applies when Query.${rule.driver} is ${rule.values.join(' or ')}.`);
          }
          break;
        }
        case 'vocabulary': {
          if (typeof value !== 'string') break;
          const tokens = rule.comma ? value.split(',') : [value];
          if (tokens.some(token => !rule.values.includes(token))) {
            messages.push(`Query.${name} contains an undocumented option. Check the spelling and case against the field description.`);
          }
          break;
        }
      }
    }
  }
  return messages;
}
