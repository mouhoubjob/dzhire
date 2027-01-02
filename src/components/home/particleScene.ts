import { AdditiveBlending, BufferAttribute, BufferGeometry, MathUtils, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from "three";
import { buildShapes } from "./particleShapes";

/**
 * Thousands of points of light that gather into a briefcase (jobs), then a graduation cap (scholarships), a CV and a tick.
 * The graphics card moves the points; this file only decides which shape comes next.
 * Loaded only in the browser, after the page is usable.
 */

/** Shape → label it belongs to (the tick closes the last step), and how long it stays, in seconds. */
const STAGES = [
  { label: 0, hold: 4.2 },
  { label: 1, hold: 4.2 },
  { label: 2, hold: 3.6 },
  { label: 2, hold: 2.8 },
];
const MORPH = 1.9;

const vertex = /* glsl */ `
attribute vec3 aTo;
attribute float aTone;
attribute float aToneTo;
attribute vec3 aSeed;
uniform float uMorph, uTime, uSize, uPush, uDist;
uniform vec2 uPointer;
varying vec3 vColor;
varying float vAlpha;

vec3 tone(float t) {
  return t < 0.5 ? vec3(0.33, 0.78, 0.57) : t < 1.5 ? vec3(0.86, 0.97, 0.91) : vec3(1.0, 0.74, 0.29);
}

void main() {
  // Each point leaves at its own moment, so shapes dissolve and gather instead of sliding.
  float t = smoothstep(0.0, 1.0, clamp((uMorph - aSeed.x * 0.45) / 0.55, 0.0, 1.0));
  float fly = sin(t * 3.14159);
  vec3 p = mix(position, aTo, t);

  float turn = fly * (0.5 + aSeed.y * 1.1);
  p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
  p += fly * (0.12 + aSeed.y * 0.5) * vec3(sin(aSeed.z * 40.0 + uTime), cos(aSeed.x * 40.0 + uTime * 0.8), sin(aSeed.y * 30.0 + uTime));
  p += 0.008 * sin(uTime * (0.8 + aSeed.y) + aSeed * 60.0);

  vec4 w = modelMatrix * vec4(p, 1.0);
  // The pointer pushes the points away, like the stars behind.
  vec2 d = w.xy - uPointer;
  float push = uPush * exp(-dot(d, d) * 3.2);
  w.xy += normalize(d + 0.0001) * push * (0.25 + aSeed.x * 0.45);
  w.z += push * (aSeed.y - 0.2) * 1.2;

  vec4 v = viewMatrix * w;
  gl_Position = projectionMatrix * v;
  float near = uDist / -v.z;
  // One point in forty is a large, very faint one: together they make the glow around the shape.
  float halo = step(0.976, aSeed.z);
  gl_PointSize = uSize * mix(0.5 + aSeed.z * aSeed.z * 0.75, 9.0, halo) * near * near;
  vColor = mix(tone(aTone), tone(aToneTo), t);
  float twinkle = 0.82 + 0.18 * sin(uTime * 2.0 + aSeed.x * 50.0);
  vAlpha = twinkle * smoothstep(0.72, 1.16, near) * (1.0 - fly * 0.3) * mix(0.85, 0.075, halo);
}`;

const fragment = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, r) * vAlpha;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor, a);
}`;

export interface ParticleScene {
  /** Shows one step and stays on it; null goes back to the automatic story. */
  pin: (label: number | null) => void;
  dispose: () => void;
}

export function createParticleScene(
  canvas: HTMLCanvasElement,
  opts: {
    light: boolean;
    /** A step begins, and will last this many seconds. */
    onStep: (label: number, seconds: number) => void;
    onReady: () => void;
  },
): ParticleScene {
  const count = opts.light ? 7000 : 13000;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

  const shapes = buildShapes(count);
  const geo = new BufferGeometry();
  const attr = {
    position: new BufferAttribute(shapes[3].position.slice(), 3),
    aTo: new BufferAttribute(shapes[0].position.slice(), 3),
    aTone: new BufferAttribute(shapes[3].tone.slice(), 1),
    aToneTo: new BufferAttribute(shapes[0].tone.slice(), 1),
    aSeed: new BufferAttribute(Float32Array.from({ length: count * 3 }, Math.random), 3),
  };
  for (const [name, a] of Object.entries(attr)) geo.setAttribute(name, a);

  const uniforms = {
    uMorph: { value: 0.35 },
    uTime: { value: 0 },
    uSize: { value: 1 },
    uPush: { value: 0 },
    uDist: { value: 9 },
    uPointer: { value: new Vector2(99, 99) },
  };
  const mat = new ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending });
  const cloud = new Points(geo, mat);
  cloud.frustumCulled = false;
  const scene = new Scene();
  scene.add(cloud);
  const camera = new PerspectiveCamera(30, 1, 1, 30);

  let halfH = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    halfH = Math.max(1.95, 1.9 / camera.aspect);
    camera.position.z = halfH / Math.tan(MathUtils.degToRad(15));
    uniforms.uDist.value = camera.position.z;
    uniforms.uSize.value = (h / 155) * renderer.getPixelRatio();
  };
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  resize();

  // ---- Story
  let stage = 0;
  let held = 0;
  let pinned: number | null = null;
  let wanted: number | null = null;

  const go = (next: number) => {
    attr.position.copyArray(attr.aTo.array);
    attr.aTone.copyArray(attr.aToneTo.array);
    attr.aTo.copyArray(shapes[next].position);
    attr.aToneTo.copyArray(shapes[next].tone);
    for (const a of [attr.position, attr.aTo, attr.aTone, attr.aToneTo]) a.needsUpdate = true;
    uniforms.uMorph.value = 0;
    const changed = STAGES[next].label !== STAGES[stage].label;
    stage = next;
    held = 0;
    if (changed) announce();
  };
  const announce = () => {
    const { label } = STAGES[stage];
    opts.onStep(label, STAGES.filter((s) => s.label === label).reduce((sum, s) => sum + s.hold + MORPH, 0));
  };

  // ---- Pointer: followed on the window, so labels and text above the scene don't block it
  const mouse = new Vector2(0, 0);
  const lean = new Vector2(0, 0);
  const at = new Vector2(0, 0);
  let inside = false;
  const point = (x: number, y: number) => {
    const r = canvas.getBoundingClientRect();
    mouse.set((x / window.innerWidth) * 2 - 1, (y / window.innerHeight) * 2 - 1);
    const next = x > r.left && x < r.right && y > r.top && y < r.bottom;
    at.set((((x - r.left) / r.width) * 2 - 1) * halfH * camera.aspect, -(((y - r.top) / r.height) * 2 - 1) * halfH);
    if (next && !inside) uniforms.uPointer.value.copy(at);
    inside = next;
  };
  const onMove = (e: PointerEvent) => e.pointerType !== "touch" && point(e.clientX, e.clientY);
  const onTouch = (e: TouchEvent) => point(e.touches[0].clientX, e.touches[0].clientY);
  const release = () => (inside = false);
  const passive = { passive: true };
  window.addEventListener("pointermove", onMove, passive);
  document.documentElement.addEventListener("pointerleave", release);
  window.addEventListener("touchstart", onTouch, passive);
  window.addEventListener("touchmove", onTouch, passive);
  window.addEventListener("touchend", release, passive);
  window.addEventListener("touchcancel", release, passive);

  // ---- Loop: runs only while the scene is on screen and the tab is visible
  let raf = 0;
  let last = 0;
  let onScreen = true;
  let ready = false;
  let frames = 0;
  let spent = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // A frame can be stamped slightly before play() ran: never step backwards.
    const dt = MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    // Measure the first seconds: a slow device draws half the points instead of a jerky scene.
    if (frames < 80 && ++frames > 20) {
      spent += dt;
      if (frames === 80 && spent / 60 > 1 / 26) geo.setDrawRange(0, count / 2);
    }

    const u = uniforms;
    u.uTime.value += dt;
    const hurry = wanted !== null ? 2.6 : 1;
    u.uMorph.value = Math.min(1, u.uMorph.value + (dt / MORPH) * hurry);
    if (u.uMorph.value >= 1) {
      held += dt;
      if (wanted !== null) {
        const next = wanted;
        wanted = null;
        go(next);
      } else if (pinned === null && held > STAGES[stage].hold) go((stage + 1) % STAGES.length);
    }

    const ease = 1 - Math.exp(-dt * 5);
    lean.lerp(mouse, ease * 0.7);
    cloud.rotation.y = Math.sin(u.uTime.value * 0.45) * 0.3 + lean.x * 0.4;
    cloud.rotation.x = lean.y * 0.16 + Math.sin(u.uTime.value * 0.32) * 0.05;
    u.uPointer.value.lerp(at, 1 - Math.exp(-dt * 14));
    u.uPush.value += ((inside ? 1 : 0) - u.uPush.value) * ease;
    renderer.render(scene, camera);
    if (!ready) {
      ready = true;
      opts.onReady();
      announce();
    }
  };
  const play = () => {
    cancelAnimationFrame(raf);
    if (onScreen && !document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  const seen = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    play();
  });
  seen.observe(canvas);
  document.addEventListener("visibilitychange", play);
  play();

  return {
    pin: (label) => {
      pinned = label;
      wanted = null;
      if (label !== null && STAGES[stage].label !== label) wanted = STAGES.findIndex((s) => s.label === label);
      if (label === null) held = 0;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      sizes.disconnect();
      document.removeEventListener("visibilitychange", play);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    },
  };
}
