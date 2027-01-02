"use client";

import { Building2, Loader2, Undo2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { jobDate, type Application, type ApplicationStatus } from "@/lib/jobs/types";

const T = {
  en: {
    title: "My applications",
    none: "You haven't applied to any job yet.",
    browse: "See the jobs",
    statuses: { sent: "Waiting for an answer", accepted: "Accepted — the company will contact you", declined: "Not selected" } as Record<ApplicationStatus, string>,
    withdraw: "Withdraw",
    confirm: "Withdraw this application? The company will no longer see your profile, video or CV on DZHire.",
    withdrawn: "Application withdrawn",
    fail: "Something went wrong. Please try again.",
  },
  fr: {
    title: "Mes candidatures",
    none: "Vous n'avez encore postulé à aucune offre.",
    browse: "Voir les offres",
    statuses: { sent: "En attente d'une réponse", accepted: "Acceptée — l'entreprise va vous contacter", declined: "Non retenue" } as Record<ApplicationStatus, string>,
    withdraw: "Retirer",
    confirm: "Retirer cette candidature ? L'entreprise ne verra plus votre profil, votre vidéo ni votre CV sur DZHire.",
    withdrawn: "Candidature retirée",
    fail: "Une erreur est survenue. Veuillez réessayer.",
  },
  ar: {
    title: "طلباتي",
    none: "لم تقدّم أي طلب بعد.",
    browse: "تصفح الوظائف",
    statuses: { sent: "في انتظار الرد", accepted: "مقبول، وستتصل بك الشركة", declined: "لم يُقبل الطلب" } as Record<ApplicationStatus, string>,
    withdraw: "سحب الطلب",
    confirm: "هل تريد سحب هذا الطلب؟ لن ترى الشركة بعدها معلوماتك ولا الفيديو ولا سيرتك الذاتية على DZHire.",
    withdrawn: "سُحب الطلب",
    fail: "حدث خطأ. حاول مرة أخرى.",
  },
};

type Row = Pick<Application, "id" | "job_id" | "status" | "created_at"> & { jobs: { title: string; company_name: string } | null };

export function MyApplications({ userId }: { userId: string }) {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    sb?.from("applications")
      .select("id,job_id,status,created_at,jobs(title,company_name)")
      .eq("candidate_id", userId)
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data ?? []) as unknown as Row[]));
  }, [sb, userId]);

  const withdraw = async (id: string) => {
    if (!sb || !confirm(t.confirm)) return;
    setBusy(id);
    const { error } = await sb.from("applications").delete().eq("id", id);
    setBusy(null);
    if (error) return toast.error(t.fail);
    setRows((r) => (r ?? []).filter((x) => x.id !== id));
    toast.success(t.withdrawn);
  };

  return (
    <section id="applications" className="scroll-mt-24">
      <h2 className="text-xl font-bold">{t.title}</h2>
      <div className="mt-4 space-y-3">
        {!rows && <Loader2 className="h-5 w-5 animate-spin text-forest" />}
        {rows?.length === 0 && (
          <div className="card flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm text-muted">{t.none}</p>
            <Link href={t.href("/jobs/companies")} className="btn-secondary px-4 text-sm">{t.browse}</Link>
          </div>
        )}
        {rows?.map((r) => (
          <div key={r.id} className="card flex flex-wrap items-center gap-4 p-5">
            <Building2 className="h-5 w-5 shrink-0 text-forest" />
            <div className="min-w-0 flex-1">
              <Link href={t.href(`/jobs/${r.job_id}`)} className="font-semibold break-words text-ink hover:text-forest">{r.jobs?.title ?? "—"}</Link>
              <p className="text-sm text-muted">{r.jobs?.company_name} · {jobDate(r.created_at, t.lang)}</p>
              <p className={`mt-1 text-sm font-semibold ${r.status === "accepted" ? "text-forest" : "text-muted"}`}>{t.statuses[r.status]}</p>
            </div>
            <button type="button" className="btn-ghost px-3 text-sm hover:text-danger" onClick={() => withdraw(r.id)} disabled={!!busy}>
              {busy === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Undo2 className="h-4 w-4" />} {t.withdraw}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
