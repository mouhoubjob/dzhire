"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  FileDown,
  FileText,
  Loader2,
  PartyPopper,
  PenLine,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { OptimizeResponse } from "@/lib/optimize-types";
import { fileBaseName } from "@/lib/cv/format";
import { downloadBlob } from "@/lib/download";
import { saveAnalysis } from "@/lib/account-client";
import { useToast } from "@/components/ui/Toast";
import { AnalyzingState } from "./AnalyzingState";
import { FileDrop, type ParsedFile } from "./FileDrop";
import { HighlightedCv } from "./HighlightedCv";
import { JobMatchReport, overallMatch } from "./JobMatchReport";

type Tab = "compare" | "report" | "changes";

export function CvOptimizer() {
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<OptimizeResponse | null>(null);
  const [tab, setTab] = useState<Tab>("compare");
  const [busy, setBusy] = useState<"docx" | "pdf" | null>(null);
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const router = useRouter();
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const incoming = sessionStorage.getItem("dzhire.opt.import");
    if (!incoming) return;
    sessionStorage.removeItem("dzhire.opt.import");
    try {
      const f = JSON.parse(incoming) as ParsedFile;
      if (f?.text) setFile({ name: f.name || "Your CV", text: f.text });
    } catch {}
  }, []);

  const jdWords = jd.trim().split(/\s+/).filter(Boolean).length;

  const run = async () => {
    setError(null);
    if (!file) return setError("Upload your current CV first.");
    if (jdWords < 15) return setError("Paste the full job description (at least 15 words).");
    setLoading(true);
    setRes(null);
    try {
      const r = await fetch("/api/optimize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cvText: file.text, jobDescription: jd }),
      });
      const data = (await r.json()) as OptimizeResponse & { error?: string };
      if (!r.ok) throw new Error(data.error || "Optimization failed.");
      setRes(data);
      setTab(data.optimizedCv ? "compare" : "report");
      if (data.optimizedCv) toast.success("Your optimized CV is ready");
      saveAnalysis({
        kind: "optimize",
        title: data.optimization?.targetRole ? `Optimized for ${data.optimization.targetRole}` : `Job match — ${file.name}`,
        score: data.after?.score ?? data.before.score,
        matchScore: overallMatch(data),
        report: { before: data.before, after: data.after, keywordsAfter: data.keywordsAfter, optimization: data.optimization },
        optimizedCv: data.optimizedCv ?? null,
      }).catch(() => {});
      setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const cv = res?.optimizedCv;

  const exportDocx = async () => {
    if (!cv) return;
    setBusy("docx");
    try {
      const { cvToDocxBlob } = await import("@/lib/cv/docx");
      downloadBlob(await cvToDocxBlob(cv), `${fileBaseName(cv)}_optimized.docx`);
      toast.success("Optimized CV downloaded as Word");
    } catch {
      toast.error("Could not create the Word file.");
    } finally {
      setBusy(null);
    }
  };
  const exportPdf = async () => {
    if (!cv) return;
    setBusy("pdf");
    try {
      const { cvToPdfBlob } = await import("@/lib/cv/pdf");
      downloadBlob(await cvToPdfBlob(cv), `${fileBaseName(cv)}_optimized.pdf`);
      toast.success("Optimized CV downloaded as PDF");
    } catch {
      toast.error("Could not create the PDF.");
    } finally {
      setBusy(null);
    }
  };
  const editOnline = () => {
    if (!cv) return;
    sessionStorage.setItem("dzhire.cv.import", JSON.stringify(cv));
    router.push("/cv-builder");
  };
  const copySummary = async () => {
    if (!cv?.summary) return;
    await navigator.clipboard.writeText(cv.summary);
    setCopied(true);
    toast.success("Professional summary copied");
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading)
    return (
      <AnalyzingState
        steps={[
          "Extracting your CV",
          "Analyzing the job description",
          "Identifying required skills and keywords",
          "Comparing the role with your experience",
          "Rewriting your summary and achievements",
          "Checking that every fact comes from your CV",
        ]}
      />
    );

  if (res)
    return (
      <div ref={top} className="scroll-mt-24 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-forest to-deep p-6 text-white shadow-lift sm:p-10"
        >
          <div className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-fresh/30 blur-3xl" />
          {cv ? (
            <div className="relative">
              <p className="flex items-center gap-2 text-sm font-semibold tracking-wide text-fresh uppercase">
                <PartyPopper className="h-4 w-4" /> Done
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">Your Optimized CV Is Ready!</h2>
              <p className="mt-3 max-w-2xl text-white/75">
                Job match {overallMatch(res)}% · keyword coverage {res.before.keywords?.matchRate ?? 0}% → {res.keywordsAfter?.matchRate ?? 0}% · ATS
                score {res.before.score} → {res.after?.score ?? res.before.score}
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                <button type="button" onClick={exportDocx} disabled={busy !== null} className="btn h-12 bg-white px-6 text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                  {busy === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Download My Optimized CV
                </button>
                <button type="button" onClick={exportPdf} disabled={busy !== null} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} PDF
                </button>
                <button type="button" onClick={editOnline} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  <PenLine className="h-4 w-4" /> Edit online
                </button>
                <button type="button" onClick={copySummary} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} Copy summary
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <h2 className="text-3xl font-extrabold text-white">Your job match report</h2>
              <p className="mt-3 max-w-2xl text-white/80">
                {res.aiError ||
                  (!res.aiAvailable
                    ? "AI rewriting isn't enabled on this server yet, so here is your full keyword and job match analysis. Use the missing keywords and recommendations to tailor your CV."
                    : "")}
              </p>
            </div>
          )}
        </motion.div>

        {cv && (
          <div className="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-line" role="tablist">
            {(
              [
                ["compare", "Original vs AI-Optimized"],
                ["report", "Keyword & match report"],
                ["changes", "Optimization report"],
              ] as [Tab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={`min-h-11 flex-1 cursor-pointer rounded-lg px-4 text-sm font-semibold whitespace-nowrap transition ${
                  tab === k ? "bg-forest text-white" : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {cv && tab === "compare" && res.originalCv && (
          <div>
            <p className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-sm border-l-[3px] border-fresh bg-fresh-50" /> Rewritten line
              </span>
              <span className="inline-flex items-center gap-1.5">
                <mark className="rounded bg-fresh/25 px-1 font-semibold text-forest">keyword</mark> Job keyword
              </span>
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-6">
                <p className="mb-4 text-xs font-bold tracking-wider text-grey uppercase">Original CV</p>
                <HighlightedCv cv={res.originalCv} keywords={res.before.keywords?.matched ?? []} />
              </div>
              <div className="card p-6 ring-2 ring-fresh/40">
                <p className="mb-4 flex items-center gap-1.5 text-xs font-bold tracking-wider text-forest uppercase">
                  <Sparkles className="h-3.5 w-3.5" /> AI-Optimized CV
                </p>
                <HighlightedCv cv={cv} compareTo={res.originalCv} keywords={res.keywordsAfter?.matched ?? []} />
              </div>
            </div>
          </div>
        )}

        {(tab === "report" || !cv) && <JobMatchReport r={res} />}

        {cv && tab === "changes" && res.optimization && (
          <div className="card p-6 sm:p-8">
            <h3 className="text-xl font-bold">What we changed and why</h3>
            {res.optimization.addedKeywords.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-sm text-muted">Keywords worked in:</span>
                {res.optimization.addedKeywords.map((k) => (
                  <span key={k} className="rounded-lg bg-fresh-100 px-2 py-0.5 text-sm font-medium text-forest">
                    {k}
                  </span>
                ))}
              </div>
            )}
            <div className="mt-6 space-y-4">
              {res.optimization.changes.map((c, i) => (
                <div key={i} className="rounded-xl border border-line p-4">
                  <p className="text-xs font-bold tracking-wider text-forest uppercase">{c.section}</p>
                  <div className="mt-2 grid gap-3 md:grid-cols-2">
                    <p className="text-sm text-muted line-through decoration-[#D1533F]/40">{c.original || "—"}</p>
                    <p className="text-sm font-medium text-ink">{c.improved}</p>
                  </div>
                  <p className="mt-2 text-xs text-muted">Why: {c.reason}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-start gap-2 rounded-xl bg-fresh-50 p-4 text-sm text-ink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              DZHire never adds jobs, dates, qualifications or skills you didn&apos;t list. Replace any [placeholder] with your real figures before
              sending your CV.
            </p>
          </div>
        )}

        <div className="flex justify-center">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setRes(null);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Optimize for another job <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card flex flex-col p-6 sm:p-7">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-forest font-display text-sm font-bold text-white">1</span>
            <div>
              <h2 className="text-lg font-bold">Your Current CV</h2>
              <p className="text-sm text-muted">Upload your existing resume.</p>
            </div>
          </div>
          <div className="flex-1">
            <FileDrop value={file} onParsed={setFile} onClear={() => setFile(null)} compact />
          </div>
        </div>
        <div className="card flex flex-col p-6 sm:p-7">
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-forest font-display text-sm font-bold text-white">2</span>
            <div>
              <h2 className="text-lg font-bold">
                <label htmlFor="jd">Target Job Description</label>
              </h2>
              <p className="text-sm text-muted">Paste the job description of the position you want to apply for.</p>
            </div>
          </div>
          <textarea
            id="jd"
            className="input min-h-56 flex-1 resize-y leading-relaxed"
            placeholder="Paste the job description here, including responsibilities, requirements, qualifications, and skills..."
            value={jd}
            onChange={(e) => setJd(e.target.value)}
          />
          <p className="mt-2 text-right text-xs text-muted">{jdWords} words</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <button type="button" onClick={run} className="btn-primary h-14 px-9 text-base">
          <Wand2 className="h-5 w-5" /> Optimize My CV With AI
        </button>
        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 text-forest" /> The AI only improves what&apos;s in your CV — it never invents experience.
        </p>
      </div>
    </div>
  );
}
