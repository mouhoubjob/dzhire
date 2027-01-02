"use client";

import { pick } from "@/i18n/config";
import { useLang } from "@/i18n/LangProvider";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

export function Reveal({
  children,
  delay = 0,
  y = 24,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * The real number is in the page from the start; counting up is only decoration.
 * translate="no": browser translation replaces the text React updates, which froze the number at 0.
 */
export function Counter({ to, suffix = "", duration = 1.6 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(to);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration, ease: "easeOut", onUpdate: (v) => setVal(Math.round(v)) });
    return () => c.stop();
  }, [inView, to, duration, reduce]);
  return (
    <span ref={ref} className="tabular-nums" translate="no">
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

export function scoreColor(score: number) {
  if (score >= 75) return "#54B889";
  if (score >= 50) return "#D9A43B";
  return "#D1533F";
}

export function ScoreRing({
  score,
  size = 168,
  stroke = 12,
  label = "ATS score",
  delay = 0.2,
}: {
  score: number;
  size?: number;
  stroke?: number;
  label?: string;
  delay?: number;
}) {
  const lang = useLang();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const mv = useMotionValue(0);
  const offset = useTransform(mv, (v) => c - (v / 100) * c);
  const [display, setDisplay] = useState(0);
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const ctl = animate(mv, score, {
      duration: 1.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => ctl.stop();
  }, [inView, score, delay, mv]);

  const color = scoreColor(score);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg ref={ref} width={size} height={size} className="-rotate-90" role="img" aria-label={`${label}: ${score} ${pick(lang, "out of", "sur", "من")} 100`}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E3F4EA" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={c}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-4xl font-extrabold text-ink tabular-nums" translate="no" style={{ fontSize: size * 0.24 }}>
            {display}
          </div>
          <div className="text-xs font-medium text-muted">{label}</div>
        </div>
      </div>
    </div>
  );
}

export function Bar({ value, delay = 0, color }: { value: number; delay?: number; color?: string }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-fresh-100" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <motion.div
        className="h-full rounded-full"
        style={{ background: color ?? "linear-gradient(90deg,#145A45,#54B889)" }}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}
