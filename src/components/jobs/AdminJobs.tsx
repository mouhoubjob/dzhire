"use client";

import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { jobDate, type Job } from "@/lib/jobs/types";

const T = {
  en: { title: "Jobs", none: "No jobs yet.", hide: "Hide", show: "Show again", open: "Open", closed: "Closed", hidden: "Hidden", fail: "Update failed." },
  fr: { title: "Offres d'emploi", none: "Aucune offre pour l'instant.", hide: "Masquer", show: "Réafficher", open: "Ouverte", closed: "Fermée", hidden: "Masquée", fail: "La mise à jour a échoué." },
  ar: { title: "وظائف الشركات المسجلة", none: "لا توجد وظائف بعد.", hide: "إخفاء", show: "إظهار", open: "مفتوحة", closed: "مغلقة", hidden: "مخفية", fail: "تعذّر الحفظ." },
};

export type AdminJobRow = Pick<Job, "id" | "title" | "company_name" | "wilaya" | "status" | "hidden" | "description" | "created_at">;

export function AdminJobs({ rows: initial }: { rows: AdminJobRow[] }) {
  const t = useT(T);
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);

  const setHidden = async (id: string, hidden: boolean) => {
    setBusy(id);
    const res = await fetch("/api/admin/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, hidden }),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) return toast.error(t.fail);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, hidden } : r)));
  };

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-extrabold">{t.title} ({rows.length})</h2>
      <div className="mt-4 space-y-3">
        {rows.length === 0 && <p className="card p-5 text-sm text-muted">{t.none}</p>}
        {rows.map((r) => (
          <div key={r.id} className="card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1 basis-64">
              <Link href={t.href(`/jobs/${r.id}`)} className="font-bold break-words text-ink hover:text-forest">{r.title}</Link>
              <p className="text-sm text-muted">
                {r.company_name} · {r.wilaya} · {jobDate(r.created_at, t.lang)} · {r.hidden ? t.hidden : r.status === "open" ? t.open : t.closed}
              </p>
              <p className="mt-1 line-clamp-2 text-sm break-words text-muted">{r.description}</p>
            </div>
            <button type="button" className="btn-secondary px-4 text-sm" onClick={() => setHidden(r.id, !r.hidden)} disabled={!!busy}>
              {busy === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : r.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}{" "}
              {r.hidden ? t.show : t.hide}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
