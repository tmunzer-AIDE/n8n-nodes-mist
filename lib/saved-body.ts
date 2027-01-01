import type { BodyEditor } from './body';

type Row = Record<string,unknown>;
function object(v:unknown): v is Row { return !!v && typeof v === 'object' && !Array.isArray(v); }

export function activeEditor(editor: BodyEditor, inputs: Row): BodyEditor {
  const split = editor.split;
  return split && inputs['path_' + split.path] === split.equals ? split.editor : editor;
}

// 2610 used a flat, ordered rule list. 2611 evaluates an ordered list per topic.
export function topicBody(input:unknown, actions:Record<string,string>, form = false):unknown {
  if (!object(input)) return input;
  const { rules, default_action: fallback, ...rest } = input;
  const saved = form && object(rules) && Array.isArray(rules.entry);
  const rows = saved ? rules.entry : rules;
  if (!Array.isArray(rows) && fallback === undefined) return input;
  if (fallback !== undefined && fallback !== 'permit' && fallback !== 'block')
    throw Error('Body.default_action must be permit or block');
  if (rows !== undefined && !Array.isArray(rows)) {
    if (fallback === 'block') throw Error('Body.rules uses per-topic rules. Replace default_action with explicit final drop rules.');
    return { ...rest, rules };
  }
  const groups = new Map<string,Row[]>();
  function group(topic:unknown) {
    if (typeof topic !== 'string' || !topic.trim() || ['__proto__','constructor','prototype'].includes(topic))
      throw Error('Body.rules needs a valid topic for every saved rule');
    if (!groups.has(topic)) groups.set(topic,[]);
    return groups.get(topic)!;
  }
  for (const row of rows ?? []) {
    if (!object(row)) throw Error('Invalid saved webhook rule');
    const data = saved ? row._optional ?? {} : row;
    if (!object(data) || Object.keys(data).some(k=>!['topic','action','matching'].includes(k)) ||
        (saved && Object.keys(row).some(k=>!['topic','_optional'].includes(k)))) throw Error('Check saved webhook rule fields');
    const action = data.action === undefined ? 'permit' : data.action;
    if (action !== 'permit' && action !== 'block') throw Error('Check saved webhook rule action');
    let matching = data.matching;
    if (saved && typeof matching === 'string') {
      try { matching = JSON.parse(matching); } catch { throw Error('Body.rules matching needs valid JSON'); }
    }
    group(row.topic).push({ action:actions[action], ...(matching !== undefined && { matching }) });
  }
  if (fallback === 'block') {
    if (!Array.isArray(rest.topics) || !rest.topics.length) throw Error('Include all webhook topics to migrate a saved block default safely');
    for (const topic of new Set(rest.topics)) group(topic).push({ action:actions.block });
  }
  return rows === undefined && !groups.size ? rest : { ...rest,rules:Object.fromEntries(groups) };
}
