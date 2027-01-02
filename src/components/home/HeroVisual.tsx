"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Sparkles, Target, TrendingUp, UserRound } from "lucide-react";
import { Bar, ScoreRing } from "@/components/ui/motion";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: { score: "ATS score", after: "+31 after optimization", rewrite: "AI rewrite applied", bullets: "5 bullets strengthened", match: "Job match", kw: "Keywords", exp: "Experience", skills: "Skills", matched: "18 of 21 keywords matched", chips: ["Organization", "Teamwork", "Excel", "Languages"] },
  fr: { score: "Score ATS", after: "+31 après optimisation", rewrite: "Reformulation IA appliquée", bullets: "5 réalisations renforcées", match: "Correspondance", kw: "Mots-clés", exp: "Expérience", skills: "Compétences", matched: "18 mots-clés sur 21 trouvés", chips: ["Organisation", "Travail en équipe", "Excel", "Langues"] },
  ar: { score: "تقييم السيرة", after: "‎+31 بعد التحسين", rewrite: "أُعيدت الصياغة بالذكاء الاصطناعي", bullets: "تحسين 5 نقاط", match: "مدى الملاءمة", kw: "الكلمات المفتاحية", exp: "الخبرة", skills: "المهارات", matched: "18 كلمة مفتاحية من 21", chips: ["التنظيم", "العمل الجماعي", "Excel", "اللغات"] },
};

const float = (reduce: boolean | null, d = 0) =>
  reduce ? {} : { y: [0, -8, 0], transition: { duration: 5, repeat: Infinity, ease: "easeInOut" as const, delay: d } };

export function HeroVisual() {
  const reduce = useReducedMotion();
  const t = useT(T);
  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden="true">
      {/* glow */}
      <div className="absolute inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-fresh/35 via-forest/15 to-transparent blur-3xl" />

      {/* CV document */}
      <motion.div
        initial={{ opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="card relative ml-auto w-[82%] p-6 sm:p-7"
      >
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-forest to-fresh font-display text-sm font-bold text-white">
            <UserRound className="h-6 w-6" />
          </div>
          <div>
            <div className="h-3 w-32 rounded-full bg-ink/85" />
            <div className="mt-2 h-2 w-24 rounded-full bg-forest/50" />
          </div>
        </div>
        {[
          { w: ["w-24"], lines: ["w-full", "w-[92%]", "w-[70%]"] },
          { w: ["w-28"], lines: ["w-[88%]", "w-full", "w-[60%]"] },
          { w: ["w-16"], lines: ["w-[75%]", "w-[50%]"] },
        ].map((s, i) => (
          <div key={i} className="mt-6">
            <div className={`h-2 ${s.w[0]} rounded-full bg-forest`} />
            <div className="mt-2 h-px w-full bg-line" />
            <div className="mt-3 space-y-2">
              {s.lines.map((l, j) => (
                <motion.div
                  key={j}
                  className={`h-2 rounded-full bg-ink/10 ${l}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  style={{ originX: 0 }}
                  transition={{ duration: 0.7, delay: 0.5 + i * 0.2 + j * 0.08 }}
                />
              ))}
            </div>
          </div>
        ))}
        <div className="mt-6 flex flex-wrap gap-1.5">
          {t.chips.map((k, i) => (
            <motion.span
              key={k}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.3 + i * 0.1 }}
              className="rounded-md bg-fresh-100 px-2 py-1 text-[11px] font-semibold text-forest"
            >
              {k}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* ATS score card */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, delay: 0.35 }}
        className="absolute -left-2 top-10 sm:-left-6"
      >
        <motion.div animate={float(reduce)} className="card p-4 shadow-lift">
          <ScoreRing score={92} size={128} stroke={10} delay={0.6} label={t.score} />
          <div className="mt-1 flex items-center justify-center gap-1 text-xs font-semibold text-forest">
            <TrendingUp className="h-3.5 w-3.5" /> {t.after}
          </div>
        </motion.div>
      </motion.div>

      {/* AI optimization chip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.9 }}
        className="absolute -right-2 top-4 sm:-right-6"
      >
        <motion.div animate={float(reduce, 1.2)} className="card flex items-center gap-2.5 px-3.5 py-2.5 shadow-lift">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="text-left">
            <div className="text-xs font-semibold text-ink">{t.rewrite}</div>
            <div className="text-[11px] text-muted">{t.bullets}</div>
          </div>
        </motion.div>
      </motion.div>

      {/* Job match card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.6 }}
        className="absolute -bottom-10 left-2 w-[64%] sm:left-0"
      >
        <motion.div animate={float(reduce, 0.6)} className="card p-4 shadow-lift">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink">
              <Target className="h-4 w-4 text-forest" /> {t.match}
            </div>
            <span className="text-xs font-bold text-forest">86%</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {[
              { k: t.kw, v: 88 },
              { k: t.exp, v: 82 },
              { k: t.skills, v: 90 },
            ].map((r, i) => (
              <div key={r.k}>
                <div className="mb-1 flex justify-between text-[11px] text-muted">
                  <span>{r.k}</span>
                  <span>{r.v}%</span>
                </div>
                <Bar value={r.v} delay={0.9 + i * 0.15} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-forest">
            <CheckCircle2 className="h-3.5 w-3.5" /> {t.matched}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
