"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  FileDown,
  FileSearch,
  FileText,
  Loader2,
  LogOut,
  PenLine,
  ScanSearch,
  Trash2,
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

const fmt = (d: string) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export function Dashboard({
  configured,
  user,
  cvs: initialCvs,
  analyses: initialAnalyses,
}: {
  configured: boolean;
  user: { email: string; name: string } | null;
  cvs: SavedCvRow[];
  analyses: AnalysisRow[];
}) {
  const [cvs, setCvs] = useState(initialCvs);
  const [analyses, setAnalyses] = useState(initialAnalyses);
  const [viewing, setViewing] = useState<AnalysisRow | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const toast = useToast();
  const router = useRouter();
  const sb = getSupabaseBrowser();

  const atsRuns = analyses.filter((a) => a.kind === "ats");
  const opt = analyses.filter((a) => a.kind === "optimize");
  const latest = analyses.find((a) => a.score !== null);

  const openInEditor = (cv: CVData, remoteId: string | null) => {
    sessionStorage.setItem("dzhire.cv.import", JSON.stringify(cv));
    setActiveRemoteCv(remoteId);
    router.push("/cv-builder");
  };

  const del = async (table: "saved_cvs" | "analyses", id: string) => {
    if (!sb || !confirm("Delete this item permanently? This cannot be undone.")) return;
    setBusy(id);
    const { error } = await sb.from(table).delete().eq("id", id);
    setBusy(null);
    if (error) return toast.error("Could not delete. Please try again.");
    if (table === "saved_cvs") {
      setCvs((s) => s.filter((x) => x.id !== id));
      if (localStorage.getItem("dzhire.cv.remoteId") === id) setActiveRemoteCv(null);
    } else setAnalyses((s) => s.filter((x) => x.id !== id));
    toast.success("Deleted");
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
      toast.error("Download failed.");
    } finally {
      setBusy(null);
    }
  };

  const signOut = async () => {
    await sb?.auth.signOut();
    setActiveRemoteCv(null);
    router.replace("/");
    router.refresh();
  };

  const deleteAccount = async () => {
    if (!confirm("Permanently delete your account, saved CVs and all analyses? This cannot be undone.")) return;
    setBusy("account");
    const res = await fetch("/api/account/delete", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (!res.ok) return toast.error(data.error || "Could not delete your account.");
    localStorage.removeItem("dzhire.cv.v1");
    setActiveRemoteCv(null);
    router.replace("/?deleted=1");
    router.refresh();
  };

  const quick = [
    { href: "/ats-checker", icon: FileSearch, title: "ATS Checker", text: "Score a CV" },
    { href: "/cv-builder", icon: PenLine, title: "CV Builder", text: "Write or edit" },
    { href: "/cv-optimizer", icon: Wand2, title: "CV Optimizer", text: "Tailor to a job" },
  ];

  return (
    <section className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest">Dashboard</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">
            {user ? `Welcome${user.name ? `, ${user.name.split(" ")[0]}` : " back"}` : "Your DZHire workspace"}
          </h1>
          {user && <p className="mt-1 text-sm text-muted">{user.email}</p>}
        </div>
        {user && (
          <button type="button" className="btn-secondary" onClick={signOut}>
            <LogOut className="h-4 w-4" /> Log out
          </button>
        )}
      </div>

      {!configured && (
        <p className="mt-6 rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-4 text-sm text-[#93370D]">
          Accounts aren&apos;t configured on this server yet, so history can&apos;t be saved. All tools still work as a guest. Setup steps are in{" "}
          <code>DEPLOYMENT.md</code>.
        </p>
      )}

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "CVs analyzed", value: String(atsRuns.length + opt.length), icon: ScanSearch },
          { label: "Latest ATS score", value: latest?.score != null ? `${latest.score}/100` : "—", icon: BarChart3, color: latest?.score != null ? scoreColor(latest.score) : undefined },
          { label: "Optimizations", value: String(opt.length), icon: Wand2 },
          { label: "Saved CVs", value: String(cvs.length), icon: FileText },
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
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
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
            <h2 className="text-xl font-bold">Saved CVs</h2>
            <div className="mt-4 space-y-3">
              {cvs.length === 0 && (
                <p className="card p-5 text-sm text-muted">
                  No saved CVs yet. In the <Link href="/cv-builder" className="text-forest underline">CV Builder</Link>, click Save to store a CV here.
                </p>
              )}
              {cvs.map((c) => (
                <div key={c.id} className="card flex flex-wrap items-center gap-3 p-4">
                  <FileText className="h-5 w-5 shrink-0 text-forest" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{c.title}</p>
                    <p className="text-xs text-muted">Updated {fmt(c.updated_at)}</p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <button className="btn-ghost px-3 text-xs" onClick={() => openInEditor(c.data, c.id)}>
                      <PenLine className="h-3.5 w-3.5" /> Edit
                    </button>
                    <button className="btn-ghost px-3 text-xs" onClick={() => download(c.data, "docx", c.id)} disabled={!!busy}>
                      {busy === c.id + "docx" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />} Word
                    </button>
                    <button className="btn-ghost px-3 text-xs" onClick={() => download(c.data, "pdf", c.id)} disabled={!!busy}>
                      PDF
                    </button>
                    <button className="btn-ghost px-3 text-xs hover:text-danger" aria-label={`Delete ${c.title}`} onClick={() => del("saved_cvs", c.id)} disabled={!!busy}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* History */}
          <div>
            <h2 className="text-xl font-bold">Analyses &amp; optimizations</h2>
            <div className="mt-4 space-y-3">
              {analyses.length === 0 && (
                <p className="card p-5 text-sm text-muted">Your ATS checks and CV optimizations will appear here while you&apos;re logged in.</p>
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
                      {a.kind === "ats" ? "ATS check" : "Job optimization · match %"} · {fmt(a.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {a.kind === "ats" && (
                      <button className="btn-ghost px-3 text-xs" onClick={() => setViewing(a)}>
                        View
                      </button>
                    )}
                    {a.optimized_cv && (
                      <>
                        <button className="btn-ghost px-3 text-xs" onClick={() => openInEditor(a.optimized_cv!, null)}>
                          <PenLine className="h-3.5 w-3.5" /> Edit
                        </button>
                        <button className="btn-ghost px-3 text-xs" onClick={() => download(a.optimized_cv!, "docx", a.id)} disabled={!!busy}>
                          <FileDown className="h-3.5 w-3.5" /> Word
                        </button>
                        <button className="btn-ghost px-3 text-xs" onClick={() => download(a.optimized_cv!, "pdf", a.id)} disabled={!!busy}>
                          PDF
                        </button>
                      </>
                    )}
                    <button className="btn-ghost px-3 text-xs hover:text-danger" aria-label={`Delete ${a.title}`} onClick={() => del("analyses", a.id)} disabled={!!busy}>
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
          <h2 className="font-bold text-ink">Privacy &amp; data</h2>
          <p className="mt-1 text-sm text-muted">
            Uploaded files are never stored. Your saved CVs and results are private to your account. You can delete any item above, or delete your
            entire account and all its data.
          </p>
          <button type="button" className="btn mt-4 border border-[#F5C2BC] text-[#B42318] hover:bg-[#FEF3F2]" onClick={deleteAccount} disabled={busy === "account"}>
            {busy === "account" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Delete my account and data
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
            aria-label="Analysis report"
          >
            <div className="mx-auto max-w-5xl">
              <div className="mb-3 flex justify-end">
                <button className="btn bg-white text-ink" onClick={() => setViewing(null)}>
                  <X className="h-4 w-4" /> Close
                </button>
              </div>
              <AtsResults report={viewing.report as AtsReport} onReset={() => { setViewing(null); router.push("/ats-checker"); }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
