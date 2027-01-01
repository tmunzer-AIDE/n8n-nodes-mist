// The compiler reads only resolved OAS parameters. Report categories and
// operation names do not participate in advisory discovery.
const description = p => [p.description, p.schema.description].filter(Boolean).join(' ');
const list = /\b(?:accepts multiple comma-separated values|comma separated list of)\b/i;

function vocabulary(p, text) {
  if (p.schema.type !== 'string' || p.schema.enum || p.schema.pattern || p.schema.format) return;
  // Stop at the end of the enum clause. Subsequent examples and named
  // constants in other sentences are not members of this vocabulary.
  const clauses = [...text.matchAll(/\benum:\s*((?:`[^`\n,]+`\s*,\s*)*`[^`\n,]+`)(?=\s*(?:\.|$))/gi)];
  if (clauses.length !== 1 || text.match(/\benum:/gi)?.length !== 1) return;
  const values = clauses[0][1].split(/\s*,\s*/).map(v => v.slice(1,-1));
  if (new Set(values).size !== values.length || values.some(v => !v.trim())) return;
  const comma = list.test(text);
  if (comma && /comma-separated values are not supported/i.test(text)) return;
  if (p.reference && p.reference.wire !== (comma ? 'csv' : 'scalar')) return;
  return { rule:'vocabulary', values, comma };
}

function applicability(p, peers) {
  const text = p.description ?? '';
  const matches = [...text.matchAll(/`(\w+)`==(`\w+`(?:\/`\w+`)*)/g)];
  let key, literals;
  if (matches.length) {
    if (!/\b(?:if|when)\s*$/i.test(text.slice(0, matches[0].index))) return;
    key = matches[0][1];
    // Multiple conditions must be explicit alternatives on the same driver.
    for (let i = 1; i < matches.length; i++) {
      const previous = matches[i - 1];
      if (matches[i][1] !== key || !/^\s+or\s+$/i.test(text.slice(previous.index + previous[0].length, matches[i].index))) return;
    }
    literals = matches.flatMap(m => m[2].split('/').map(v => v.slice(1,-1)));
  } else {
    // An introductory “for X and Y” clause has no named driver. Require
    // both nouns to resolve unambiguously to the same sibling enum.
    const pair = /^for (\w+) and (\w+), to filter\b/i.exec(text);
    if (!pair) return;
    const candidates = [];
    for (const q of peers.values()) {
      if (q === p || q.schema.type !== 'string' || !q.schema.enum) continue;
      const matches = pair.slice(1).map(noun => q.schema.enum.filter(value =>
        typeof value === 'string' && [value, value + 's', value + 'es'].includes(noun.toLowerCase())));
      if (matches.every(m => m.length === 1) && matches[0][0] !== matches[1][0]) {
        candidates.push({ key:q.name, literals:matches.flat() });
      }
    }
    if (candidates.length !== 1) return;
    ({ key, literals } = candidates[0]);
  }
  const peer = peers.get(key);
  if (!peer || peer === p || /\b(?:comma|csv)\b/i.test(description(peer))) return;
  const boolean = peer.schema.type === 'boolean';
  const allowed = boolean ? ['true','false'] : peer.schema.type === 'string' && peer.schema.enum;
  if (!Array.isArray(allowed) || !literals.every(v => allowed.includes(v)) ||
      allowed.every(v => literals.includes(v))) return;
  return { rule:'applicability', driver:key, values:[...new Set(literals)].map(v => boolean ? v === 'true' : v) };
}

export function queryAdvisories(op, p) {
  if (p.in !== 'query') return [];
  const peers = new Map(op.parameters.filter(q => q.in === 'query').map(q => [q.name,q]));
  const text = description(p);
  const rules = [vocabulary(p,text), applicability(p,peers)].filter(Boolean);
  const end = peers.get('end');
  if (p.name === 'start' && p.schema.type === 'string' && end?.schema.type === 'string' &&
      /lower bound.*epoch timestamp in seconds/i.test(text) &&
      /upper bound.*epoch timestamp in seconds/i.test(description(end))) {
    rules.push({ rule:'order', end:end.name });
  }
  return rules;
}
