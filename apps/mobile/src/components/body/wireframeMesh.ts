import type { Point } from "./wireframeData";

export type Triangle = [Point, Point, Point];

export type ZoneMesh = {
  zoneKey: string;
  triangles: Triangle[];
  vertices: Point[];
  edges: [Point, Point][];
};

function centroid(points: Point[]): Point {
  const n = points.length;
  let x = 0;
  let y = 0;
  for (const p of points) {
    x += p.x;
    y += p.y;
  }
  return { x: x / n, y: y / n };
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

function edgeKey(a: Point, b: Point): string {
  const k1 = `${a.x.toFixed(1)},${a.y.toFixed(1)}`;
  const k2 = `${b.x.toFixed(1)},${b.y.toFixed(1)}`;
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

/** Fan + edge midpoints for a denser wireframe look */
export function buildZoneMesh(zoneKey: string, polygon: Point[]): ZoneMesh {
  const c = centroid(polygon);
  const n = polygon.length;
  const dense: Point[] = [];
  for (let i = 0; i < n; i++) {
    dense.push(polygon[i]);
    dense.push(midpoint(polygon[i], polygon[(i + 1) % n]));
  }
  dense.push(c);

  const triangles: Triangle[] = [];
  for (let i = 0; i < dense.length - 1; i++) {
    triangles.push([dense[i], dense[i + 1], c]);
  }
  for (let i = 0; i < n; i++) {
    triangles.push([polygon[i], polygon[(i + 1) % n], midpoint(polygon[i], polygon[(i + 1) % n])]);
  }

  const edgeMap = new Map<string, [Point, Point]>();
  for (const [a, b, c] of triangles) {
    const pairs: [Point, Point][] = [
      [a, b],
      [b, c],
      [c, a],
    ];
    for (const [p, q] of pairs) {
      edgeMap.set(edgeKey(p, q), [p, q]);
    }
  }

  const vertices: Point[] = [];
  const seen = new Set<string>();
  for (const p of dense) {
    const k = `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    if (!seen.has(k)) {
      seen.add(k);
      vertices.push(p);
    }
  }

  return {
    zoneKey,
    triangles,
    vertices,
    edges: [...edgeMap.values()],
  };
}

export function trianglePath([a, b, c]: Triangle): string {
  return `M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} Z`;
}
