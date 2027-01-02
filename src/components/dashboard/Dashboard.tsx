"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Briefcase,
  FileDown,
  FileSearch,
  FileText,
  Loader2,
  LogOut,
  PenLine,
  ScanSearch,
  Trash2,
  Video,
  Wand2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AtsReport } from "@/lib/ats/types";
import type { CVData } from "@/lib/cv/types";
import { fileBaseName } from "@/lib/cv/format";
import { downloadBlob } from "@/lib/download";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { setActiveRemoteCv } from "@/lib/account-client";
import { useToast } from "@/components/ui/Toast";
import { scoreColor } from "@/components/ui/motion";
import { AtsResults } from "@/components/tools/AtsResults";
import { arCount, DATE_LOCALE, type Lang } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    confirmDel: "Delete this item permanently? This cannot be undone.",
    delFail: "Could not delete. Please try again.",
    deleted: "Deleted",
    dlFail: "Download failed.",
    confirmAccount: "Permanently delete your account, saved CVs and all analyses? This cannot be undone.",
    accountFail: "Could not delete your account.",
    quick: [
      ["Jobs", "Find and apply"],
      ["Video CV", "Your profile and applications"],
      ["CV Maker", "Write or edit"],
      ["ATS Score", "Score a CV"],
    ],
    dashboard: "Dashboard",
    welcome: (n: string) => (n ? `Welcome, ${n}` : "Welcome back"),
    workspace: "Your DZHire workspace",
    logout: "Log out",
    notConfigured: "Accounts aren't configured on this server yet, so history can't be saved. All tools still work as a guest. Setup steps are in DEPLOYMENT.md.",
    stats: ["CVs analyzed", "Latest ATS score", "Optimizations", "Saved CVs"],
    savedCvs: "Saved CVs",
    noCvsA: "No saved CVs yet. In the",
    builder: "CV Maker",
    noCvsB: ", click Save to store a CV here.",
    updated: (d: string) => `Updated ${d}`,
    edit: "Edit",
    del: (s: string) => `Delete ${s}`,
    history: "Analyses & optimizations",
    noHistory: "Your ATS checks and CV optimizations will appear here while you're logged in.",
    atsCheck: "ATS check",
    optRun: "Job optimization · match %",
    view: "View",
    privacy: "Privacy & data",
    privacyText: "Files you upload for analysis are never stored. Your saved CVs and results are private to your account. You can delete any item above, or delete your entire account and all its data.",
    deleteAccount: "Delete my account and data",
    report: "Analysis report",
    close: "Close",
    requests: (n: number) => `${n} new application${n === 1 ? "" : "s"}`,
    requestsText: "Candidates applied to your jobs. Watch their videos and answer them.",
    seeRequests: "See applications",
  },
  fr: {
    confirmDel: "Supprimer définitivement cet élément ? Cette action est irréversible.",
    delFail: "Suppression impossible. Veuillez réessayer.",
    deleted: "Supprimé",
    dlFail: "Le téléchargement a échoué.",
    confirmAccount: "Supprimer définitivement votre compte, vos CV enregistrés et toutes vos analyses ? Cette action est irréversible.",
    accountFail: "Impossible de supprimer votre compte.",
    quick: [
      ["Emplois", "Chercher et postuler"],
      ["CV vidéo", "Votre profil et vos candidatures"],
      ["Créateur de CV", "Rédiger ou modifier"],
      ["Score ATS", "Noter un CV"],
    ],
    dashboard: "Tableau de bord",
    welcome: (n: string) => (n ? `Bienvenue, ${n}` : "Bon retour"),
    workspace: "Votre espace DZHire",
    logout: "Déconnexion",
    notConfigured: "Les comptes ne sont pas encore configurés sur ce serveur : l'historique ne peut donc pas être enregistré. Tous les outils fonctionnent en mode invité. Les étapes de configuration figurent dans DEPLOYMENT.md.",
    stats: ["CV analysés", "Dernier score ATS", "Optimisations", "CV enregistrés"],
    savedCvs: "CV enregistrés",
    noCvsA: "Aucun CV enregistré pour l'instant. Dans le",
    builder: "Créateur de CV",
    noCvsB: ", cliquez sur Enregistrer pour conserver un CV ici.",
    updated: (d: string) => `Modifié le ${d}`,
    edit: "Modifier",
    del: (s: string) => `Supprimer ${s}`,
    history: "Analyses et optimisations",
    noHistory: "Vos vérifications ATS et optimisations de CV apparaîtront ici lorsque vous êtes connecté.",
    atsCheck: "Vérification ATS",
    optRun: "Optimisation pour une offre · correspondance %",
    view: "Voir",
    privacy: "Confidentialité et données",
    privacyText: "Les fichiers importés pour analyse ne sont jamais conservés. Vos CV enregistrés et vos résultats sont privés et liés à votre compte. Vous pouvez supprimer chaque élément ci-dessus, ou supprimer votre compte et toutes ses données.",
    deleteAccount: "Supprimer mon compte et mes données",
    report: "Rapport d'analyse",
    close: "Fermer",
    requests: (n: number) => `${n} nouvelle${n > 1 ? "s" : ""} candidature${n > 1 ? "s" : ""}`,
    requestsText: "Des candidats ont postulé à vos offres. Regardez leurs vidéos et répondez-leur.",
    seeRequests: "Voir les candidatures",
  },
  ar: {
    confirmDel: "هل تريد حذف هذا العنصر نهائيًا؟ لا يمكن التراجع عن ذلك.",
    delFail: "تعذّر الحذف. حاول مرة أخرى.",
    deleted: "تم الحذف",
    dlFail: "تعذّر التحميل.",
    confirmAccount: "هل تريد حذف حسابك وسيرك المحفوظة وكل نتائج التحليل نهائيًا؟ لا يمكن التراجع عن ذلك.",
    accountFail: "تعذّر حذف حسابك.",
    quick: [
      ["الوظائف", "تصفح الوظائف وقدّم"],
      ["السيرة بالفيديو", "ملفك وطلباتك"],
      ["إنشاء سيرة ذاتية", "اكتب سيرتك أو عدّلها"],
      ["تقييم السيرة الذاتية", "اعرف نتيجة سيرتك"],
    ],
    dashboard: "حسابي",
    welcome: (n: string) => (n ? `مرحبًا، ${n}` : "مرحبًا بعودتك"),
    workspace: "مساحتك على DZHire",
    logout: "تسجيل الخروج",
    notConfigured: "خدمة الحسابات غير مفعّلة على هذا الخادم بعد، لذلك لا يمكن حفظ نتائجك. تبقى كل الأدوات متاحة من دون حساب. خطوات الإعداد في DEPLOYMENT.md.",
    stats: ["سير ذاتية حُللت", "آخر نتيجة", "مرات التحسين", "سير محفوظة"],
    savedCvs: "السير المحفوظة",
    noCvsA: "لا توجد سير محفوظة بعد. افتح أداة",
    builder: "إنشاء سيرة ذاتية",
    noCvsB: " واضغط «حفظ» لتظهر سيرتك هنا.",
    updated: (d: string) => `آخر تعديل: ${d}`,
    edit: "تعديل",
    del: (s: string) => `حذف ${s}`,
    history: "نتائج التحليل والتحسين",
    noHistory: "تظهر هنا نتائج التقييم والتحسين التي تجريها وأنت داخل حسابك.",
    atsCheck: "تقييم السيرة",
    optRun: "تحسين لوظيفة · نسبة الملاءمة",
    view: "عرض",
    privacy: "الخصوصية والبيانات",
    privacyText: "لا نحتفظ أبدًا بالملفات التي ترفعها للتحليل. ولا يرى سيرك المحفوظة ونتائجك أحد غيرك. يمكنك حذف أي عنصر أعلاه، أو حذف حسابك وكل بياناته.",
    deleteAccount: "حذف حسابي وبياناتي",
    report: "تقرير التحليل",
    close: "إغلاق",
    requests: (n: number) => arCount(n, "طلب جديد واحد", "طلبان جديدان", "طلبات جديدة", "طلبًا جديدًا", "طلب جديد"),
    requestsText: "قدّم مترشحون طلباتهم لوظائفك. شاهد فيديوهاتهم وردّ عليهم.",
    seeRequests: "عرض الطلبات",
  },
};

