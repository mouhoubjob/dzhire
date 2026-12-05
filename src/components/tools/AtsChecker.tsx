"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, ClipboardPaste, FileUp, ScanSearch, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AtsReport } from "@/lib/ats/types";
import { saveAnalysis } from "@/lib/account-client";
import { useToast } from "@/components/ui/Toast";
import { AnalyzingState } from "./AnalyzingState";
import { AtsResults } from "./AtsResults";
import { FileDrop, type ParsedFile } from "./FileDrop";

export function AtsChecker() {
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [file, setFile] = useState<ParsedFile | null>(null);
  const [pasted, setPasted] = useState("");
  const [jd, setJd] = useState("");
  const [jdOpen, setJdOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AtsReport | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const toast = useToast();

  useEffect(() => {
    const fromBuilder = sessionStorage.getItem("dzhire.ats.import");
    if (fromBuilder) {
      sessionStorage.removeItem("dzhire.ats.import");
      setFile({ name: "CV from DZHire Builder", text: fromBuilder });
    }
  }, []);

  const cvText = mode === "upload" ? file?.text ?? "" : pasted;

  const analyze = async () => {
    setError(null);
    if (cvText.trim().split(/\s+/).length < 30) {
      setError(mode === "upload" ? "Upload your CV first." : "Paste your full CV text (at least 30 words).");
      return;
    }
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ cvText, jobDescription: jd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Analysis failed.");
      setReport(data);
      toast.success(`Analysis complete — your ATS score is ${data.score}/100`);
      const title = file?.name || cvText.split("\n").find((l) => l.trim())?.slice(0, 80) || "CV analysis";
      saveAnalysis({ kind: "ats", title, score: data.score, matchScore: data.keywords?.matchRate ?? null, report: data }).catch(() => {});
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setReport(null);
    setFile(null);
    setPasted("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-5xl">
      {!report && !loading && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="card p-5 sm:p-8">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-line sm:inline-grid" role="tablist" aria-label="How to add your CV">
            {[
              { k: "upload" as const, label: "Upload file", icon: FileUp },
              { k: "paste" as const, label: "Paste text", icon: ClipboardPaste },
            ].map((t) => (
              <button
                key={t.k}
                role="tab"
                aria-selected={mode === t.k}
                onClick={() => setMode(t.k)}
                className={`flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${
                  mode === t.k ? "bg-white text-forest shadow-soft" : "text-muted hover:text-ink"
                }`}
              >
                <t.icon className="h-4 w-4" /> {t.label}
              </button>
            ))}
          </div>

          {mode === "upload" ? (
            <FileDrop value={file} onParsed={setFile} onClear={() => setFile(null)} />
          ) : (
            <div>
              <label htmlFor="cv-paste" className="label">
                Your CV text
              </label>
              <textarea
                id="cv-paste"
                rows={12}
                className="input resize-y leading-relaxed"
                placeholder="Paste the full text of your CV here…"
                value={pasted}
                onChange={(e) => setPasted(e.target.value)}
              />
            </div>
          )}

          <div className="mt-5 rounded-xl border border-line">
            <button
              type="button"
              aria-expanded={jdOpen}
              onClick={() => setJdOpen((v) => !v)}
              className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left text-sm font-semibold text-ink"
            >
              <span>
                Add a job description <span className="font-normal text-muted">(optional — for a precise keyword match)</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${jdOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {jdOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="px-4 pb-4">
                    <textarea
                      aria-label="Job description"
                      rows={7}
                      className="input resize-y"
                      placeholder="Paste the job description here, including responsibilities, requirements, qualifications, and skills..."
                      value={jd}
                      onChange={(e) => setJd(e.target.value)}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <p className="flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-forest" /> Your file is processed securely and never stored or used for AI training.
            </p>
            <button type="button" className="btn-primary h-13 w-full px-8 text-base sm:w-auto" onClick={analyze} disabled={!cvText.trim()}>
              <ScanSearch className="h-5 w-5" /> Analyze My CV
            </button>
          </div>
        </motion.div>
      )}

      {loading && (
        <AnalyzingState
          steps={[
            "Reading your CV",
            "Checking contact details and section structure",
            "Evaluating your summary and experience",
            jd.trim() ? "Matching job description keywords" : "Analyzing skills and keywords",
            "Scoring formatting and readability",
            "Preparing your recommendations",
          ]}
        />
      )}

      <div ref={resultsRef} className="scroll-mt-24">
        {report && (
          <AtsResults
            report={report}
            onReset={reset}
            onOptimize={() =>
              sessionStorage.setItem(
                "dzhire.opt.import",
                JSON.stringify({ name: file?.name && mode === "upload" ? file.name : "CV from ATS Checker", text: cvText }),
              )
            }
          />
        )}
      </div>
    </div>
  );
}
