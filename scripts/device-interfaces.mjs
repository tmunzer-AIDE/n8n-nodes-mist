import { resolveSchema } from './oas-schema.mjs';

// The source policy approves statistics and command semantics. The OAS must
// independently prove each route, selector shape and readable projection.
export function interfaceResolver(spec, catalog, policy) {
  if (!policy) return;
  const resolve = value => resolveSchema(spec, value);
  const prop = (schema, key) => resolve(schema.properties?.[key]);
  const string = v => v.type === 'string' && !v.writeOnly;
  const uuid = v => string(v) && v.format === 'uuid';
  const parameter = (o, name, location = 'query') => o.parameters.find(p => p.in === location && p.name === name);
  const pathId = (o, key) => {
    const p = parameter(o, key, 'path');
    return p?.required && uuid(p.schema);
  };
  const site = '/api/v1/sites/{site_id}/';
  const device = site + 'devices/{device_id}';
  function source(key, suffix, response, pagination) {
    const o = catalog.operations.find(op => op.id === policy[key]);
    if (!o || o.method !== 'GET' || o.path !== site + 'stats/' + suffix || o.api?.confirm !== false ||
        o.api.response !== response || o.api.pagination !== pagination || !pathId(o, 'site_id') ||
        o.parameters.some(p => p.required && p.in !== 'path')) throw new Error('Invalid interface source: ' + key);
    const media = resolve(spec.paths[o.path].get.responses['200']);
    const schema = resolve(media.content?.['application/json']?.schema);
    const list = response === 'results' ? prop(schema, 'results') : schema;
    if (schema.writeOnly || (pagination && (list.type !== 'array' || list.writeOnly ||
        parameter(o, 'limit')?.schema.type !== 'integer')) ||
        (pagination === 'page' && parameter(o, 'page')?.schema.default !== 1) ||
        (pagination === 'next' && (!string(prop(schema, 'next')) || parameter(o, 'search_after')?.schema.type !== 'string')))
      throw new Error('Invalid interface response: ' + key);
    const item = pagination ? resolve(list.items) : schema;
    if (item.writeOnly) throw new Error('Unreadable interface source: ' + key);
    return { o, item, path: o.path, ref: (pagination ? list.items : media.content['application/json'].schema)?.$ref };
  }
  const detail = source('detail', 'devices/{device_id}', 'object');
  const devices = source('devices', 'devices', 'array', 'page');
  const edges = source('edges', 'mxedges', 'array', 'page');
  const peers = source('peers', 'ospf_peers/search', 'results', 'next');
  const identity = v => uuid(prop(v, 'site_id')) && uuid(prop(v, 'id')) && [prop(v, 'mac').type].flat().includes('string') && !prop(v, 'mac').writeOnly;
  const dictionary = v => [v.type].flat().includes('object') && !v.writeOnly &&
    resolve(v.additionalProperties).type === 'object' && !resolve(v.additionalProperties).writeOnly;
  const keyedPorts = v => dictionary(v) && /port name/i.test(v.description);
  const variants = detail.item.discriminator;
  if (!pathId(detail.o, 'device_id') || parameter(detail.o, 'fields')?.schema.type !== 'string' ||
      !detail.ref || devices.ref !== detail.ref || variants?.propertyName !== 'type' ||
      !/\ball\b/.test(parameter(devices.o, 'type')?.schema.description ?? '') ||
      !identity(edges.item) || !keyedPorts(resolve({ $ref: edges.item.properties.port_stat.$ref })) ||
      !uuid(prop(peers.item, 'site_id')) || !['mac', 'vrf_name', 'neighbor', 'port_id'].every(k => string(prop(peers.item, k))) ||
      !['mac', 'vrf_name'].every(k => parameter(peers.o, k)?.schema.type === 'string'))
    throw new Error('Unverified device or peer identity and interface schema');
  for (const type of ['ap', 'switch', 'gateway']) {
    const row = resolve(detail.item.oneOf?.find(v => v.$ref === variants.mapping[type]));
    const tag = prop(row, 'type');
    const ports = prop(row, 'ports');
    const interfaces = prop(row, 'if_stat');
    if (!identity(row) || row.writeOnly || !string(tag) || tag.enum?.length !== 1 || tag.enum[0] !== type ||
        (type === 'ap' ? !keyedPorts(prop(row, 'port_stat')) :
          ports.type !== 'array' || ports.writeOnly || resolve(ports.items).writeOnly ||
          !string(prop(resolve(ports.items), 'port_id')) || !dictionary(interfaces) ||
          !string(prop(resolve(interfaces.additionalProperties), 'port_id'))))
      throw new Error('Unverified interface projection for ' + type);
  }
  return (op, location, path, field, wire) => {
    if (op.scope !== 'sites' || !pathId(op, 'site_id') || field.required || !['scalar', 'array'].includes(wire)) return;
    let mode, type, controls;
    if (location === 'query' && op.method === 'GET' && path === 'port_id' && wire === 'scalar' &&
        op.path.startsWith(site + 'insights/') && /port id/i.test(field.description)) {
      type = op.path.slice((site + 'insights/').length).split('/')[0];
      if (!['device', 'gateway', 'switch', 'mxedge'].includes(type)) return;
      mode = 'insight';
    } else if (location === 'body' && op.method === 'POST' && op.path.startsWith(device + '/') &&
        path === 'port_id' && wire === 'scalar') {
      const command = op.path.slice(device.length + 1);
      mode = ['logical', 'ospf'].find(kind => policy.diagnostics[kind].includes(command));
      if (!mode) return;
      const request = resolve(spec.paths[op.path].post.requestBody);
      const schema = resolve(request.content?.['application/json']?.schema);
      const port = prop(schema, path);
      if (!string(port) || port.readOnly || !/port|interface/i.test(port.description)) return;
      if (mode === 'ospf') type = 'gateway';
      controls = [op.bodyEditor.collection];
    } else if (location === 'body' && op.method === 'PUT' && op.path === device &&
        path === 'device_gateway.port_mirroring.port_mirror.' + field.name &&
        ((field.name === 'ingress_port_ids' && wire === 'array') || (field.name === 'output_port_id' && wire === 'scalar'))) {
      mode = 'mirror';
      type = 'gateway';
    } else return;
    const mac = parameter(op, 'device_mac', 'path');
    if (mac ? !mac.required || mac.schema.pattern !== '^[0-9a-fA-F]{12}$' : !pathId(op, 'device_id')) return;
    const edge = type === 'mxedge';
    const read = edge ? edges : mode === 'ospf' ? peers : detail;
    const hint = mode === 'ospf' ? 'Observed OSPF peer interfaces on the selected gateway.'
      : mode === 'logical' ? 'Reported interface IDs on this device. Logical units are preserved.'
      : 'Reported ports on the selected ' + type + '.';
    return { context: 'pathSite', resolved: { lookupId: 'interface_' + op.id + '_' + field.name,
      kind: 'observed', actionOnly: true, statistics: true, parameter: field.name, parents: ['site_id'],
      operationId: read.o.id, path: read.path, hint, interfaces: { mode, type, controls,
        input: mac ? 'path_device_mac' : 'path_device_id', detail: detail.path,
        ...(mac && { list: edge ? edges.path : devices.path }) } } };
  };
}
