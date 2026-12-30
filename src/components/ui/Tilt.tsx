"use client";

import { useRef } from "react";

/** Leans its content towards the mouse, in 3D. Does nothing on touch screens or when less motion is preferred. */
export function Tilt({ children, className = "", max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const inner = useRef<HTMLDivElement>(null);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = inner.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
  };

  return (
    <div className={`h-full [perspective:900px] ${className}`} onPointerMove={move} onPointerLeave={() => inner.current && (inner.current.style.transform = "")}>
      <div ref={inner} className="h-full transition-transform duration-200 ease-out">
        {children}
      </div>
    </div>
  );
}
