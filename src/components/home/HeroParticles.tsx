"use client";

import { Briefcase, FileText, GraduationCap } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/LangProvider";
import type { ParticleScene } from "./particleScene";

const T = {
  en: { label: "Jobs, scholarships and CV", items: ["Jobs", "Scholarships", "Your CV"] },
  fr: { label: "Emplois, bourses et CV", items: ["Emplois", "Bourses", "Votre CV"] },
  ar: { label: "الوظائف والمنح والسيرة الذاتية", items: ["الوظائف", "المنح الدراسية", "السيرة الذاتية"] },
};
const ICONS = [Briefcase, GraduationCap, FileText];
const HREFS = ["/jobs", "/scholarships", "/cv-builder"];

/** 2G or data-saver connections, very weak devices and people who prefer less motion keep the still image. */
function wantsStill(): boolean {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !!nav.connection?.saveData ||
    /2g/.test(nav.connection?.effectiveType ?? "") ||
    (nav.deviceMemory ?? 8) <= 2 ||
    (nav.hardwareConcurrency ?? 8) <= 2
  );
}

export function HeroParticles() {
  const t = useT(T);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<ParticleScene | null>(null);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState<{ label: number; seconds: number } | null>(null);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (wantsStill()) return;
    let gone = false;
    const start = async () => {
      try {
        const { createParticleScene } = await import("./particleScene");
        if (gone || !canvas.current) return;
        scene.current = createParticleScene(canvas.current, {
          light: window.matchMedia("(pointer: coarse), (max-width: 767px)").matches,
          onReady: () => setReady(true),
          onStep: (label, seconds) => setStep({ label, seconds }),
        });
      } catch {
        // No WebGL: the still image stays.
      }
    };
    // Wait until the page itself is loaded and idle, so the scene never delays the text and buttons.
    const idle = () => ("requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 200));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      gone = true;
      window.removeEventListener("load", idle);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  const pin = (i: number | null) => {
    scene.current?.pin(i);
    setPinned(i !== null);
  };

  return (
    <nav aria-label={t.label} className="mx-auto w-full max-w-[640px]">
      <div className="relative aspect-[6/5]">
        {/* Dims the stars behind the shape, so it stands out */}
        <div className="absolute inset-[-4%] bg-[radial-gradient(closest-side,rgb(6_32_25/0.92)_55%,transparent)]" />
        <Image
          src="/home/hero-particles.webp"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className={`object-contain transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}
        />
        <canvas ref={canvas} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-700 ${ready ? "" : "opacity-0"}`} />
      </div>
      <ul className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
        {t.items.map((label, i) => {
          const Icon = ICONS[i];
          const on = step?.label === i;
          return (
            <li key={label}>
              <Link
                href={t.href(HREFS[i])}
                onPointerEnter={(e) => e.pointerType === "mouse" && pin(i)}
                onPointerLeave={(e) => e.pointerType === "mouse" && pin(null)}
                onFocus={() => pin(i)}
                onBlur={() => pin(null)}
                className={`relative flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-xl border px-2 text-xs font-semibold whitespace-nowrap backdrop-blur-sm transition-colors duration-300 sm:text-sm ${
                  on ? "border-fresh/50 bg-fresh/15 text-white" : "border-white/12 bg-white/5 text-white/70 hover:text-white"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${on ? "text-gold" : ""}`} aria-hidden /> {label}
                {/* Time left before the next step */}
                {on && !pinned && step && (
                  <span key={step.seconds + label} className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-fresh" style={{ animation: `step-progress ${step.seconds}s linear both` }} />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
