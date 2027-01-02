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
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    fromBuilder: "CV from DZHire Builder",
    fromChecker: "CV from ATS Checker",
    uploadFirst: "Upload your CV first.",
    pasteMore: "Paste your full CV text (at least 30 words).",
    failed: "Analysis failed.",
    done: (n: number) => `Analysis complete — your ATS score is ${n}/100`,
    analysisTitle: "CV analysis",
    generic: "Something went wrong. Please try again.",
    how: "How to add your CV",
    upload: "Upload file",
    paste: "Paste text",
    yourText: "Your CV text",
    pastePh: "Paste the full text of your CV here…",
    addJd: "Add a job description",
    addJdHint: "(optional — for a precise keyword match)",
    jd: "Job description",
    jdPh: "Paste the job description here, including responsibilities, requirements, qualifications, and skills...",
    secure: "Your file is processed securely and never stored or used for AI training.",
    analyze: "Analyze My CV",
    steps: (jd: boolean) => [
      "Reading your CV",
      "Checking contact details and section structure",
      "Evaluating your summary and experience",
      jd ? "Matching job description keywords" : "Analyzing skills and keywords",
      "Scoring formatting and readability",
      "Preparing your recommendations",
    ],
  },
  fr: {
    fromBuilder: "CV du créateur DZHire",
    fromChecker: "CV du vérificateur ATS",
    uploadFirst: "Importez d'abord votre CV.",
    pasteMore: "Collez le texte complet de votre CV (au moins 30 mots).",
    failed: "L'analyse a échoué.",
    done: (n: number) => `Analyse terminée — votre score ATS est de ${n}/100`,
    analysisTitle: "Analyse de CV",
    generic: "Une erreur est survenue. Veuillez réessayer.",
    how: "Comment ajouter votre CV",
    upload: "Importer un fichier",
    paste: "Coller le texte",
    yourText: "Texte de votre CV",
    pastePh: "Collez ici le texte complet de votre CV…",
    addJd: "Ajouter une offre d'emploi",
    addJdHint: "(facultatif — pour une correspondance précise des mots-clés)",
    jd: "Offre d'emploi",
    jdPh: "Collez ici l'offre d'emploi, avec les missions, exigences, qualifications et compétences...",
    secure: "Votre fichier est traité de façon sécurisée, n'est jamais conservé et n'est jamais utilisé pour entraîner une IA.",
    analyze: "Analyser mon CV",
    steps: (jd: boolean) => [
      "Lecture de votre CV",
      "Vérification des coordonnées et de la structure",
      "Évaluation du profil et de l'expérience",
      jd ? "Comparaison avec les mots-clés de l'offre" : "Analyse des compétences et des mots-clés",
      "Notation de la mise en forme et de la lisibilité",
      "Préparation de vos recommandations",
    ],
  },
  ar: {
    fromBuilder: "سيرة من أداة DZHire",
    fromChecker: "سيرة من أداة التقييم",
    uploadFirst: "ارفع سيرتك الذاتية أولًا.",
    pasteMore: "الصق النص الكامل لسيرتك الذاتية (30 كلمة على الأقل).",
    failed: "تعذّر التحليل.",
    done: (n: number) => `انتهى التحليل: نتيجتك ${n} من 100`,
    analysisTitle: "تحليل السيرة الذاتية",
    generic: "حدث خطأ. حاول مرة أخرى.",
    how: "طريقة إضافة سيرتك الذاتية",
    upload: "رفع ملف",
    paste: "لصق النص",
    yourText: "نص سيرتك الذاتية",
    pastePh: "الصق هنا النص الكامل لسيرتك الذاتية…",
    addJd: "أضف إعلان الوظيفة",
    addJdHint: "(اختياري، لمقارنة دقيقة للكلمات المفتاحية)",
    jd: "إعلان الوظيفة",
    jdPh: "الصق هنا إعلان الوظيفة كاملًا: المهام والشروط والمؤهلات والمهارات المطلوبة…",
    secure: "يُعالج ملفك بأمان، ولا نحتفظ به ولا نستعمله لتدريب الذكاء الاصطناعي.",
    analyze: "حلّل سيرتي الذاتية",
    steps: (jd: boolean) => [
      "قراءة سيرتك الذاتية",
      "فحص معلومات الاتصال وترتيب الأقسام",
      "تقييم الملخص والخبرة",
      jd ? "مقارنة الكلمات المفتاحية مع إعلان الوظيفة" : "تحليل المهارات والكلمات المفتاحية",
      "تقييم التنسيق وسهولة القراءة",
      "إعداد التوصيات",
    ],
  },
};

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
  const t = useT(T);

  useEffect(() => {
    const fromBuilder = sessionStorage.getItem("dzhire.ats.import");
    if (fromBuilder) {
      sessionStorage.removeItem("dzhire.ats.import");
      setFile({ name: t.fromBuilder, text: fromBuilder });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cvText = mode === "upload" ? file?.text ?? "" : pasted;

  const analyze = async () => {
    setError(null);
    if (cvText.trim().split(/\s+/).length < 30) {
      setError(mode === "upload" ? t.uploadFirst : t.pasteMore);
      return;
    }
    setLoading(true);
    setReport(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
        body: JSON.stringify({ cvText, jobDescription: jd }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.failed);
      setReport(data);
      toast.success(t.done(data.score));
      const title = file?.name || cvText.split("\n").find((l) => l.trim())?.slice(0, 80) || t.analysisTitle;
      saveAnalysis({ kind: "ats", title, score: data.score, matchScore: data.keywords?.matchRate ?? null, report: data }).catch(() => {});
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.generic);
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
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-line sm:inline-grid" role="tablist" aria-label={t.how}>
            {[
              { k: "upload" as const, label: t.upload, icon: FileUp },
              { k: "paste" as const, label: t.paste, icon: ClipboardPaste },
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
                {t.yourText}
              </label>
              <textarea
                id="cv-paste"
                rows={12}
                className="input resize-y leading-relaxed"
                placeholder={t.pastePh}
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
              className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 px-4 text-start text-sm font-semibold text-ink"
            >
              <span>
                {t.addJd} <span className="font-normal text-muted">{t.addJdHint}</span>
              </span>
              <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${jdOpen ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {jdOpen && (
                <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                  <div className="px-4 pb-4">
                    <textarea
                      aria-label={t.jd}
                      rows={7}
                      className="input resize-y"
                      placeholder={t.jdPh}
                      value={jd}
            dir={jd ? "auto" : undefined}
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
              <ShieldCheck className="h-4 w-4 shrink-0 text-forest" /> {t.secure}
            </p>
            <button type="button" className="btn-primary h-13 w-full px-8 text-base sm:w-auto" onClick={analyze} disabled={!cvText.trim()}>
              <ScanSearch className="h-5 w-5" /> {t.analyze}
            </button>
          </div>
        </motion.div>
      )}

      {loading && (
        <AnalyzingState
          steps={t.steps(!!jd.trim())}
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
                JSON.stringify({ name: file?.name && mode === "upload" ? file.name : t.fromChecker, text: cvText }),
              )
            }
          />
        )}
      </div>
    </div>
  );
}
