import { queryAdvisories } from './query-advisories.mjs';

// Compile only the documented wire shape. Examples can contradict a rule but
// cannot establish a prohibition or enable list processing by themselves.
export function queryEvidence(p) {
  const s = p.schema;
  const text = [p.description, s.description].filter(Boolean).join(' ');
  const examples = [...(s.examples ?? []), ...(s.example === undefined ? [] : [s.example])];
  const checks = [];
  if (p.in !== 'query') return { checks, examples };
  if (s.type === 'array' && s.uniqueItems === true && s.items?.type === 'string') checks.push('unique');
  if (s.type !== 'string' || s.enum) return { checks, examples };

  const prohibited = /comma-separated values are not supported/i.test(text);
  const single = /use a single value; comma-separated values are not supported/i.test(text);
  const list = /accepts multiple comma-separated values/i.test(text);
  const integers = /accepts multiple comma-separated integer values/i.test(text);
  const multiple = examples.some(v => typeof v === 'string' && v.includes(','));
  const wire = p.reference?.wire;
  const explicitList = list && !prohibited;
  const conflicting = examples.some(v => typeof v !== 'string' ||
    (explicitList ? v.split(',') : [v]).some(part => /^\*[^*]+$/.test(part)));

  if (single && !list && !integers && !multiple && !p.checks?.includes('uuid') && (!wire || wire === 'scalar')) {
    checks.push('single');
  }
  if (/suffix-only wildcards (?:\([^)]*\) )?are not supported/i.test(text) &&
      text.includes('prefix*') && text.includes('*substring*') && !conflicting &&
      !(list && prohibited) && (!wire || wire === (explicitList ? 'csv' : 'scalar'))) {
    checks.push(explicitList ? 'suffixCsv' : 'suffix');
  }
  if (integers && !prohibited && multiple && (!wire || wire === 'csv') &&
      examples.every(v => (typeof v === 'string' || Number.isInteger(v)) && /^-?\d+(,-?\d+)*$/.test(String(v)))) {
    checks.push('integerText');
  }
  return { checks, examples, explicitList, conflicting };
}

// Each exclusion targets one discovered check so a second rule on the same
// field remains independent. Never add a check from an override or report.
export function compileQueryChecks(catalog, exclusions = []) {
  if (!Array.isArray(exclusions)) throw new Error('Expected queryCheckExclusions to be an array');
  const pending = new Map();
  for (const { operation, parameter, check, reason } of exclusions) {
    const key = [operation, parameter, check].join('.');
    if (pending.has(key) || typeof reason !== 'string' || !reason.trim()) throw new Error('Invalid query exclusion ' + key);
    pending.set(key, reason);
  }
  const excluded = new Map(pending);
  for (const op of catalog.operations) for (const p of op.parameters) {
    delete p.queryChecks;
    delete p.queryWarnings;
    if (p.in !== 'query') continue;
    for (const advisory of queryAdvisories(op, p)) {
      if (!pending.delete([op.id, p.name, advisory.rule].join('.'))) (p.queryWarnings ??= []).push(advisory);
    }
    for (const check of queryEvidence(p).checks) {
      if (!pending.delete([op.id, p.name, check].join('.'))) (p.queryChecks ??= []).push(check);
    }
  }
  if (pending.size) throw new Error('Unused or incompatible query exclusion ' + pending.keys().next().value);
  return excluded;
}
