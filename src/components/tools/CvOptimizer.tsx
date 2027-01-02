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
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    yourCv: "Your CV",
    uploadFirst: "Upload your current CV first.",
    jdMore: "Paste the full job description (at least 15 words).",
    failed: "Optimization failed.",
    ready: "Your optimized CV is ready",
    optimizedFor: (r: string) => `Optimized for ${r}`,
    matchFor: (n: string) => `Job match — ${n}`,
    generic: "Something went wrong. Please try again.",
    wordOk: "Optimized CV downloaded as Word",
    wordFail: "Could not create the Word file.",
    pdfOk: "Optimized CV downloaded as PDF",
    pdfFail: "Could not create the PDF.",
    copied: "Professional summary copied",
    steps: [
      "Extracting your CV",
      "Analyzing the job description",
      "Identifying required skills and keywords",
      "Comparing the role with your experience",
      "Rewriting your summary and achievements",
      "Checking that every fact comes from your CV",
    ],
    done: "Done",
    readyTitle: "Your Optimized CV Is Ready!",
    stats: (m: number, k1: number, k2: number, a1: number, a2: number) =>
      `Job match ${m}% · keyword coverage ${k1}% → ${k2}% · ATS score ${a1} → ${a2}`,
    download: "Download My Optimized CV",
    edit: "Edit online",
    copy: "Copy summary",
    reportTitle: "Your job match report",
    noAi: "AI rewriting isn't enabled on this server yet, so here is your full keyword and job match analysis. Use the missing keywords and recommendations to tailor your CV.",
    tabs: { compare: "Original vs AI-Optimized", report: "Keyword & match report", changes: "Optimization report" },
    rewritten: "Rewritten line",
    keyword: "keyword",
    jobKeyword: "Job keyword",
    original: "Original CV",
    optimized: "AI-Optimized CV",
    changed: "What we changed and why",
    workedIn: "Keywords worked in:",
    why: "Why:",
    never: "DZHire never adds jobs, dates, qualifications or skills you didn't list. Replace any [placeholder] with your real figures before sending your CV.",
    another: "Optimize for another job",
    step1: "Your Current CV",
    step1Lead: "Upload your existing resume.",
    step2: "Target Job Description",
    step2Lead: "Paste the job description of the position you want to apply for.",
    jdPh: "Paste the job description here, including responsibilities, requirements, qualifications, and skills...",
    words: (n: number) => `${n} words`,
    run: "Optimize My CV With AI",
    honest: "The AI only improves what's in your CV — it never invents experience.",
    suffix: "_optimized",
  },
  fr: {
    yourCv: "Votre CV",
    uploadFirst: "Importez d'abord votre CV actuel.",
    jdMore: "Collez l'offre d'emploi complète (au moins 15 mots).",
    failed: "L'optimisation a échoué.",
    ready: "Votre CV optimisé est prêt",
    optimizedFor: (r: string) => `Optimisé pour ${r}`,
    matchFor: (n: string) => `Correspondance — ${n}`,
    generic: "Une erreur est survenue. Veuillez réessayer.",
    wordOk: "CV optimisé téléchargé en Word",
    wordFail: "Impossible de créer le fichier Word.",
    pdfOk: "CV optimisé téléchargé en PDF",
    pdfFail: "Impossible de créer le PDF.",
    copied: "Profil professionnel copié",
    steps: [
      "Extraction de votre CV",
      "Analyse de l'offre d'emploi",
      "Identification des compétences et mots-clés requis",
      "Comparaison du poste avec votre expérience",
      "Reformulation de votre profil et de vos réalisations",
      "Vérification que chaque information provient de votre CV",
    ],
    done: "Terminé",
    readyTitle: "Votre CV optimisé est prêt !",
    stats: (m: number, k1: number, k2: number, a1: number, a2: number) =>
      `Correspondance ${m} % · couverture des mots-clés ${k1} % → ${k2} % · score ATS ${a1} → ${a2}`,
    download: "Télécharger mon CV optimisé",
    edit: "Modifier en ligne",
    copy: "Copier le profil",
    reportTitle: "Votre rapport de correspondance",
    noAi: "La reformulation par IA n'est pas encore activée sur ce serveur : voici donc votre analyse complète des mots-clés et de la correspondance avec l'offre. Utilisez les mots-clés manquants et les recommandations pour adapter votre CV.",
    tabs: { compare: "Original vs optimisé par l'IA", report: "Mots-clés et correspondance", changes: "Rapport d'optimisation" },
    rewritten: "Ligne reformulée",
    keyword: "mot-clé",
    jobKeyword: "Mot-clé de l'offre",
    original: "CV original",
    optimized: "CV optimisé par l'IA",
    changed: "Ce que nous avons modifié et pourquoi",
    workedIn: "Mots-clés intégrés :",
    why: "Pourquoi :",
    never: "DZHire n'ajoute jamais de postes, de dates, de diplômes ou de compétences que vous n'avez pas indiqués. Remplacez chaque [emplacement] par vos vrais chiffres avant d'envoyer votre CV.",
    another: "Optimiser pour une autre offre",
    step1: "Votre CV actuel",
    step1Lead: "Importez votre CV existant.",
    step2: "Offre d'emploi visée",
    step2Lead: "Collez l'offre d'emploi du poste auquel vous voulez postuler.",
    jdPh: "Collez ici l'offre d'emploi, avec les missions, exigences, qualifications et compétences...",
    words: (n: number) => `${n} mots`,
    run: "Optimiser mon CV avec l'IA",
    honest: "L'IA améliore uniquement le contenu de votre CV — elle n'invente jamais d'expérience.",
    suffix: "_optimise",
  },
  ar: {
    yourCv: "سيرتك الذاتية",
    uploadFirst: "ارفع سيرتك الذاتية الحالية أولًا.",
    jdMore: "الصق إعلان الوظيفة كاملًا (15 كلمة على الأقل).",
    failed: "تعذّر تحسين السيرة.",
    ready: "سيرتك المحسّنة جاهزة",
    optimizedFor: (r: string) => `محسّنة لوظيفة: ${r}`,
    matchFor: (n: string) => `مدى الملاءمة: ${n}`,
    generic: "حدث خطأ. حاول مرة أخرى.",
    wordOk: "حُمّلت السيرة المحسّنة بصيغة Word",
    wordFail: "تعذّر إنشاء ملف Word.",
    pdfOk: "حُمّلت السيرة المحسّنة بصيغة PDF",
    pdfFail: "تعذّر إنشاء ملف PDF.",
    copied: "نُسخ الملخص المهني",
    steps: [
      "قراءة سيرتك الذاتية",
      "تحليل إعلان الوظيفة",
      "تحديد المهارات والكلمات المفتاحية المطلوبة",
      "مقارنة الوظيفة بخبرتك",
      "إعادة صياغة الملخص والإنجازات",
      "التأكد من أن كل معلومة مأخوذة من سيرتك",
    ],
    done: "انتهى",
    readyTitle: "سيرتك المحسّنة جاهزة!",
    stats: (m: number, k1: number, k2: number, a1: number, a2: number) =>
      `مدى الملاءمة ${m}% · الكلمات المفتاحية من ${k1}% إلى ${k2}% · تقييم السيرة من ${a1} إلى ${a2}`,
    download: "حمّل سيرتي المحسّنة",
    edit: "عدّلها هنا",
    copy: "انسخ الملخص",
    reportTitle: "تقرير الملاءمة مع الوظيفة",
    noAi: "خدمة إعادة الصياغة بالذكاء الاصطناعي غير مفعّلة حاليًا، وهذا تحليل كامل للكلمات المفتاحية ومدى ملاءمة سيرتك للوظيفة. استعن بالكلمات الناقصة والتوصيات لتعديل سيرتك.",
    tabs: { compare: "قبل التحسين وبعده", report: "الكلمات المفتاحية والملاءمة", changes: "ما الذي تغيّر" },
    rewritten: "سطر أُعيدت صياغته",
    keyword: "كلمة مفتاحية",
    jobKeyword: "كلمة من إعلان الوظيفة",
    original: "السيرة الأصلية",
    optimized: "السيرة المحسّنة",
    changed: "ما غيّرناه وسبب ذلك",
    workedIn: "كلمات مفتاحية أُدرجت:",
    why: "السبب:",
    never: "لا يضيف DZHire أبدًا وظائف أو تواريخ أو شهادات أو مهارات لم تذكرها. ضع أرقامك الحقيقية مكان كل [خانة بين قوسين] قبل إرسال سيرتك.",
    another: "حسّنها لوظيفة أخرى",
    step1: "سيرتك الحالية",
    step1Lead: "ارفع سيرتك الذاتية.",
    step2: "إعلان الوظيفة",
    step2Lead: "الصق إعلان الوظيفة التي تريد التقدم إليها.",
    jdPh: "الصق هنا إعلان الوظيفة كاملًا: المهام والشروط والمؤهلات والمهارات المطلوبة…",
    words: (n: number) => `عدد الكلمات: ${n}`,
    run: "حسّن سيرتي بالذكاء الاصطناعي",
    honest: "يحسّن الذكاء الاصطناعي ما هو موجود في سيرتك فقط، ولا يختلق أي خبرة.",
    suffix: "_optimized",
  },
};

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
  const t = useT(T);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Job ad handed over by a job page
    const job = sessionStorage.getItem("dzhire.opt.job");
    if (job) {
      sessionStorage.removeItem("dzhire.opt.job");
      setJd(job);
    }
    const incoming = sessionStorage.getItem("dzhire.opt.import");
    if (!incoming) return;
    sessionStorage.removeItem("dzhire.opt.import");
    try {
      const f = JSON.parse(incoming) as ParsedFile;
      if (f?.text) setFile({ name: f.name || t.yourCv, text: f.text });
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const jdWords = jd.trim().split(/\s+/).filter(Boolean).length;

  const run = async () => {
    setError(null);
    if (!file) return setError(t.uploadFirst);
    if (jdWords < 15) return setError(t.jdMore);
    setLoading(true);
    setRes(null);
    try {
      const r = await fetch("/api/optimize", {
        method: "POST",
        headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
        body: JSON.stringify({ cvText: file.text, jobDescription: jd }),
      });
      const data = (await r.json()) as OptimizeResponse & { error?: string };
      if (!r.ok) throw new Error(data.error || t.failed);
      setRes(data);
      setTab(data.optimizedCv ? "compare" : "report");
      if (data.optimizedCv) toast.success(t.ready);
      saveAnalysis({
        kind: "optimize",
        title: data.optimization?.targetRole ? t.optimizedFor(data.optimization.targetRole) : t.matchFor(file.name),
        score: data.after?.score ?? data.before.score,
        matchScore: overallMatch(data),
        report: { before: data.before, after: data.after, keywordsAfter: data.keywordsAfter, optimization: data.optimization },
        optimizedCv: data.optimizedCv ?? null,
      }).catch(() => {});
      setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.generic);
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
      downloadBlob(await cvToDocxBlob(cv), `${fileBaseName(cv)}${t.suffix}.docx`);
      toast.success(t.wordOk);
    } catch {
      toast.error(t.wordFail);
    } finally {
      setBusy(null);
    }
  };
  const exportPdf = async () => {
    if (!cv) return;
    setBusy("pdf");
    try {
      const { cvToPdfBlob } = await import("@/lib/cv/pdf");
      downloadBlob(await cvToPdfBlob(cv), `${fileBaseName(cv)}${t.suffix}.pdf`);
      toast.success(t.pdfOk);
    } catch {
      toast.error(t.pdfFail);
    } finally {
      setBusy(null);
    }
  };
  const editOnline = () => {
    if (!cv) return;
    sessionStorage.setItem("dzhire.cv.import", JSON.stringify(cv));
    router.push(t.href("/cv-builder"));
  };
  const copySummary = async () => {
    if (!cv?.summary) return;
    await navigator.clipboard.writeText(cv.summary);
    setCopied(true);
    toast.success(t.copied);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading)
    return (
      <AnalyzingState
        steps={t.steps}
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
                <PartyPopper className="h-4 w-4" /> {t.done}
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-4xl">{t.readyTitle}</h2>
              <p className="mt-3 max-w-2xl text-white/75">
                {t.stats(
                  overallMatch(res),
                  res.before.keywords?.matchRate ?? 0,
                  res.keywordsAfter?.matchRate ?? 0,
                  res.before.score,
                  res.after?.score ?? res.before.score,
                )}
              </p>
              <div className="mt-7 flex flex-wrap gap-2">
                <button type="button" onClick={exportDocx} disabled={busy !== null} className="btn h-12 bg-white px-6 text-forest hover:-translate-y-0.5 hover:bg-fresh-50">
                  {busy === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} {t.download}
                </button>
                <button type="button" onClick={exportPdf} disabled={busy !== null} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} PDF
                </button>
                <button type="button" onClick={editOnline} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  <PenLine className="h-4 w-4" /> {t.edit}
                </button>
                <button type="button" onClick={copySummary} className="btn h-12 border border-white/25 px-5 text-white hover:bg-white/10">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {t.copy}
                </button>
              </div>
            </div>
          ) : (
            <div className="relative">
              <h2 className="text-3xl font-extrabold text-white">{t.reportTitle}</h2>
              <p className="mt-3 max-w-2xl text-white/80">
                {res.aiError ||
                  (!res.aiAvailable
                    ? t.noAi
                    : "")}
              </p>
            </div>
          )}
        </motion.div>

        {cv && (
          <div className="flex gap-1 overflow-x-auto rounded-xl bg-white p-1 ring-1 ring-line" role="tablist">
            {(
              [
                ["compare", t.tabs.compare],
                ["report", t.tabs.report],
                ["changes", t.tabs.changes],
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
                <span className="h-3 w-3 rounded-sm border-s-[3px] border-fresh bg-fresh-50" /> {t.rewritten}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <mark className="rounded bg-fresh/25 px-1 font-semibold text-forest">{t.keyword}</mark> {t.jobKeyword}
              </span>
            </p>
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="card p-6">
                <p className="mb-4 text-xs font-bold tracking-wider text-grey uppercase">{t.original}</p>
                <HighlightedCv cv={res.originalCv} keywords={res.before.keywords?.matched ?? []} />
              </div>
              <div className="card p-6 ring-2 ring-fresh/40">
                <p className="mb-4 flex items-center gap-1.5 text-xs font-bold tracking-wider text-forest uppercase">
                  <Sparkles className="h-3.5 w-3.5" /> {t.optimized}
                </p>
                <HighlightedCv cv={cv} compareTo={res.originalCv} keywords={res.keywordsAfter?.matched ?? []} />
              </div>
            </div>
          </div>
        )}

        {(tab === "report" || !cv) && <JobMatchReport r={res} />}

        {cv && tab === "changes" && res.optimization && (
          <div className="card p-6 sm:p-8">
            <h3 className="text-xl font-bold">{t.changed}</h3>
            {res.optimization.addedKeywords.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="text-sm text-muted">{t.workedIn}</span>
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
                  <p className="mt-2 text-xs text-muted">{t.why} {c.reason}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 flex items-start gap-2 rounded-xl bg-fresh-50 p-4 text-sm text-ink">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              {t.never}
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
            {t.another} <ArrowRight className="h-4 w-4" />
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
              <h2 className="text-lg font-bold">{t.step1}</h2>
              <p className="text-sm text-muted">{t.step1Lead}</p>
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
                <label htmlFor="jd">{t.step2}</label>
              </h2>
              <p className="text-sm text-muted">{t.step2Lead}</p>
            </div>
          </div>
          <textarea
            id="jd"
            className="input min-h-56 flex-1 resize-y leading-relaxed"
            placeholder={t.jdPh}
            value={jd}
            dir={jd ? "auto" : undefined}
            onChange={(e) => setJd(e.target.value)}
          />
          <p className="mt-2 text-end text-xs text-muted">{t.words(jdWords)}</p>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col items-center gap-3">
        <button type="button" onClick={run} className="btn-primary h-14 px-9 text-base">
          <Wand2 className="h-5 w-5" /> {t.run}
        </button>
        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-forest" /> {t.honest}
        </p>
      </div>
    </div>
  );
}
