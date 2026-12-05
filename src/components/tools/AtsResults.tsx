"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  Info,
  Lightbulb,
  Sparkles,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import type { AtsReport } from "@/lib/ats/types";
import { Bar, ScoreRing, scoreColor } from "@/components/ui/motion";

const prioStyle = {
  high: "bg-[#FEF3F2] text-[#B42318] ring-[#FDA29B]/40",
  medium: "bg-[#FFFAEB] text-[#B54708] ring-[#FEC84B]/40",
  low: "bg-fresh-50 text-forest ring-fresh/30",
};

export function AtsResults({
  report,
  onReset,
  onOptimize,
}: {
  report: AtsReport;
  onReset: () => void;
  onOptimize?: () => void;
}) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="space-y-6">
      {/* Score header */}
      <div className="card relative overflow-hidden p-6 sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-fresh/15 blur-3xl" />
        <div className="relative grid items-center gap-10 md:grid-cols-[auto_1fr]">
          <div className="mx-auto text-center">
            <ScoreRing score={report.score} size={200} stroke={14} label="out of 100" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-wide text-forest uppercase">DZHire ATS compatibility assessment</p>
            <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
              Your ATS Score: <span style={{ color: scoreColor(report.score) }}>{report.score}</span>/100
            </h2>
            <p className="mt-3 text-muted">
              Rating: <strong className="text-ink">{report.grade}</strong> · {report.stats.words} words · {report.stats.bullets} achievement bullets ·{" "}
              {report.stats.sectionsFound.length} sections detected
            </p>
            {report.ai?.summary && (
              <p className="mt-4 rounded-xl bg-fresh-50 p-4 text-[15px] leading-relaxed text-ink">
                <Sparkles className="mr-1.5 inline h-4 w-4 text-forest" />
                {report.ai.summary}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/cv-optimizer" onClick={onOptimize} className="btn-primary">
                Optimize for a job <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={onReset} className="btn-secondary">
                Analyze another CV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      <div className="card p-6 sm:p-8">
        <h3 className="text-xl font-bold">Score breakdown</h3>
        <p className="mt-1 text-sm text-muted">Each category is scored 0–100 and weighted into your total.</p>
        <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
          {report.categories.map((c, i) => (
            <details key={c.key} className="group">
              <summary className="cursor-pointer list-none">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 font-semibold text-ink">
                    {c.status === "good" ? (
                      <CheckCircle2 className="h-4 w-4 text-fresh" />
                    ) : c.status === "fair" ? (
                      <CircleAlert className="h-4 w-4 text-[#D9A43B]" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[#D1533F]" />
                    )}
                    {c.label}
                    <span className="text-xs font-normal text-grey">· {c.weight}% weight</span>
                  </span>
                  <span className="font-display font-bold tabular-nums" style={{ color: scoreColor(c.score) }}>
                    {c.score}
                  </span>
                </div>
                <Bar value={c.score} delay={0.1 + i * 0.08} color={scoreColor(c.score)} />
                <span className="mt-2 inline-block text-xs font-medium text-forest group-open:hidden">Show details</span>
              </summary>
              <ul className="mt-3 space-y-1.5">
                {c.findings.map((f, j) => (
                  <li key={j} className="flex gap-2 text-sm text-muted">
                    {f.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fresh" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D1533F]" />}
                    {f.text}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>

      {/* Working / improve */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-xl font-bold">
            <CheckCircle2 className="h-5 w-5 text-fresh" /> What&apos;s Working Well
          </h3>
          <ul className="mt-5 space-y-3">
            {(report.ai?.strengths?.length ? report.ai.strengths : report.strengths).map((s, i) => (
              <li key={i} className="flex gap-3 text-[15px] text-ink">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-fresh" />
                {s}
              </li>
            ))}
            {!report.strengths.length && !report.ai?.strengths?.length && <li className="text-muted">Nothing stands out yet — the recommendations below are a great place to start.</li>}
          </ul>
        </div>
        <div className="card p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-xl font-bold">
            <AlertTriangle className="h-5 w-5 text-[#D9A43B]" /> What Needs Improvement
          </h3>
          <ul className="mt-5 space-y-3">
            {(report.ai?.improvements?.length ? report.ai.improvements : report.improvements).map((s, i) => (
              <li key={i} className="flex gap-3 text-[15px] text-ink">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#D9A43B]" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Keywords */}
      {report.keywords && (
        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">Job keyword match</h3>
              <p className="mt-1 text-sm text-muted">Key terms extracted from the job description you pasted.</p>
            </div>
            <span className="font-display text-3xl font-extrabold" style={{ color: scoreColor(report.keywords.matchRate) }}>
              {report.keywords.matchRate}%
            </span>
          </div>
          <div className="mt-4">
            <Bar value={report.keywords.matchRate} color={scoreColor(report.keywords.matchRate)} />
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <KeywordList title="Found in your CV" items={report.keywords.matched} ok />
            <KeywordList title="Missing or underrepresented" items={report.keywords.missing} />
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="card p-6 sm:p-8">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <Lightbulb className="h-5 w-5 text-forest" /> Recommendations
        </h3>
        <ol className="mt-6 space-y-4">
          {report.recommendations.map((r, i) => (
            <motion.li
              key={r.title}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-4 rounded-xl border border-line p-4"
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-forest font-display text-sm font-bold text-white">{i + 1}</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h4 className="font-semibold text-ink">{r.title}</h4>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ring-1 ${prioStyle[r.priority]}`}>{r.priority}</span>
                </div>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{r.detail}</p>
              </div>
            </motion.li>
          ))}
          {!report.recommendations.length && <li className="text-muted">Great work — no major issues found.</li>}
        </ol>
      </div>

      {/* AI rewrites */}
      {report.ai && (report.ai.rewrittenBullets.length > 0 || report.ai.suggestedSummary) && (
        <div className="card p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-xl font-bold">
            <Sparkles className="h-5 w-5 text-forest" /> AI suggestions
          </h3>
          {report.ai.suggestedSummary && (
            <div className="mt-5">
              <p className="text-sm font-semibold text-ink">Suggested professional summary</p>
              <p className="mt-2 rounded-xl bg-fresh-50 p-4 leading-relaxed text-ink">{report.ai.suggestedSummary}</p>
            </div>
          )}
          {report.ai.rewrittenBullets.length > 0 && (
            <div className="mt-6 space-y-3">
              <p className="text-sm font-semibold text-ink">Stronger bullet points</p>
              {report.ai.rewrittenBullets.map((b, i) => (
                <div key={i} className="grid gap-2 rounded-xl border border-line p-4 md:grid-cols-2">
                  <p className="text-sm text-muted line-through decoration-[#D1533F]/40">{b.original}</p>
                  <p className="text-sm font-medium text-ink">{b.improved}</p>
                </div>
              ))}
              <p className="text-xs text-muted">Replace any [placeholder] with your real figures. DZHire never invents facts.</p>
            </div>
          )}
        </div>
      )}

      <Disclaimer />
    </motion.div>
  );
}

function KeywordList({ title, items, ok = false }: { title: string; items: string[]; ok?: boolean }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-sm font-semibold text-ink">
        {ok ? <CheckCircle2 className="h-4 w-4 text-fresh" /> : <XCircle className="h-4 w-4 text-[#D1533F]" />}
        {title} ({items.length})
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((k) => (
          <span
            key={k}
            className={`rounded-lg px-2.5 py-1 text-sm font-medium ${ok ? "bg-fresh-100 text-forest" : "bg-[#FEF3F2] text-[#B42318]"}`}
          >
            {k}
          </span>
        ))}
        {!items.length && <span className="text-sm text-muted">None</span>}
      </div>
    </div>
  );
}

export function Disclaimer({ kind = "ats" }: { kind?: "ats" | "match" }) {
  return (
    <p className="flex gap-2 rounded-xl border border-line bg-white p-4 text-sm leading-relaxed text-muted">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
      {kind === "ats"
        ? "This score is a DZHire compatibility assessment based on transparent checks of your CV's content and structure. It is not a guaranteed score from any specific ATS software — every employer configures their system differently."
        : "The job match score is an estimate of how relevant your CV is to this posting based on keywords and content. It is not a prediction of hiring success."}
    </p>
  );
}
