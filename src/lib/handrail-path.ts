import * as THREE from 'three';

export type RailPoint = [number, number, number];
export type RailEdge = [RailPoint, RailPoint];

/** Merge touching runs before rounding: no overlapping pipe ends at corners. */
export function joinRailEdges(edges: RailEdge[]): RailPoint[][] {
  const remaining = edges.map(([a, b]) => [a, b] as RailEdge);
  const same = (a: RailPoint, b: RailPoint) => Math.hypot(...a.map((v, i) => v - b[i])) < 0.01;
  const paths: RailPoint[][] = [];
  while (remaining.length) {
    const edge = remaining.pop();
    if (!edge) break;
    const path = [...edge];
    let found = true;
    while (found) {
      found = false;
      for (let i = 0; i < remaining.length; i++) {
        const [a, b] = remaining[i];
        if (same(path[path.length - 1], a)) path.push(b);
        else if (same(path[path.length - 1], b)) path.push(a);
        else if (same(path[0], b)) path.unshift(a);
        else if (same(path[0], a)) path.unshift(b);
        else continue;
        remaining.splice(i, 1);
        found = true;
        break;
      }
    }
    paths.push(path);
  }
  return paths;
}

export function roundedRailCurve(points: RailPoint[], radius = 0.09) {
  const vertices = points.map((p) => new THREE.Vector3(...p));
  const curve = new THREE.CurvePath<THREE.Vector3>();
  let current = vertices[0];
  for (let i = 1; i < vertices.length - 1; i++) {
    const corner = vertices[i];
    const previous = vertices[i - 1];
    const next = vertices[i + 1];
    const trim = Math.min(radius, corner.distanceTo(previous) * 0.4, corner.distanceTo(next) * 0.4);
    const entry = corner.clone().add(previous.clone().sub(corner).normalize().multiplyScalar(trim));
    const exit = corner.clone().add(next.clone().sub(corner).normalize().multiplyScalar(trim));
    curve.add(new THREE.LineCurve3(current, entry));
    curve.add(new THREE.QuadraticBezierCurve3(entry, corner, exit));
    current = exit;
  }
  const end = vertices[vertices.length - 1];
  if (current && end) curve.add(new THREE.LineCurve3(current, end));
  return curve;
}