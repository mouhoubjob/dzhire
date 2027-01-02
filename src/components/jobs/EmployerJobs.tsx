"use client";

import { EyeOff, Loader2, Pencil, Plus, Users } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { arCount } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";
import { CONTRACTS, CONTRACT_LABELS, jobDate, type Contract, type Job } from "@/lib/jobs/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { WILAYAS, wilayaLabel } from "@/lib/talent/wilayas";

const T = {
  en: {
    add: "Post a job",
    none: "You haven't posted a job yet. Post one and candidates can apply with their video and CV.",
    title: "Job title",
    titlePh: "e.g. Sales assistant",
    wilaya: "Wilaya",
    contract: "Contract",
    choose: "Choose…",
    salary: "Salary (optional)",
    salaryPh: "e.g. 50,000 – 60,000 DA",
    description: "Description",
    descriptionPh: "Tasks, required profile, working hours, exact place of work…",
    required: "Fill in the title, the wilaya, the contract and a description of at least 30 characters.",
    publish: "Publish the job",
    save: "Save changes",
    cancel: "Cancel",
    published: "Job published",
    saved: "Changes saved",
    fail: "Something went wrong. Please try again.",
    open: "Open",
    closed: "Closed",
    hidden: "Hidden by DZHire — contact us",
    applicants: (n: number) => `${n} application${n === 1 ? "" : "s"}`,
    fresh: (n: number) => `${n} new`,
    edit: "Edit",
    close: "Close the job",
    reopen: "Reopen",
  },
  fr: {
    add: "Publier une offre",
    none: "Vous n'avez pas encore publié d'offre. Publiez-en une : les candidats postuleront avec leur vidéo et leur CV.",
    title: "Intitulé du poste",
    titlePh: "ex. Vendeur",
    wilaya: "Wilaya",
    contract: "Contrat",
    choose: "Choisir…",
    salary: "Salaire (facultatif)",
    salaryPh: "ex. 50 000 – 60 000 DA",
    description: "Description",
    descriptionPh: "Missions, profil recherché, horaires, lieu exact de travail…",
    required: "Indiquez l'intitulé, la wilaya, le contrat et une description d'au moins 30 caractères.",
    publish: "Publier l'offre",
    save: "Enregistrer",
    cancel: "Annuler",
    published: "Offre publiée",
    saved: "Modifications enregistrées",
    fail: "Une erreur est survenue. Veuillez réessayer.",
    open: "Ouverte",
    closed: "Fermée",
    hidden: "Masquée par DZHire — contactez-nous",
    applicants: (n: number) => `${n} candidature${n > 1 ? "s" : ""}`,
    fresh: (n: number) => `${n} nouvelle${n > 1 ? "s" : ""}`,
    edit: "Modifier",
    close: "Fermer l'offre",
    reopen: "Rouvrir",
  },
  ar: {
    add: "انشر وظيفة",
    none: "لم تنشر أي وظيفة بعد. انشر واحدة ليقدّم المترشحون طلباتهم بالفيديو والسيرة الذاتية.",
    title: "اسم الوظيفة",
    titlePh: "مثال: بائع في محل",
    wilaya: "الولاية",
    contract: "نوع العقد",
    choose: "اختر…",
    salary: "الراتب (اختياري)",
    salaryPh: "مثال: 50000 – 60000 دج",
    description: "وصف الوظيفة",
    descriptionPh: "المهام، والمؤهلات المطلوبة، وأوقات العمل، ومكان العمل بالتحديد…",
    required: "اكتب اسم الوظيفة والولاية ونوع العقد ووصفًا من 30 حرفًا على الأقل.",
    publish: "نشر الوظيفة",
    save: "حفظ التعديلات",
    cancel: "إلغاء",
    published: "نُشرت الوظيفة",
    saved: "حُفظت التعديلات",
    fail: "حدث خطأ. حاول مرة أخرى.",
    open: "مفتوحة",
    closed: "مغلقة",
    hidden: "أخفاها فريق DZHire. اتصل بنا",
    applicants: (n: number) => (n ? arCount(n, "طلب واحد", "طلبان", "طلبات", "طلبًا", "طلب") : "لا توجد طلبات"),
    fresh: (n: number) => arCount(n, "طلب جديد", "طلبان جديدان", "طلبات جديدة", "طلبًا جديدًا", "طلب جديد"),
    edit: "تعديل",
    close: "إغلاق الوظيفة",
    reopen: "إعادة الفتح",
  },
};

const empty = { title: "", wilaya: "", contract: "", salary: "", description: "" };

