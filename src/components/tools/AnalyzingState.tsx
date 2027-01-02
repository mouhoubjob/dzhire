"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

export function AnalyzingState({ steps }: { steps: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => Math.min(v + 1, steps.length - 1)), 1400);
    return () => clearInterval(t);
  }, [steps.length]);
  return (
    <div className="card mx-auto max-w-lg p-8 text-center" role="status" aria-live="polite">
      <div className="relative mx-auto h-20 w-20">
        <motion.div
          className="absolute inset-0 rounded-full border-4 border-fresh-100 border-t-forest"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
        />
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-fresh/30 to-forest/10" />
      </div>
      <ul className="mt-8 space-y-3 text-start">
        {steps.map((s, j) => (
          <li key={s} className={`flex items-center gap-3 text-sm transition-colors ${j <= i ? "text-ink" : "text-grey"}`}>
            {j < i ? (
              <Check className="h-4 w-4 text-fresh" />
            ) : j === i ? (
              <Loader2 className="h-4 w-4 animate-spin text-forest" />
            ) : (
              <span className="h-4 w-4 rounded-full border border-line" />
            )}
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
