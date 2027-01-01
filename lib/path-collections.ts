import type { INodeListSearchResult } from 'n8n-workflow';
import type { ResourceLookup } from './lookups';

export interface PathProjection {
  steps: { arrays: string[]; field?: string }[];
  owner?: string;
  nested: boolean;
  format: string;
  fixed: Record<string, unknown>;
  observed: boolean;
}

const object = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const malformed = () => new Error('Mist returned an invalid lookup collection. Check the parent or enter a verified ID directly.');

// Only traverse the compiled response paths. Never expose the source document,
// download links, ticket comments, or arbitrary identifiers from sibling rows.
export function pathChoices(definition: ResourceLookup, parents: Record<string, string>,
  records: Record<string, unknown>[], filter: string): INodeListSearchResult {
  const projection = definition.projection!;
  const choices = new Map<string, string>();
  let visited = 0;
  function verify(row: unknown) {
    if (!object(row)) throw malformed();
    for (const [key, value] of Object.entries(parents)) {
      if (row[key] !== undefined && row[key] !== value) throw new Error('Mist returned a resource outside the selected parent scope');
    }
    return row;
  }
  function project(value: unknown, keys: string[], field?: string) {
    if (++visited > 10000) throw new Error('Mist lookup exceeded the nested record budget');
    if (keys.length) {
      const children = verify(value)[keys[0]];
      if (children === undefined && projection.owner) return;
      if (!Array.isArray(children)) throw malformed();
      for (const child of children) project(child, keys.slice(1), field);
      return;
    }
    const row = field ? verify(value) : undefined;
    const id = row && field ? row[field] : value;
    if (typeof id !== 'string' || !(projection.format === 'mac' ? /^[a-f0-9]{12}$/i :
      /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i).test(id)) throw malformed();
    const label = definition.labels?.map(key => row?.[key]).find(v => typeof v === 'string' && v.trim());
    if (!choices.has(id) && choices.size < 500) choices.set(id, typeof label === 'string' ? label.slice(0, 120) : id);
  }
  for (const record of records) {
    if (projection.owner && record.id !== parents[projection.owner]) throw new Error('Mist returned a different lookup parent');
    // executeRead wraps non-object array elements under value.
    const rows = projection.nested ? record.value : [record];
    if (!Array.isArray(rows)) throw malformed();
    for (const row of rows) for (const step of projection.steps) project(row, step.arrays, step.field);
  }
  const term = filter.toLowerCase();
  return { results: [...choices].filter(([id,label]) => (label + ' ' + id).toLowerCase().includes(term))
    .map(([value,name]) => ({ value, name, description: value })).sort((a,b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value)) };
}