export interface SavedCvRow {
  id: string;
  title: string;
  data: CVData;
  created_at: string;
  updated_at: string;
}
export interface AnalysisRow {
  id: string;
  kind: "ats" | "optimize";
  title: string;
  score: number | null;
  match_score: number | null;
  report: unknown;
  optimized_cv: CVData | null;
  created_at: string;
}

const fmtDate = (d: string, lang: Lang) => new Date(d).toLocaleDateString(DATE_LOCALE[lang], { day: "numeric", month: "short", year: "numeric" });

export function Dashboard({
  configured,
  user,
  cvs: initialCvs,
  analyses: initialAnalyses,
  newApplications = 0,
}: {
  configured: boolean;
  user: { email: string; name: string } | null;
  cvs: SavedCvRow[];
  analyses: AnalysisRow[];
  newApplications?: number;
}) {
  const [cvs, setCvs] = useState(initialCvs);
  const [analyses, setAnalyses] = useState(initialAnalyses);
  const [viewing, setViewing] = useState<AnalysisRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();
  const router = useRouter();
  const sb = getSupabaseBrowser();
  const t = useT(T);
  const fmt = (d: string) => fmtDate(d, t.lang);

  const atsRuns = analyses.filter((a) => a.kind === "ats");
  const opt = analyses.filter((a) => a.kind === "optimize");
  const latest = analyses.find((a) => a.score !== null);

  const openInEditor = (cv: CVData, remoteId: string | null) => {
    sessionStorage.setItem("dzhire.cv.import", JSON.stringify(cv));
    setActiveRemoteCv(remoteId);
    router.push(t.href("/cv-builder"));
  };

  const del = async (table: "saved_cvs" | "analyses", id: string) => {
    if (!sb || !confirm(t.confirmDel)) return;
    setBusy(id);
    const { error } = await sb.from(table).delete().eq("id", id);
    setBusy(null);
    if (error) return toast.error(t.delFail);
    if (table === "saved_cvs") {
      setCvs((s) => s.filter((x) => x.id !== id));
      if (localStorage.getItem("dzhire.cv.remoteId") === id) setActiveRemoteCv(null);
    } else setAnalyses((s) => s.filter((x) => x.id !== id));
    toast.success(t.deleted);
  };

  const download = async (cv: CVData, kind: "docx" | "pdf", id: string) => {
    setBusy(id + kind);
    try {
      if (kind === "docx") {
        const { cvToDocxBlob } = await import("@/lib/cv/docx");
        downloadBlob(await cvToDocxBlob(cv), `${fileBaseName(cv)}.docx`);
      } else {
        const { cvToPdfBlob } = await import("@/lib/cv/pdf");
        downloadBlob(await cvToPdfBlob(cv), `${fileBaseName(cv)}.pdf`);
      }
    } catch {
      toast.error(t.dlFail);
    } finally {
      setBusy(null);
    }
  };

  const signOut = async () => {
    await sb?.auth.signOut();
    setActiveRemoteCv(null);
    router.replace(t.href("/"));
    router.refresh();
  };

  const deleteAccount = async () => {
    if (!confirm(t.confirmAccount)) return;
    setBusy("account");
    const res = await fetch("/api/account/delete", { method: "POST", headers: { "x-dzhire-lang": t.lang } });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return toast.error(data.error || t.accountFail);
    localStorage.removeItem("dzhire.cv.v1");
    setActiveRemoteCv(null);
    router.replace(t.href("/?deleted=1"));
    router.refresh();
  };

  const quick = [
    { href: t.href("/jobs"), icon: Briefcase, title: t.quick[0][0], text: t.quick[0][1] },
    { href: t.href("/video-profile"), icon: Video, title: t.quick[1][0], text: t.quick[1][1] },
    { href: t.href("/cv-builder"), icon: PenLine, title: t.quick[2][0], text: t.quick[2][1] },
    { href: t.href("/ats-checker"), icon: FileSearch, title: t.quick[3][0], text: t.quick[3][1] },
  ];

  return (
    <section className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest">{t.dashboard}</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">
            {user ? t.welcome(user.name ? user.name.split(" ")[0] : "") : t.workspace}
          </h1>
          {user && <p className="mt-1 text-sm text-muted">{user.email}</p>}
        </div>
        {user && (
          <button type="button" className="btn-secondary" onClick={signOut}>
            <LogOut className="h-4 w-4" /> {t.logout}
          </button>
        )}
      </div>

      {!configured && (
        <p className="mt-6 rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-4 text-sm text-[#93370D]">
          {t.notConfigured}
        </p>
      )}

      {newApplications > 0 && (
        <Link
          href={t.href("/employers/jobs")}
          className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-fresh/50 bg-fresh-50 p-5 transition hover:border-forest"
        >
          <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest text-white">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1.5 -end-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[#F04438] px-1 text-xs font-bold">{newApplications}</span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-ink">{t.requests(newApplications)}</span>
            <span className="text-sm text-muted">{t.requestsText}</span>
          </span>
          <span className="btn-primary px-4 text-sm">{t.seeRequests}</span>
        </Link>
      )}

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t.stats[0], value: String(atsRuns.length + opt.length), icon: ScanSearch },
          { label: t.stats[1], value: latest?.score != null ? `${latest.score}/100` : "—", icon: BarChart3, color: latest?.score != null ? scoreColor(latest.score) : undefined },
          { label: t.stats[2], value: String(opt.length), icon: Wand2 },
          { label: t.stats[3], value: String(cvs.length), icon: FileText },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="card p-5">
            <s.icon className="h-5 w-5 text-forest" />
            <p className="mt-3 font-display text-3xl font-extrabold tabular-nums" style={{ color: s.color }}>
              {s.value}
            </p>
            <p className="text-sm text-muted">{s.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick access */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quick.map((q) => (
          <Link key={q.href} href={q.href} className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:border-fresh/50 hover:shadow-lift">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-fresh-50 text-forest transition group-hover:bg-forest group-hover:text-white">
              <q.icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-ink">{q.title}</span>
              <span className="text-sm text-muted">{q.text}</span>
            </span>
          </Link>
        ))}
      </div>

      {user && (
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Saved CVs */}
          <div>
            <h2 className="text-xl font-bold">{t.savedCvs}</h2>
            <div className="mt-4 space-y-3">
              {cvs.length === 0 && (
                <p className="card p-5 text-sm text-muted">
                  {t.noCvsA}{" "}
                  <Link href={t.href("/cv-builder")} className="text-forest underline">
                    {t.builder}
                  </Link>
                  {t.noCvsB}
                </p>
              )}
              {cvs.map((c) => (
                <div key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <FileText className="h-5 w-5 shrink-0 text-forest" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{c.title}</p>
                    <p className="text-xs text-muted">{t.updated(fmt(c.updated_at))}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <button className="btn-ghost px-3 text-xs" onClick={() => openInEditor(c.data, c.id)}>
                      <PenLine className="h-3.5 w-3.5" /> {t.edit}
                    </button>
                    <button className="btn-ghost px-3 text-xs" onClick={() => download(c.data, "docx", c.id)} disabled={!!busy}>
                      {busy === c.id + "docx" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />} Word
                    </button>
                    <button className="btn-ghost px-3 text-xs" onClick={() => download(c.data, "pdf", c.id)} disabled={!!busy}>
                      PDF
                    </button>
                    <button className="btn-ghost px-3 text-xs hover:text-danger" aria-label={t.del(c.title)} onClick={() => del("saved_cvs", c.id)} disabled={!!busy}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* History */}
          <div>
            <h2 className="text-xl font-bold">{t.history}</h2>
            <div className="mt-4 space-y-3">
              {analyses.length === 0 && (
                <p className="card p-5 text-sm text-muted">{t.noHistory}</p>
              )}
              {analyses.map((a) => (
                <div key={a.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display text-sm font-extrabold text-white"
                    style={{ background: scoreColor(a.match_score ?? a.score ?? 0) }}
                  >
                    {a.kind === "optimize" ? a.match_score ?? "–" : a.score ?? "–"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{a.title}</p>
                    <p className="text-xs text-muted">
                      {a.kind === "ats" ? t.atsCheck : t.optRun} · {fmt(a.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {a.kind === "ats" && (
                      <button className="btn-ghost px-3 text-xs" onClick={() => setViewing(a)}>
                        {t.view}
                      </button>
                    )}
                    {a.optimized_cv && (
                      <>
                        <button className="btn-ghost px-3 text-xs" onClick={() => openInEditor(a.optimized_cv!, null)}>
                          <PenLine className="h-3.5 w-3.5" /> {t.edit}
                        </button>
                        <button className="btn-ghost px-3 text-xs" onClick={() => download(a.optimized_cv!, "docx", a.id)} disabled={!!busy}>
                          <FileDown className="h-3.5 w-3.5" /> Word
                        </button>
                        <button className="btn-ghost px-3 text-xs" onClick={() => download(a.optimized_cv!, "pdf", a.id)} disabled={!!busy}>
                          PDF
                        </button>
                      </>
                    )}
                    <button className="btn-ghost px-3 text-xs hover:text-danger" aria-label={t.del(a.title)} onClick={() => del("analyses", a.id)} disabled={!!busy}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {user && (
        <div className="mt-14 rounded-2xl border border-[#F5C2BC] bg-white p-6">
          <h2 className="font-bold text-ink">{t.privacy}</h2>
          <p className="mt-1 text-sm text-muted">{t.privacyText}</p>
          <button type="button" className="btn mt-4 border border-[#F5C2BC] text-[#B42318] hover:bg-[#FEF3F2]" onClick={deleteAccount} disabled={busy === "account"}>
            {busy === "account" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} {t.deleteAccount}
          </button>
        </div>
      )}

      <AnimatePresence>
        {viewing && (
          <motion.div
            className="fixed inset-0 z-[80] overflow-y-auto bg-deep-900/50 p-4 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={t.report}
          >
            <div className="mx-auto max-w-5xl">
              <div className="mb-3 flex justify-end">
                <button className="btn bg-white text-ink" onClick={() => setViewing(null)}>
                  <X className="h-4 w-4" /> {t.close}
                </button>
              </div>
              <AtsResults report={viewing.report as AtsReport} onReset={() => { setViewing(null); router.push(t.href("/ats-checker")); }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
