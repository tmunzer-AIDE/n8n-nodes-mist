type Fields = Record<string, unknown>;

// Keep dates independent of the timezone of the n8n worker. The date picker supplies the offset.
function epoch(input: unknown, label: string): number {
  const match = typeof input === 'string' &&
    /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(?:Z|[+-]\d\d:\d\d)$/.exec(input);
  const ms = match ? Date.parse(match[0]) : NaN;
  if (!match || !Number.isFinite(ms) ||
      new Date(match[1] + 'T00:00:00Z').toISOString().slice(0, 10) !== match[1]) {
    throw new Error('Choose a valid ' + label + ' date and time with a UTC offset or Z');
  }
  return Math.floor(ms / 1000);
}

// Used for the per-item request and for compatible, opt-in observed-value searches.
export function timeFilters(fields: Fields, get: (name: string) => unknown): Fields {
  const range = get('timeRange');
  if (range === undefined || range === '' || range === 'manual') return fields;
  const filtered = { ...fields };
  for (const key of ['start', 'end', 'duration']) delete filtered[key];
  switch (range) {
    case '15m': case '1h': case '1d': case '7d':
      return { ...filtered, duration: range };
    case 'custom': {
      const amount = get('timeAmount');
      const unit = get('timeUnit');
      if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount <= 0) {
        throw new Error('Duration must be a positive whole number');
      }
      if (typeof unit !== 'string' || !['m','h','d','w'].includes(unit)) throw new Error('Choose a valid duration unit');
      return { ...filtered, duration: String(amount) + unit };
    }
    case 'dates': {
      const start = epoch(get('timeStart'), 'start');
      const end = epoch(get('timeEnd'), 'end');
      if (start >= end) throw new Error('End must be after Start at one-second precision');
      return { ...filtered, start: String(start), end: String(end) };
    }
    default: throw new Error('Choose a valid Time Range');
  }
}
