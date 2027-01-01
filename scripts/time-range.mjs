// Require the complete optional wire contract, including the units of both bounds.
export function supportsTimeRange(parameters) {
  const fields = ['start','end','duration'].map(name =>
    parameters.filter(p => p.in === 'query' && p.name === name));
  if (fields.some(matches => matches.length !== 1)) return false;
  const [start, end, duration] = fields.map(([field]) => field);
  if (![start, end, duration].every(p => !p.required && p.schema?.type === 'string' &&
    !p.schema.enum && !p.schema.pattern && !p.schema.format && !p.schema.readOnly)) return false;
  const evidence = [start.description, end.description, duration.description].join(' ');
  const units = new Set(Array.from(evidence.matchAll(/\b\d+([mhdw])\b/g), match => match[1]));
  return /lower bound.*epoch timestamp in seconds/i.test(start.description) &&
    /upper bound.*epoch timestamp in seconds/i.test(end.description) &&
    /time range duration.*relative units/i.test(duration.description) &&
    units.size === 4;
}

const choices = [
  { name: 'Manual Parameters', value: 'manual' },
  { name: 'Last 15 Minutes', value: '15m' },
  { name: 'Last Hour', value: '1h' },
  { name: 'Last 24 Hours', value: '1d' },
  { name: 'Last 7 Days', value: '7d' },
  { name: 'Custom Duration', value: 'custom' },
  { name: 'Custom Date Range', value: 'dates' },
];

export const timeInputs = ['timeRange', 'timeAmount', 'timeUnit', 'timeStart', 'timeEnd'];
export const friendlyModes = choices.slice(1).map(choice => choice.value);

export function addTimeRange(addInput, op) {
  addInput(op, { displayName: 'Time Range', name: 'timeRange', type: 'options', default: 'manual',
    options: choices, noDataExpression: true,
    description: 'Manual Parameters keeps the optional start, end and duration filters. Choosing a range replaces only those three filters.' });
  addInput(op, { displayName: 'Duration', name: 'timeAmount', type: 'number', default: 1, required: true,
    typeOptions: { minValue: 1, numberPrecision: 0 } }, { timeRange: ['custom'] });
  addInput(op, { displayName: 'Duration Unit', name: 'timeUnit', type: 'options', default: 'h',
    options: ['Minutes','Hours','Days','Weeks'].map(name => ({ name, value: name[0].toLowerCase() })) }, { timeRange: ['custom'] });
  for (const bound of ['Start','End']) {
    addInput(op, { displayName: bound, name: 'time' + bound, type: 'dateTime', required: true, default: '',
      description: 'Sent as Unix seconds. For expressions, use an ISO date and time with a UTC offset or Z.' }, { timeRange: ['dates'] });
  }
}
