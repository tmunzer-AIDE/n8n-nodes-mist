import names from './sensitive-names.json';

export function redacted(message: string, token: unknown): string {
  if (typeof token !== 'string' || !token) return message;
  return message.split(token).join('[REDACTED]').split(encodeURIComponent(token)).join('[REDACTED]');
}

const pattern = new RegExp(names.suffix + '|' + names.exact);
const mask = '[REDACTED]';
function sensitiveName(name:string) {
  const key = name.replace(/([a-z0-9])([A-Z])/g,'$1_$2').replace(/[^a-zA-Z0-9]+/g,'_').toLowerCase();
  return !names.settings.includes(key) && pattern.test(key);
}

// Never decode a URL path segment or substitute a value into the action plan.
export function previewUrl(url:string, path:string, rules:string[][], token:unknown) {
  const names = new Set(rules.filter(r => r[0] === 'path').map(r => r[1]));
  const segments = url.split('/');
  path.split('/').forEach((part,i) => {
    const key = part.match(/^\{([^}]+)\}$/)?.[1];
    if (key && (names.has(key) || sensitiveName(key))) segments[i+2] = mask;
  });
  return redacted(segments.join('/'),token);
}

const children = (rules:string[][], key:string) =>
  rules.filter(r => r[0] === key || r[0] === '*').map(r => r.slice(1));

// Rebuild the display value without changing submitted objects or reference
// data. Do not retain opaque header maps or expose the length of a secret.
export function previewValue(value:unknown, rules:string[][], token:unknown, depth = 0, output = false):unknown {
  if (value == null) return value;
  if (depth > 48 || rules.some(r => !r.length)) return mask;
  if (Array.isArray(value)) return value.map((v,i) => previewValue(v,children(rules,String(i)),token,depth+1,output));
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k,v]) => [
      redacted(k,token), sensitiveName(k) && !(output && k === 'key') && v != null ? mask : previewValue(v,children(rules,k),token,depth+1,output),
    ]));
  }
  if (typeof value !== 'string') return value;
  if (/-----BEGIN [^-]*PRIVATE KEY-----/.test(value)) return mask;
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.password || url.username || [...url.searchParams.keys()].some(sensitiveName)) return mask;
    } catch { return mask; }
  }
  // Multipart metadata and JSON-valued attributes can contain serialized JSON.
  if (/^\s*(?:\[|\{)/.test(value)) {
    try {
      const parsed = JSON.parse(value);
      const safe = JSON.stringify(previewValue(parsed,rules,token,depth+1,output));
      if (safe !== JSON.stringify(parsed)) return safe;
    } catch { /* ordinary free-form text */ }
  }
  return redacted(value,token);
}
