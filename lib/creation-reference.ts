export interface CreationReference {
  field: string;
  polygon?: { field: string; axes: string[] };
}

// The structural validator has already checked the array, required coordinates and UUID.
// Never resolve a map or invent its dimensions while constructing a request.
export function creationWarnings(rule: CreationReference | undefined, body: unknown): string[] {
  if (!rule) return [];
  const input = body as Record<string, unknown>;
  if (!Object.hasOwn(input, rule.field)) {
    return [`Body.${rule.field} is omitted. Mist may reject creation without this reference. Select it or supply its ID.`];
  }
  const polygon = rule.polygon;
  if (!polygon) return [];
  const [x,y] = polygon.axes;
  const points = input[polygon.field] as Record<string,number>[];
  const label = 'Body.' + polygon.field;
  if (!Array.isArray(points) || points.length < 3) throw new Error(label + ' requires at least three distinct points');
  const seen = new Set<string>();
  const first = points[0];
  let twiceArea = 0;
  for (let i=0; i<points.length; i++) {
    const p = points[i], q = points[(i+1) % points.length];
    if (!Number.isFinite(p[x]) || !Number.isFinite(p[y]) || p[x]<0 || p[y]<0) {
      throw new Error(label + '[' + i + '] requires finite nonnegative pixel coordinates');
    }
    if (seen.size<3) seen.add(p[x] + ',' + p[y]);
    twiceArea += (p[x]-first[x])*(q[y]-first[y]) - (q[x]-first[x])*(p[y]-first[y]);
  }
  if (seen.size<3) throw new Error(label + ' requires at least three distinct points');
  if (!Number.isFinite(twiceArea) || twiceArea===0) throw new Error(label + ' must enclose a nonzero area');
  return [];
}
