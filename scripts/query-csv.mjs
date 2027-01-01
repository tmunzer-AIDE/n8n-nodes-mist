// Only the reviewed conflicts between scalar schemas and list documentation
// are eligible. Neither field names nor review-report rows grant support.
function discover(p) {
  const s = p.schema;
  if (p.in !== 'query' || p.required || p.reference || s.format || s.pattern || s.items) return;
  const text = [p.description, s.description].filter(Boolean).join(' ');
  if (/not supported|single value|do not accept/i.test(text)) return;
  const examples = [...(s.examples ?? []), ...(s.example === undefined ? [] : [s.example])];
  if (s.type === 'boolean' || s.type === 'integer') {
    if (s.enum || !text.includes('Accepts multiple comma-separated ' + s.type + ' values.') ||
        !examples.some(v => typeof v === 'string' && v.includes(','))) return;
    const valid = value => {
      if (s.type === 'boolean') return typeof value === 'boolean' || value === 'true' || value === 'false';
      if (typeof value !== 'number' && !(typeof value === 'string' && /^-?\d+$/.test(value))) return false;
      const n = Number(value);
      return Number.isSafeInteger(n) && n >= (s.minimum ?? -Infinity) && n <= (s.maximum ?? Infinity);
    };
    if (examples.every(v => typeof v === 'string' ? v.split(',').every(valid) : valid(v))) return s.type;
  }
  if (s.type === 'string' && Array.isArray(s.enum) && s.enum.length &&
      s.enum.every(v => typeof v === 'string' && v.trim() && !/[,*]/.test(v)) &&
      /comma-separated list or `\*` for all fields\./i.test(text)) {
    const clause = p.description?.match(/enum:\s*(.+)$/i)?.[1];
    if (clause !== s.enum.map(value => '`' + value + '`').join(', ')) return;
    if (examples.every(v => v === '*' || (typeof v === 'string' && v.split(',').every(t => s.enum.includes(t))))) return 'enumWildcard';
  }
}

export function compileQueryCsv(catalog, policies = {}) {
  if (!policies || typeof policies !== 'object' || Array.isArray(policies)) throw new Error('Invalid query CSV policies');
  const used = new Set();
  for (const [kind, reason] of Object.entries(policies)) {
    if (!['integer','boolean','enumWildcard'].includes(kind) || typeof reason !== 'string' || !reason.trim()) {
      throw new Error('Invalid query CSV policy ' + kind);
    }
  }
  for (const op of catalog.operations) {
    const names = new Set(op.parameters.filter(p => p.in === 'query').flatMap(p => [p.name, p.reference?.inputName]));
    for (const p of op.parameters) {
      delete p.csv;
      const kind = discover(p);
      if (!kind || !Object.hasOwn(policies, kind)) continue;
      const inputName = p.name + '_csv';
      if (names.has(inputName)) throw new Error('Query CSV control collision ' + op.id + '.' + inputName);
      names.add(inputName);
      used.add(kind);
      p.csv = { kind, inputName };
    }
  }
  for (const kind of Object.keys(policies)) if (!used.has(kind)) throw new Error('Unused query CSV policy ' + kind);
}

export function csvInput(p, field) {
  const { kind, inputName } = p.csv;
  const multiple = { ...field, name:inputName, displayName:field.displayName + ' — Multiple Values', default:[],
    hint:'Use this or the single value. Remove this field to omit the filter.' };
  if (kind === 'integer') {
    multiple.typeOptions = { ...field.typeOptions, multipleValues:true, multipleValueButtonText:'Add Integer' };
  } else {
    multiple.type = 'multiOptions';
    multiple.options = kind === 'boolean' ? [{ name:'True', value:true }, { name:'False', value:false }]
      : [{ name:'All Fields (*)', value:'*' }, ...field.options];
    if (kind === 'enumWildcard') multiple.hint += ' Select All Fields by itself.';
  }
  return multiple;
}
