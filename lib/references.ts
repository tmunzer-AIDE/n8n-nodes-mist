export interface ObjectReference {
  lookup: string;
  variant?: { key: string; value: string };
  branch?: { field: string; values: string[] };
  condition?: { field: string; parameter: string; equals: string | string[] };
  lookupOnly?: boolean;
  context: string;
  inputName: string;
  displayName: string;
  itemName: string;
  multiple: boolean;
  nullable: boolean;
  wire: string;
}
export function conditionMatches(condition: NonNullable<ObjectReference['condition']>, value: unknown): boolean {
  return typeof value === 'string' && (Array.isArray(condition.equals) ? condition.equals.includes(value) : condition.equals === value);
}

const object = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);

/** Resolve only the selected UI control. Raw IDs and JSON keep their existing wire contracts. */
export function resolveReferenceValue(reference: ObjectReference, input: unknown, path: string): unknown {
  const fail = (message: string): never => { throw new Error(`${path}: ${message}`); };
  const id = (entry: unknown, label: string): string | null => {
    const value = typeof entry === 'string' || entry === null ? entry
      : object(entry) && entry.__rl === true && ['list', 'id'].includes(String(entry.mode)) ? entry.value : undefined;
    if (value === null && reference.nullable && !reference.multiple) return null;
    if (typeof value !== 'string' || !value.trim()) throw new Error(`${label}: select a resource or enter its ID`);
    if (reference.wire === 'csv' && value.includes(',')) throw new Error(`${label}: add one ID per entry`);
    return value.trim();
  };
  if (reference.wire === 'dictionary') {
    if (!object(input) || Object.keys(input).some(key => key !== 'entry') || !Array.isArray(input.entry))
      return fail('expected dictionary rows');
    const entries = new Map<string, unknown>();
    for (const [index, row] of input.entry.entries()) {
      if (!object(row) || Object.keys(row).some(k => k !== 'key' && k !== 'value') ||
          !Object.hasOwn(row, 'value') || row.value === undefined) return fail('enter a key and value for every row');
      const key = id(row.key, path + '[' + index + ']');
      if (!key || ['__proto__', 'constructor', 'prototype'].includes(key)) return fail('invalid dictionary key');
      if (entries.has(key)) return fail('duplicate dictionary key');
      entries.set(key, row.value);
    }
    return Object.fromEntries(entries);
  }
  if (reference.lookupOnly && object(input) && Object.hasOwn(input, 'selection')) {
    const group = input.selection;
    const key = reference.multiple ? 'ids' : 'id';
    if (!object(group) || Object.keys(input).length !== 1 || Object.keys(group).some(k => k !== key && k !== 'lookupParent')) return fail('use the defined selection');
    input = reference.multiple && !Object.hasOwn(group, key) ? [] : group[key];
  }
  if (!reference.multiple) {
    const value = id(input, path);
    if (reference.wire === 'integer') {
      if (value === null || !/^-?\d+$/.test(value) || !Number.isSafeInteger(Number(value))) return fail('enter an integer');
      return Number(value);
    }
    return reference.wire === 'array' ? [value] : value;
  }
  if (input === null && reference.nullable) return null;
  let values = input;
  if (object(values)) {
    if (Object.keys(values).some(key => key !== 'selection') || (values.selection !== undefined && (!object(values.selection) || Object.keys(values.selection).some(key => key !== 'ids')))) fail('use the defined resource list');
    values = object(values.selection) && Object.hasOwn(values.selection, 'ids') ? values.selection.ids : [];
  }
  if (!Array.isArray(values)) return fail('add one resource ID per entry');
  const result = values.map((value, index) => id(value, `${path}[${index}]`));
  if (reference.wire === 'csv') {
    if (!result.length) fail('select at least one resource or remove the filter');
    return result.join(',');
  }
  return result;
}
