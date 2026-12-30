"use client";

import { useEffect, useRef } from "react";
import { ConstellationSim, FIELD_DEFAULTS, type FieldSettings, type Star } from "./simulation";

/** Lines are grouped by brightness: one stroke per group instead of one per line. Far → near. */
const LINE_COLORS = ["#2b7d5e", "#378e6d", "#46a37d", "#54b889", "#74cba1", "#9adbbb"];
const LINE_ALPHA = [0.16, 0.32, 0.48, 0.62, 0.76, 0.88];
/** How fast trails fade (per second). Lower = longer trails. */
const TRAIL_FADE = 9;
/** Frame rate on phones, and on computers that can't keep up with a full one. */
const SAVING_FPS = 30;

/** A small star with a soft halo, drawn once and then stamped. */
function starSprite(core: string, halo: string): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, core);
  r.addColorStop(0.13, core);
  r.addColorStop(0.2, `${halo}66`);
  r.addColorStop(0.5, `${halo}1a`);
  r.addColorStop(1, `${halo}00`);
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/**
 * Interactive star field that fills its parent (the parent must be positioned).
 * It sits behind the content and never receives clicks or blocks scrolling.
 *
 *   <section className="relative isolate">
 *     <ConstellationField repelRadius={240} speed={0.8} />
 *     …content…
 *   </section>
 *
 * Settings and their defaults: FIELD_DEFAULTS in simulation.ts.
 */
export function ConstellationField({ className = "", ...overrides }: Partial<FieldSettings> & { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const settings = JSON.stringify(overrides);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const s: FieldSettings = { ...FIELD_DEFAULTS, ...JSON.parse(settings) };
    if (touch) {
      s.density *= 1.3; // small screens: more stars per area, but far fewer in total
      s.maxStars = Math.min(s.maxStars, 60);
      s.linkDistance *= 0.8;
      s.repelRadius *= 0.7;
    }
    const sim = new ConstellationSim(s);
    const green = starSprite("#b9f0d3", "#54b889");
    const white = starSprite("#ffffff", "#dcebe2");
    let w = 0;
    let h = 0;

    /** `fade` = share of the previous picture to erase; 1 draws a clean frame. */
    const draw = (fade: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = fade;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      // Pictures pile up while they fade: this is the opacity to draw at so that a line at rest looks `a`.
      const alpha = (a: number) => (a * fade) / (1 - a + a * fade);

      const groups: [Star, Star][][] = LINE_COLORS.map(() => []);
      sim.eachLink((a, b, near) => groups[Math.min(groups.length - 1, Math.floor(near * 1.25 * groups.length))].push([a, b]));
      ctx.lineWidth = 1;
      groups.forEach((g, i) => {
        if (!g.length) return;
        ctx.strokeStyle = LINE_COLORS[i];
        ctx.globalAlpha = alpha(LINE_ALPHA[i]);
        ctx.beginPath();
        for (const [a, b] of g) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
      });

      const c = sim.pointer;
      if (c) {
        // Faint threads from the pointer to the ring of stars it is holding back.
        ctx.strokeStyle = "#54b889";
        ctx.globalAlpha = alpha(0.16);
        ctx.beginPath();
        for (const p of sim.stars) {
          if (Math.hypot(p.x - c.x, p.y - c.y) > s.repelRadius * 1.05) continue;
          ctx.moveTo(c.x, c.y);
          ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        ctx.globalAlpha = alpha(0.7);
        ctx.drawImage(green, c.x - 13, c.y - 13, 26, 26);
      }

      for (const p of sim.stars) {
        const size = p.size * 11;
        ctx.globalAlpha = alpha(0.78 + Math.sin(sim.time * 1.1 + p.phase) * 0.2);
        ctx.drawImage(p.white ? white : green, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    // ---- Loop: only while the field is on screen, the tab is visible and motion is welcome
    let raf = 0;
    let last = 0;
    let onScreen = true;
    let saving = touch;
    let frames = 0;
    let spent = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const elapsed = (now - last) / 1000;
      if (saving && elapsed < 1 / SAVING_FPS - 0.004) return;
      last = now;
      // Measure the second after the start-up; a slow computer then draws every other frame.
      if (frames < 150 && ++frames > 90) {
        spent += Math.min(0.1, elapsed);
        if (frames === 150 && spent / 60 > 1 / 45) saving = true;
      }
      const dt = Math.min(0.05, Math.max(0, elapsed));
      sim.step(dt);
      draw(1 - Math.exp(-dt * TRAIL_FADE));
    };
    const play = () => {
      cancelAnimationFrame(raf);
      if (still.matches) return draw(1);
      if (!onScreen || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight || (clientWidth === w && clientHeight === h)) return;
      w = clientWidth;
      h = clientHeight;
      // Soft, moving light: extra pixels cost a lot here and don't show.
      const dpr = Math.min(window.devicePixelRatio || 1, touch ? 1.5 : 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.resize(w, h);
      draw(1);
    };

    // ---- Pointer: listened to on the window, because the canvas itself lets every event through
    const point = (x: number, y: number) => {
      const r = canvas.getBoundingClientRect();
      const inside = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      sim.setPointer(inside ? { x: x - r.left, y: y - r.top } : null);
    };
    const onMove = (e: PointerEvent) => e.pointerType !== "touch" && point(e.clientX, e.clientY);
    // Touch events rather than pointer events: they keep coming while the page scrolls under the finger.
    const onTouch = (e: TouchEvent) => point(e.touches[0].clientX, e.touches[0].clientY);
    const release = () => sim.setPointer(null);
    const passive = { passive: true };
    window.addEventListener("pointermove", onMove, passive);
    document.documentElement.addEventListener("pointerleave", release);
    window.addEventListener("blur", release);
    window.addEventListener("touchstart", onTouch, passive);
    window.addEventListener("touchmove", onTouch, passive);
    window.addEventListener("touchend", release, passive);
    window.addEventListener("touchcancel", release, passive);

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      play();
    });
    seen.observe(canvas);
    document.addEventListener("visibilitychange", play);
    still.addEventListener("change", play);
    resize();
    play();

    return () => {
      cancelAnimationFrame(raf);
      sizes.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", play);
      still.removeEventListener("change", play);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("touchcancel", release);
    };
  }, [settings]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
