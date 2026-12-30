/**
 * The four shapes of the home page animation, as clouds of points: a briefcase, a person on camera, a CV, a tick.
 * Units: about 3.2 high, centred on 0. Each point is x, y, z and a tone.
 */
export const GREEN = 0;
export const LIGHT = 1;
export const GOLD = 2;

type Point = [x: number, y: number, z: number, tone: number];
/** A part of a shape: its share of the points, and a function giving one random point on it. */
type Part = [share: number, point: () => Point];

const R = Math.random;
const TAU = Math.PI * 2;
const spread = (v: number) => (R() - 0.5) * 2 * v;

/** Random point on the outline of a rounded rectangle. */
function outline(w: number, h: number, r: number): [number, number] {
  const a = w - 2 * r;
  const b = h - 2 * r;
  const arc = (Math.PI / 2) * r;
  let t = R() * (2 * a + 2 * b + 4 * arc);
  const sides: [number, (s: number) => [number, number]][] = [
    [a, (s) => [-a / 2 + s, h / 2]],
    [arc, (s) => [a / 2 + Math.sin(s / r) * r, b / 2 + Math.cos(s / r) * r]],
    [b, (s) => [w / 2, b / 2 - s]],
    [arc, (s) => [a / 2 + Math.cos(s / r) * r, -b / 2 - Math.sin(s / r) * r]],
    [a, (s) => [a / 2 - s, -h / 2]],
    [arc, (s) => [-a / 2 - Math.sin(s / r) * r, -b / 2 - Math.cos(s / r) * r]],
    [b, (s) => [-w / 2, -b / 2 + s]],
    [arc, (s) => [-a / 2 - Math.cos(s / r) * r, b / 2 + Math.sin(s / r) * r]],
  ];
  for (const [len, at] of sides) {
    if (t <= len) return at(t);
    t -= len;
  }
  return [0, h / 2];
}

const bar = (x: number, y: number, w: number, h: number, z: number, tone: number) => (): Point => [x + R() * w, y + spread(h / 2), z + spread(0.01), tone];

/** Random point on an ellipsoid, optionally only where `keep` says so. */
function ellipsoid(cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, tone: number, keep?: (x: number, y: number, z: number) => boolean) {
  return (): Point => {
    for (;;) {
      const u = spread(1);
      const a = R() * TAU;
      const k = Math.sqrt(1 - u * u);
      const [x, y, z] = [k * Math.cos(a), u, k * Math.sin(a)];
      if (!keep || keep(x, y, z)) return [cx + x * rx, cy + y * ry, cz + z * rz, tone];
    }
  };
}

const segment = (x1: number, y1: number, x2: number, y2: number, thick: number, tone: number, z = 0) => (): Point => {
  const t = R();
  return [x1 + (x2 - x1) * t + spread(thick), y1 + (y2 - y1) * t + spread(thick), z + spread(thick), tone];
};

function cv(): Part[] {
  const W = 2.3;
  const H = 3.1;
  const Z = 0.12;
  const left = -W / 2 + 0.26;
  const page = (dx: number, dy: number, z: number, tone: number) => (): Point => {
    const [x, y] = outline(W, H, 0.14);
    return [x + dx + spread(0.012), y + dy + spread(0.012), z + spread(0.015), tone];
  };
  const parts: Part[] = [
    [15, page(0, 0, Z, LIGHT)],
    [6, page(0.2, 0.12, -0.28, GREEN)],
    [9, () => [spread(W / 2), spread(H / 2), Z + spread(0.02), GREEN]],
    // photo
    [5, () => { const a = R() * TAU; return [left + 0.27 + Math.cos(a) * 0.27, 1.13 + Math.sin(a) * 0.27, Z + 0.04, GOLD]; }],
    [3, () => { const a = R() * TAU; const r = Math.sqrt(R()) * 0.1; return [left + 0.27 + Math.cos(a) * r, 1.2 + Math.sin(a) * r, Z + 0.04, GOLD]; }],
    [3, () => { const a = R() * Math.PI; const r = Math.sqrt(R()) * 0.17; return [left + 0.27 + Math.cos(a) * r, 0.92 + Math.sin(a) * r * 0.75, Z + 0.04, GOLD]; }],
    // name and job
    [5, bar(left + 0.72, 1.23, 0.95, 0.09, Z + 0.03, LIGHT)],
    [3, bar(left + 0.72, 1.03, 0.62, 0.06, Z + 0.03, GREEN)],
  ];
  [0.55, -0.3].forEach((y, s) => {
    parts.push([3.5, bar(left, y, [0.7, 0.9][s], 0.08, Z + 0.03, GOLD)]);
    [1.78, 1.6, 1.3].forEach((w, i) => parts.push([4.2, bar(left, y - 0.2 - i * 0.16, w, 0.045, Z + 0.02, LIGHT)]));
  });
  [0, 0.6, 1.2].forEach((x) =>
    parts.push([2.6, () => { const [a, b] = outline(0.5, 0.22, 0.1); return [left + 0.25 + x + a, -1.22 + b, Z + 0.03, GREEN]; }]),
  );
  return parts;
}

