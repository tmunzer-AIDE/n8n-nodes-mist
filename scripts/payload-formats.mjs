import { schemaType } from './oas-schema.mjs';

export const payloadFormats = new Set(['uuid', 'ipv4', 'ipv6', 'email', 'url']);

// Use component identity rather than field names or the operation list.
export function formatCompiler({ arrayItems = {}, mistVariables = {}, ...unknown } = {}) {
  if (Object.keys(unknown).length) throw new Error('Unknown payload format policy');
  const used = new Set();
  const component = input => input?.$ref?.match(/^#\/components\/schemas\/([^/]+)$/)?.[1];
  function apply(input, schema, output) {
    const name = component(input);
    const format = schema.format;
    if (payloadFormats.has(format)) {
      if (schemaType(schema) === 'string') output.format = format;
      else if (schema.type === 'array' && name && arrayItems[name] === format &&
        output.items?.type === 'string' && !schema.items.format && !output.items.format && !output.items.readOnly) {
        output.items.format = format;
        used.add('arrayItems.' + name);
      } else throw new Error('Unsupported payload format placement for ' + format);
    }
    if (name && Object.hasOwn(mistVariables, name)) {
      for (const [field, expected] of Object.entries(mistVariables[name])) {
        const child = output.properties?.[field];
        if (!['ipv4','ipv6'].includes(expected) || child?.format !== expected ||
          !/\bvariable\b.*\{\{\w+\}\}/i.test(schema.properties?.[field]?.description ?? '')) {
          throw new Error('Incompatible Mist variable policy ' + name + '.' + field);
        }
        child.mistVariable = true;
        used.add('mistVariables.' + name);
      }
    }
  }
  function verify() {
    for (const [group, rules] of Object.entries({ arrayItems, mistVariables })) {
      for (const name of Object.keys(rules)) if (!used.has(group + '.' + name)) throw new Error('Unused payload format policy ' + name);
    }
  }
  return { apply, verify };
}
