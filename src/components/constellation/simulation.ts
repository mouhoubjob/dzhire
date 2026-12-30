/**
 * Constellation Field — the physics, with no drawing and no browser APIs.
 *
 * Every star is tied by a soft spring to an invisible anchor that wanders slowly. The pointer pushes
 * stars away; when it leaves, the springs bring them back and new constellations form.
 */

export interface FieldSettings {
  /** Stars per 100,000 px² of the container. */
  density: number;
  /** Upper limit, so very large screens stay smooth. */
  maxStars: number;
  /** Two stars closer than this (px) are joined by a line. */
  linkDistance: number;
  /** Radius (px) of the area the pointer keeps empty. */
  repelRadius: number;
  /** How hard the pointer pushes (px/s² at its centre). */
  repelStrength: number;
  /** Drift speed: 1 = normal, 0.5 = half, 2 = double. */
  speed: number;
}

export const FIELD_DEFAULTS: FieldSettings = {
  density: 10.5,
  maxStars: 170,
  linkDistance: 148,
  repelRadius: 215,
  repelStrength: 5600,
  speed: 1,
};

/** How strongly a star is pulled back to its anchor, and how quickly its movement dies down. */
const SPRING = 1.3;
const DAMPING = 2.4;
/** More lines than this from one star turn a dense group into a blob. */
const MAX_LINKS = 8;

export interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  heading: number;
  drift: number;
  /** Own rhythm for turning and twinkling, so nothing moves in step. */
  phase: number;
  size: number;
  white: boolean;
}

export interface Pointer {
  x: number;
  y: number;
}

export class ConstellationSim {
  stars: Star[] = [];
  /** Smoothed pointer position; null when the pointer is away. */
  pointer: Pointer | null = null;
  time = 0;
  private target: Pointer | null = null;
  private w = 0;
  private h = 0;

  constructor(
    private s: FieldSettings,
    private random: () => number = Math.random,
  ) {}

  /** Fits the field to its container, keeping the existing stars. */
  resize(w: number, h: number) {
    if (this.w && this.h) {
      const kx = w / this.w;
      const ky = h / this.h;
      for (const p of this.stars) {
        p.x *= kx;
        p.ax *= kx;
        p.y *= ky;
        p.ay *= ky;
      }
    }
    this.w = w;
    this.h = h;
    const n = Math.min(this.s.maxStars, Math.round(((w * h) / 100_000) * this.s.density));
    while (this.stars.length < n) this.stars.push(this.spawn());
    this.stars.length = n;
  }

  private spawn(): Star {
    const r = this.random;
    const x = r() * this.w;
    const y = r() * this.h;
    return {
      x,
      y,
      ax: x,
      ay: y,
      vx: 0,
      vy: 0,
      heading: r() * Math.PI * 2,
      drift: 7 + r() * 15,
      phase: r() * 100,
      size: 0.9 + r() * r() * 1.5,
      white: r() < 0.2,
    };
  }

  setPointer(p: Pointer | null) {
    this.target = p;
    if (!p) this.pointer = null;
  }

  step(dt: number) {
    const { s, w, h } = this;
    this.time += dt;

    // The push area follows the pointer smoothly. Stars are pushed from the whole path covered during
    // this frame, so a fast flick can't jump over them.
    let from: Pointer | null = null;
    if (this.target) {
      from = this.pointer ?? { ...this.target };
      const k = 1 - Math.exp(-dt * 16);
      this.pointer = { x: from.x + (this.target.x - from.x) * k, y: from.y + (this.target.y - from.y) * k };
    }
    const to = this.pointer;
    const damp = Math.exp(-DAMPING * dt);

    for (const p of this.stars) {
      // The anchor wanders, and turns back softly at the edges.
      p.heading += Math.sin(this.time * 0.35 + p.phase) * 0.5 * dt;
      p.ax += Math.cos(p.heading) * p.drift * s.speed * dt;
      p.ay += Math.sin(p.heading) * p.drift * s.speed * dt;
      if (p.ax < 0 || p.ax > w) {
        p.heading = Math.PI - p.heading;
        p.ax = Math.min(w, Math.max(0, p.ax));
      }
      if (p.ay < 0 || p.ay > h) {
        p.heading = -p.heading;
        p.ay = Math.min(h, Math.max(0, p.ay));
      }

      let fx = (p.ax - p.x) * SPRING;
      let fy = (p.ay - p.y) * SPRING;

      if (from && to) {
        const sx = to.x - from.x;
        const sy = to.y - from.y;
        const len2 = sx * sx + sy * sy;
        const t = len2 ? Math.min(1, Math.max(0, ((p.x - from.x) * sx + (p.y - from.y) * sy) / len2)) : 1;
        let dx = p.x - (from.x + sx * t);
        let dy = p.y - (from.y + sy * t);
        let d = Math.hypot(dx, dy);
        if (d < s.repelRadius) {
          if (d < 0.01) {
            // Exactly under the pointer: leave in the star's own direction.
            dx = Math.cos(p.phase);
            dy = Math.sin(p.phase);
            d = 1;
          }
          const push = (1 - d / s.repelRadius) ** 2 * s.repelStrength;
          fx += (dx / d) * push;
          fy += (dy / d) * push;
        }
      }

      p.vx = (p.vx + fx * dt) * damp;
      p.vy = (p.vy + fy * dt) * damp;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      // Pushed against an edge: slide along it instead of leaving the picture.
      if (p.x < 0 || p.x > w) {
        p.x = Math.min(w, Math.max(0, p.x));
        p.vx *= -0.3;
      }
      if (p.y < 0 || p.y > h) {
        p.y = Math.min(h, Math.max(0, p.y));
        p.vy *= -0.3;
      }
    }
  }

  /** Calls `line` for each pair of neighbours; `near` goes from 0 (about to break) to 1 (touching). */
  eachLink(line: (a: Star, b: Star, near: number) => void) {
    const max = this.s.linkDistance;
    const max2 = max * max;
    const { stars } = this;
    const count = new Uint8Array(stars.length);
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length && count[i] < MAX_LINKS; j++) {
        const b = stars[j];
        const dx = a.x - b.x;
        if (dx > max || dx < -max || count[j] >= MAX_LINKS) continue;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 >= max2) continue;
        count[i]++;
        count[j]++;
        line(a, b, 1 - Math.sqrt(d2) / max);
      }
    }
  }
}
