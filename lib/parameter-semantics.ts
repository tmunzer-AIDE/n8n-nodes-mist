import type { Parameter } from './preview';
import { validPayloadFormat } from './payload-formats';

type Identity = 'mac' | 'uuid';
export type ParameterSemantic =
  | { rule:'scope'; driver:string; parent:string; branches:Record<string, Identity | 'equal'> }
  | { rule:'subject'; driver:string; types:Record<string,Identity> }
  | { rule:'namedUuid' }
  | { rule:'target'; peer:string }
  | { rule:'membership' | 'metric'; driver:string; value:string }
  | { rule:'window'; end:string; days:number; toleranceSeconds:number };

function identity(label:string, value:unknown, format:Identity) {
  if (typeof value !== 'string' || !(format === 'uuid' ? validPayloadFormat(value,'uuid') : /^[a-f0-9]{12}$/i.test(value))) {
    throw new Error(`${label} must be a ${format === 'uuid' ? 'UUID' : 'MAC address with 12 hexadecimal digits'} for the selected type`);
  }
}

// Compare instants with one clock reading. Do not parse ambiguous dates or
// turn duration syntax into an absolute timestamp on the wire.
function offset(value:unknown, now:number) {
  if (typeof value !== 'string') return;
  if (value === 'now') return 0;
  if (/^\d+$/.test(value) && Number.isSafeInteger(Number(value))) return Number(value) - now;
  const relative = /^-(\d+)([mhdw])$/.exec(value);
  if (!relative) return;
  const units:Record<string,number> = { m:60, h:3600, d:86400, w:604800 };
  const seconds = Number(relative[1]) * units[relative[2]];
  if (Number.isSafeInteger(seconds)) return -seconds;
}

export function validateSemantics(parameters:Parameter[], path:Record<string,unknown>, query:Record<string,unknown>,
    now = Math.floor(Date.now()/1000)): string[] {
  const warnings:string[] = [];
  for (const { name, semantic:r } of parameters) {
    if (!r) continue;
    const value = query[name];
    switch (r.rule) {
      case 'scope': {
        const format = r.branches[String(path[r.driver])];
        if (format === 'equal') {
          if (String(path[name]).toLowerCase() !== String(path[r.parent]).toLowerCase()) {
            throw new Error(`Path.${name} must match Path.${r.parent} for the selected scope`);
          }
        } else identity('Path.' + name, path[name], format);
        break;
      }
      case 'subject':
        if (value !== undefined && Object.hasOwn(query,r.driver)) identity('Query.' + name,value,r.types[String(query[r.driver])]);
        break;
      case 'namedUuid':
        if (value !== undefined && (typeof value !== 'string' || !value.split(',').every(t => validPayloadFormat(t,'uuid')))) {
          throw new Error(`Query.${name} must contain one UUID or comma-separated UUIDs without empty entries`);
        }
        break;
      case 'target':
        if (![value,query[r.peer]].some(v => typeof v === 'string' && v.trim())) {
          throw new Error(`Provide Query.${name} or Query.${r.peer} to identify the troubleshooting target`);
        }
        break;
      case 'membership':
        if (value !== undefined && Object.hasOwn(query,r.driver) && !String(query[r.driver]).split(',').includes(r.value)) {
          warnings.push(`Query.${name} may be ignored. Include ${r.value} in Query.${r.driver} when using this filter.`);
        }
        break;
      case 'metric':
        if (value !== undefined && !Object.hasOwn(query,r.driver)) {
          warnings.push(`Query.${name} may be ignored. Select ${r.value} in Query.${r.driver} when using this filter.`);
        }
        break;
      case 'window':
        if ([value,query[r.end]].some(bound => {
          const delta = offset(bound,now);
          return delta !== undefined && (delta < -r.days*86400 - r.toleranceSeconds || delta > r.toleranceSeconds);
        })) warnings.push(`Check Query.${name} and Query.${r.end}. Troubleshooting covers only the last ${r.days} days.`);
        break;
    }
  }
  return warnings;
}
