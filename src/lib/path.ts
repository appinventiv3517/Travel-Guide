export type Point = [number, number];

type Cubic = [Point, Point, Point, Point];

/** Catmull-Rom spline through the points, as cubic segments. */
function toCubics(points: Point[], tension = 0.9): Cubic[] {
  return points.slice(0, -1).map((p1, i) => {
    const p0 = points[i - 1] ?? p1;
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const k = tension / 6;
    return [
      p1,
      [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k],
      [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k],
      p2,
    ];
  });
}

function at([a, b, c, d]: Cubic, t: number): Point {
  const u = 1 - t;
  const mix = (i: 0 | 1) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
  return [mix(0), mix(1)];
}

export type RoutePath = {
  d: string;
  length: number;
  /** Distance along the path at which each input point sits. */
  stops: number[];
  /** Evenly spaced positions along the path, for moving a marker. */
  sample: (count: number) => Point[];
};

/** A smooth route through every point, with enough measurements to draw and travel it. */
export function routePath(points: Point[]): RoutePath {
  const cubics = toCubics(points);
  const n = (value: number) => Math.round(value * 10) / 10;
  const d =
    `M${n(points[0][0])} ${n(points[0][1])}` +
    cubics.map(([, b, c, e]) => ` C${n(b[0])} ${n(b[1])} ${n(c[0])} ${n(c[1])} ${n(e[0])} ${n(e[1])}`).join('');

  const table: { point: Point; distance: number }[] = [{ point: points[0], distance: 0 }];
  const stops = [0];
  const steps = 40;
  for (const cubic of cubics) {
    for (let i = 1; i <= steps; i += 1) {
      const point = at(cubic, i / steps);
      const last = table[table.length - 1];
      const distance = last.distance + Math.hypot(point[0] - last.point[0], point[1] - last.point[1]);
      table.push({ point, distance });
    }
    stops.push(table[table.length - 1].distance);
  }
  const length = table[table.length - 1].distance;

  const sample = (count: number) =>
    Array.from({ length: count }, (_, i) => {
      const target = (length * i) / (count - 1);
      return (table.find((entry) => entry.distance >= target - 0.001) ?? table[table.length - 1]).point;
    });

  return { d, length, stops, sample };
}
