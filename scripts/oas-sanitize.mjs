import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

const digest = data => createHash('sha256').update(data).digest('hex');
const credential = /(?:^|_)(?:client_secret|auth_token|twilio_sid|two_factor_secret|api_key|registration_code|access_token|refresh_token|verify_token|jwt_secret|root_password)$/i;

// Only published examples are eligible. Never change constraints, paths,
// discriminators or defaults, even if an example string is reused elsewhere.
export function sanitizeExamples(raw) {
  const text = raw.toString('utf8');
  const spec = JSON.parse(text);
  const replacements = new Map();
  function visit(value, field = '', example = false) {
    if (typeof value === 'string' && example) {
      const safe = credential.test(field) && value.length>=16 ? 'REDACTED_EXAMPLE' :
        value.replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g,'REDACTED_EXAMPLE');
      if (safe !== value) replacements.set(JSON.stringify(value),JSON.stringify(safe));
      return safe;
    }
    if (Array.isArray(value)) return value.map(item=>visit(item,field,example));
    if (value && typeof value === 'object') {
      for (const [key,item] of Object.entries(value)) {
        const samples = key==='example' || key==='examples';
        value[key]=visit(item,samples?field:key,example||samples);
      }
    }
    return value;
  }
  visit(spec);
  if (!replacements.size) return raw;
  const sanitized = text.replace(/"(?:[^"\\]|\\.)*"/g, token=>replacements.get(token)??token);
  if (!isDeepStrictEqual(JSON.parse(sanitized),spec))
    throw Error('Review ambiguous OpenAPI credential example replacement');
  return Buffer.from(sanitized);
}

export function prepareSource(upstream, expected = digest(upstream)) {
  if (digest(upstream)!==expected) throw Error('Invalid Mist upstream checksum');
  const raw = sanitizeExamples(upstream);
  return {raw,upstreamSha256:expected,sha256:digest(raw)};
}
