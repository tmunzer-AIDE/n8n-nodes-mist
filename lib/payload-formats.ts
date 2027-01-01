import { hasControlCharacters } from './control-characters';
function ipv4(value: string) {
  const parts = value.split('.');
  return parts.length === 4 && parts.every(p => /^(0|[1-9][0-9]{0,2})$/.test(p) && Number(p) <= 255);
}

function ipv6(value: string) {
  if (!value.includes(':') || !/^[a-fA-F0-9:.]{2,45}$/.test(value)) return false;
  if (value.includes('.') && !ipv4(value.slice(value.lastIndexOf(':') + 1))) return false;
  try { return new URL('http://[' + value + ']/').hostname.startsWith('['); }
  catch { return false; }
}

export type PayloadFormat = 'uuid' | 'ipv4' | 'ipv6' | 'email' | 'url';

// Syntax only. These checks never normalize the outgoing value or contact the host.
export function validPayloadFormat(value: string, format: PayloadFormat, mistVariable = false): boolean {
  if (mistVariable && (format === 'ipv4' || format === 'ipv6') && /^\{\{[a-zA-Z_][a-zA-Z0-9_.-]*\}\}$/.test(value)) return true;
  switch (format) {
    case 'uuid': return /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
    case 'ipv4': return ipv4(value);
    case 'ipv6': return ipv6(value);
    case 'email': {
      if (value.length > 254) return false;
      const [local, domain, extra] = value.split('@');
      if (!local || !domain || extra !== undefined || local.length > 64 || !domain.includes('.')) return false;
      return local.split('.').every(part => /^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+$/.test(part))
        && domain.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
    }
    case 'url': {
      if (!/^https?:\/\/[^/?#]/i.test(value) || hasControlCharacters(value, true) || /[\s\\]/.test(value)) return false;
      try { return !!new URL(value).hostname; } catch { return false; }
    }
  }
}
