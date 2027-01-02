"use client";

import { Check, Loader2, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { DATE_LOCALE } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";
import type { Employer, EmployerStatus } from "@/lib/talent/types";

const T = {
  en: {
    stats: ["Candidate profiles", "Ready to apply (video + CV)", "Pending employers", "Approved employers"],
    tabs: { pending: "Pending", approved: "Approved", rejected: "Rejected" } as Record<EmployerStatus, string>,
    none: "Nothing here.",
    approve: "Approve",
    reject: "Reject",
    reset: "Back to pending",
    fail: "Update failed.",
    done: "Updated",
    told: "Approved — the company got an email",
    notTold: "Approved, but the email could not be sent: call the company.",
    rc: "RC / NIF",
  },
  fr: {
    stats: ["Profils candidats", "Prêts à postuler (vidéo + CV)", "Employeurs en attente", "Employeurs approuvés"],
    tabs: { pending: "En attente", approved: "Approuvés", rejected: "Refusés" } as Record<EmployerStatus, string>,
    none: "Rien ici.",
    approve: "Approuver",
    reject: "Refuser",
    reset: "Remettre en attente",
    fail: "La mise à jour a échoué.",
    done: "Mis à jour",
    told: "Approuvée — l'entreprise a reçu un e-mail",
    notTold: "Approuvée, mais l'e-mail n'est pas parti : appelez l'entreprise.",
    rc: "RC / NIF",
  },
  ar: {
    stats: ["ملفات المترشحين", "جاهزون للتقديم (فيديو + سيرة)", "شركات في الانتظار", "شركات مقبولة"],
    tabs: { pending: "في الانتظار", approved: "مقبولة", rejected: "مرفوضة" } as Record<EmployerStatus, string>,
    none: "لا يوجد شيء هنا.",
    approve: "قبول",
    reject: "رفض",
    reset: "إعادة إلى الانتظار",
    fail: "تعذّر الحفظ.",
    done: "تم",
    told: "قُبلت الشركة ووصلها بريد إلكتروني",
    notTold: "قُبلت الشركة، لكن تعذّر إرسال البريد: اتصل بها هاتفيًا.",
    rc: "RC / NIF",
  },
};

export type AdminEmployerRow = Employer & { email: string | null };

export function AdminEmployers({ rows: initial, stats }: { rows: AdminEmployerRow[]; stats: { candidates: number; ready: number } }) {
  const t = useT(T);
  const toast = useToast();
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<EmployerStatus>("pending");
  const [busy, setBusy] = useState<string | null>(null);

  const setStatus = async (userId: string, status: EmployerStatus) => {
    setBusy(userId);
    const res = await fetch("/api/admin/employers", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ userId, status }),
    });
    setBusy(null);
    if (!res.ok) return toast.error(t.fail);
    setRows((rs) => rs.map((r) => (r.user_id === userId ? { ...r, status } : r)));
    const { emailed } = (await res.json()) as { emailed: boolean | null };
    if (emailed === false) toast.error(t.notTold);
    else toast.success(emailed ? t.told : t.done);
  };

  const count = (s: EmployerStatus) => rows.filter((r) => r.status === s).length;
  const shown = rows.filter((r) => r.status === tab);
  const fmt = (d: string) => new Date(d).toLocaleDateString(DATE_LOCALE[t.lang], { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="mt-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[stats.candidates, stats.ready, count("pending"), count("approved")].map((v, i) => (
          <div key={t.stats[i]} className="card p-5">
            <p className="font-display text-3xl font-extrabold tabular-nums">{v}</p>
            <p className="text-sm text-muted">{t.stats[i]}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex gap-2" role="tablist">
        {(["pending", "approved", "rejected"] as const).map((s) => (
          <button key={s} role="tab" aria-selected={tab === s} className={tab === s ? "btn-primary px-4 text-sm" : "btn-secondary px-4 text-sm"} onClick={() => setTab(s)}>
            {t.tabs[s]} ({count(s)})
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {shown.length === 0 && <p className="card p-5 text-sm text-muted">{t.none}</p>}
        {shown.map((r) => (
          <div key={r.user_id} className="card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1">
              <p className="font-bold text-ink">{r.company_name}</p>
              <p className="text-sm text-muted">
                {t.rc}: <span className="font-mono text-ink">{r.rc_number}</span>
                {r.sector ? ` · ${r.sector}` : ""}
                {r.wilaya ? ` · ${r.wilaya}` : ""}
              </p>
              <p className="text-sm text-muted">
                {[r.email, r.phone, r.website].filter(Boolean).join(" · ")} · {fmt(r.created_at)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {busy === r.user_id && <Loader2 className="h-5 w-5 animate-spin self-center text-forest" />}
              {r.status !== "approved" && (
                <button className="btn-primary px-4 text-sm" onClick={() => setStatus(r.user_id, "approved")} disabled={!!busy}>
                  <Check className="h-4 w-4" /> {t.approve}
                </button>
              )}
              {r.status !== "rejected" && (
                <button className="btn-secondary px-4 text-sm hover:text-danger" onClick={() => setStatus(r.user_id, "rejected")} disabled={!!busy}>
                  <X className="h-4 w-4" /> {t.reject}
                </button>
              )}
              {r.status !== "pending" && (
                <button className="btn-ghost px-4 text-sm" onClick={() => setStatus(r.user_id, "pending")} disabled={!!busy}>
                  <RotateCcw className="h-4 w-4" /> {t.reset}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