function person(): Part[] {
  const [bw, bh, arm] = [1.42, 1.52, 0.42];
  const corner = (sx: number, sy: number): Part[] => [
    [1.7, segment(sx * bw, sy * bh, sx * (bw - arm), sy * bh, 0.014, LIGHT, 0.35)],
    [1.7, segment(sx * bw, sy * bh, sx * bw, sy * (bh - arm), 0.014, LIGHT, 0.35)],
  ];
  return [
    [30, ellipsoid(0, 0.52, 0, 0.5, 0.63, 0.52, LIGHT)],
    [4, ellipsoid(0, -0.2, 0, 0.23, 0.35, 0.23, GREEN, (_x, y) => Math.abs(y) < 0.75)],
    // shoulders, thinning out towards the bottom of the picture
    [38, ellipsoid(0, -1.45, 0, 1.2, 1.02, 0.55, GREEN, (_x, y) => y > R() * 0.45)],
    // voice
    [11, () => {
      const i = Math.floor(R() * 25) - 12;
      const h = 0.05 + 0.2 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * (1 - Math.abs(i) / 15);
      return [i * 0.075 + spread(0.012), -1.33 + spread(h), 0.62, GOLD];
    }],
    // recording dot
    [3, () => { const a = R() * TAU; const r = Math.sqrt(R()) * 0.085; return [-bw + 0.24 + Math.cos(a) * r, bh - 0.24 + Math.sin(a) * r, 0.35, GOLD]; }],
    ...corner(-1, 1),
    ...corner(1, 1),
    ...corner(-1, -1),
    ...corner(1, -1),
  ];
}

function briefcase(): Part[] {
  const [W, H, D, Y] = [2.7, 1.8, 0.8, -0.3];
  const rim = (z: number) => (): Point => {
    const [x, y] = outline(W, H, 0.24);
    return [x + spread(0.012), y + Y + spread(0.012), z, LIGHT];
  };
  return [
    [14, rim(D / 2)],
    [9, rim(-D / 2)],
    // walls
    [15, () => { const [x, y] = outline(W, H, 0.24); return [x, y + Y, spread(D / 2), GREEN]; }],
    [17, () => [spread(W / 2 - 0.05), Y + spread(H / 2 - 0.05), D / 2, GREEN]],
    // flap line and lock
    [9, () => { const x = spread(W / 2); return [x, Y + 0.12 - (1 - (x / (W / 2)) ** 2) * 0.22, D / 2 + 0.02, GOLD]; }],
    [6, () => { const [x, y] = outline(0.34, 0.3, 0.06); return [x * (0.4 + R() * 0.6), Y - 0.12 + y * (0.4 + R() * 0.6), D / 2 + 0.07, GOLD]; }],
    // handle: a tube bent into an arch
    [11, () => {
      const a = R() * Math.PI;
      const b = R() * TAU;
      const r = 0.075;
      return [Math.cos(a) * (0.55 + Math.cos(b) * r), Y + H / 2 + Math.sin(a) * (0.5 + Math.cos(b) * r), Math.sin(b) * r, LIGHT];
    }],
  ];
}

function tick(): Part[] {
  return [
    [50, () => {
      const a = R() * TAU;
      const b = R() * TAU;
      const r = 0.13;
      return [Math.cos(a) * (1.42 + Math.cos(b) * r), Math.sin(a) * (1.42 + Math.cos(b) * r), Math.sin(b) * r, R() < 0.25 ? LIGHT : GREEN];
    }],
    [15, segment(-0.66, 0.0, -0.18, -0.5, 0.085, GOLD)],
    [29, segment(-0.18, -0.5, 0.74, 0.52, 0.085, GOLD)],
  ];
}

/** Turns a shape into arrays for the graphics card. A few points float around it as dust. */
function build(parts: Part[], n: number) {
  const position = new Float32Array(n * 3);
  const tone = new Float32Array(n);
  const total = parts.reduce((s, [w]) => s + w, 0);
  for (let i = 0; i < n; i++) {
    let p: Point;
    if (R() < 0.05) {
      const a = R() * TAU;
      const r = 1.7 + R() * 0.8;
      p = [Math.cos(a) * r, Math.sin(a) * r * 0.85, spread(1), GREEN];
    } else {
      let t = R() * total;
      p = (parts.find(([w]) => (t -= w) <= 0) ?? parts[0])[1]();
    }
    position.set([p[0], p[1], p[2]], i * 3);
    tone[i] = p[3];
  }
  return { position, tone };
}

export const buildShapes = (n: number) => [briefcase(), person(), cv(), tick()].map((s) => build(s, n));