export function EmployerJobs({ employerId, jobs: initial, counts }: { employerId: string; jobs: Job[]; counts: Record<string, { total: number; fresh: number }> }) {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [jobs, setJobs] = useState(initial);
  const [form, setForm] = useState(empty);
  /** "new", the id of the job being edited, or null when the form is closed. */
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  if (!sb) return null;

  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const edit = (j: Job | null) => {
    setForm(j ? { title: j.title, wilaya: j.wilaya, contract: j.contract, salary: j.salary ?? "", description: j.description } : empty);
    setEditing(j ? j.id : "new");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const row = {
      title: form.title.trim(),
      wilaya: form.wilaya,
      contract: form.contract as Contract,
      salary: form.salary.trim() || null,
      description: form.description.trim(),
    };
    if (row.title.length < 3 || !row.wilaya || !row.contract || row.description.length < 30) return toast.error(t.required);
    setBusy("form");
    // company_name is filled in by the database from the verified company.
    const { data, error } =
      editing === "new"
        ? await sb.from("jobs").insert({ ...row, employer_id: employerId }).select("*").single()
        : await sb.from("jobs").update(row).eq("id", editing).select("*").single();
    setBusy(null);
    if (error || !data) return toast.error(t.fail);
    const job = data as Job;
    setJobs((js) => (editing === "new" ? [job, ...js] : js.map((j) => (j.id === job.id ? job : j))));
    toast.success(editing === "new" ? t.published : t.saved);
    setEditing(null);
  };

  const toggle = async (j: Job) => {
    setBusy(j.id);
    const status = j.status === "open" ? "closed" : "open";
    const { data, error } = await sb.from("jobs").update({ status }).eq("id", j.id).select("id");
    setBusy(null);
    if (error || !data?.length) return toast.error(t.fail);
    setJobs((js) => js.map((x) => (x.id === j.id ? { ...x, status } : x)));
  };

  return (
    <div className="space-y-4">
      {editing === null ? (
        <button type="button" className="btn-primary" onClick={() => edit(null)}>
          <Plus className="h-4 w-4" /> {t.add}
        </button>
      ) : (
        <form onSubmit={submit} className="card p-6 sm:p-8">
          <h2 className="text-xl font-bold">{editing === "new" ? t.add : t.edit}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="job-title">{t.title}</label>
              <input id="job-title" className="input" value={form.title} onChange={set("title")} maxLength={120} placeholder={t.titlePh} required />
            </div>
            <div>
              <label className="label" htmlFor="job-wilaya">{t.wilaya}</label>
              <select id="job-wilaya" className="input" value={form.wilaya} onChange={set("wilaya")} required>
                <option value="">{t.choose}</option>
                {WILAYAS.map((w) => (
                  <option key={w} value={w}>{wilayaLabel(w)}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="job-contract">{t.contract}</label>
              <select id="job-contract" className="input" value={form.contract} onChange={set("contract")} required>
                <option value="">{t.choose}</option>
                {CONTRACTS.map((c) => (
                  <option key={c} value={c}>{CONTRACT_LABELS[t.lang][c]}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="job-salary">{t.salary}</label>
              <input id="job-salary" className="input" value={form.salary} onChange={set("salary")} maxLength={80} placeholder={t.salaryPh} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="job-desc">{t.description}</label>
              <textarea id="job-desc" className="input min-h-48" value={form.description} onChange={set("description")} maxLength={4000} placeholder={t.descriptionPh} required />
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="submit" className="btn-primary" disabled={!!busy}>
              {busy === "form" && <Loader2 className="h-4 w-4 animate-spin" />} {editing === "new" ? t.publish : t.save}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)}>{t.cancel}</button>
          </div>
        </form>
      )}

      {jobs.length === 0 && editing === null && <p className="card p-6 text-sm text-muted">{t.none}</p>}
      {jobs.map((j) => {
        const c = counts[j.id] ?? { total: 0, fresh: 0 };
        return (
          <article key={j.id} className="card flex flex-wrap items-center gap-4 p-5">
            <div className="min-w-0 flex-1 basis-64">
              <Link href={t.href(`/jobs/${j.id}`)} className="font-bold break-words text-ink hover:text-forest">{j.title}</Link>
              <p className="mt-0.5 text-sm text-muted">
                {j.wilaya} · {CONTRACT_LABELS[t.lang][j.contract]} · {jobDate(j.created_at, t.lang)}
              </p>
              {j.hidden ? (
                <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-danger"><EyeOff className="h-4 w-4" /> {t.hidden}</p>
              ) : (
                <p className={`mt-1 text-sm font-semibold ${j.status === "open" ? "text-forest" : "text-muted"}`}>{j.status === "open" ? t.open : t.closed}</p>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={t.href(`/employers/jobs/${j.id}`)} className="btn-primary px-4 text-sm">
                <Users className="h-4 w-4" /> {t.applicants(c.total)}
                {c.fresh > 0 && <span className="rounded-full bg-white px-2 text-xs font-bold text-forest">{t.fresh(c.fresh)}</span>}
              </Link>
              <button type="button" className="btn-secondary px-4 text-sm" onClick={() => edit(j)} disabled={!!busy}>
                <Pencil className="h-4 w-4" /> {t.edit}
              </button>
              <button type="button" className="btn-ghost px-4 text-sm" onClick={() => toggle(j)} disabled={!!busy}>
                {busy === j.id && <Loader2 className="h-4 w-4 animate-spin" />} {j.status === "open" ? t.close : t.reopen}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
