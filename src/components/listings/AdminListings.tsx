"use client";

import { Check, Eye, EyeOff, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { COUNTRIES, LEVELS, STALE_DAYS, daysLeft, hostOf, isOnline, type Country, type GulfJob, type Level, type Scholarship } from "@/lib/listings/types";
import { Flag } from "./Flag";

/* The owner's private page: in Arabic in both site languages. */

const COUNTRY_AR: Record<Country, string> = { ae: "الإمارات", qa: "قطر", sa: "السعودية" };
const LEVEL_AR: Record<Level, string> = { bachelor: "ليسانس", master: "ماستر", phd: "دكتوراه", training: "تدريب / تبادل" };

type Table = "gulf_jobs" | "scholarships";
type Row = GulfJob | Scholarship;
type Field = { name: string; label: string; hint?: string; type?: "text" | "url" | "date" | "area" | "choice" | "levels" | "yesno"; required?: boolean; max?: number; min?: number; options?: [string, string][] };

const FIELDS: Record<Table, Field[]> = {
  gulf_jobs: [
    { name: "country", label: "البلد", type: "choice", required: true, options: COUNTRIES.map((c) => [c, COUNTRY_AR[c]]) },
    { name: "title", label: "اسم الوظيفة", required: true, min: 3, max: 140 },
    { name: "company", label: "اسم الشركة", required: true, min: 2, max: 120 },
    { name: "city", label: "المدينة", hint: "اختياري", max: 80 },
    { name: "apply_url", label: "رابط التقديم الرسمي", type: "url", required: true, hint: "يجب أن يبدأ بـ https://", max: 1000 },
    { name: "deadline", label: "آخر أجل للتقديم", type: "date", hint: `اتركه فارغًا إذا لم يُذكر: تختفي الوظيفة بعد ${STALE_DAYS} يومًا من آخر تحقق` },
    { name: "salary", label: "الراتب", hint: "اختياري، فقط إذا ذكره الإعلان", max: 100 },
    { name: "description", label: "وصف الوظيفة", type: "area", required: true, hint: "اذكر كل المهام بكلماتك. ابدأ كل نقطة بشرطة - في سطر جديد، وأنهِ كل عنوان فرعي بنقطتين :", min: 30, max: 5000 },
    { name: "requirements", label: "الشروط", type: "area", required: true, hint: "شرط في كل سطر، وتُضاف الشرطة تلقائيًا", min: 5, max: 4000 },
    { name: "from_abroad", label: "من يستطيع التقديم؟", type: "yesno", required: true, hint: "إذا لم يذكر الإعلان ذلك، تأكد من الموقع الرسمي قبل النشر", options: [["yes", "التقديم من خارج البلد ممكن"], ["no", "يشترط التقديم من داخل البلد فقط"]] },
  ],
  scholarships: [
    { name: "title", label: "اسم المنحة", required: true, min: 3, max: 160 },
    { name: "provider", label: "الجامعة أو الجهة", required: true, min: 2, max: 140 },
    { name: "country", label: "البلد", required: true, hint: "اسم بلد واحد، ليظهر علمه أمام المنحة", min: 2, max: 60 },
    { name: "deadline", label: "آخر أجل للتقديم", type: "date", required: true, hint: "خذه من الموقع الرسمي" },
    { name: "apply_url", label: "رابط التقديم الرسمي", type: "url", required: true, hint: "يجب أن يبدأ بـ https://", max: 1000 },
    { name: "funding", label: "التمويل", type: "choice", required: true, options: [["full", "كامل"], ["partial", "جزئي"]] },
    { name: "levels", label: "المستوى (واحد أو أكثر)", type: "levels", required: true },
    { name: "covers", label: "ماذا تغطي؟", hint: "اختياري، مثل: الرسوم، السكن، راتب شهري", max: 400 },
    { name: "description", label: "وصف المنحة", type: "area", required: true, hint: "اذكر كل المهام بكلماتك. ابدأ كل نقطة بشرطة - في سطر جديد، وأنهِ كل عنوان فرعي بنقطتين :", min: 30, max: 5000 },
    { name: "requirements", label: "الشروط", type: "area", required: true, hint: "شرط في كل سطر، وتُضاف الشرطة تلقائيًا", min: 5, max: 4000 },
  ],
};

const arDate = (d: string) => new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("ar-DZ-u-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function status(r: Row): { text: string; on: boolean } {
  if (r.hidden) return { text: r.deadline && daysLeft(r.deadline) < 0 ? "مخفية، انتهى الأجل" : `مخفية، تنتظر قرارك${r.deadline ? `، باقي ${daysLeft(r.deadline)} يوم` : ""}`, on: false };
  if (!isOnline(r)) return { text: r.deadline ? "انتهى الأجل" : "تحتاج إلى تحقق", on: false };
  if (r.deadline) return { text: `منشورة، باقي ${daysLeft(r.deadline)} يوم`, on: true };
  return { text: "منشورة", on: true };
}

export function AdminListings({ jobs, scholarships, ready }: { jobs: GulfJob[]; scholarships: Scholarship[]; ready: boolean }) {
  const t = useT({ en: {}, fr: {}, ar: {} });
  const toast = useToast();
  const [rows, setRows] = useState<Record<Table, Row[]>>({ gulf_jobs: jobs, scholarships });
  const [table, setTable] = useState<Table>("gulf_jobs");
  const [editing, setEditing] = useState<Row | null>(null);
  const [round, setRound] = useState(0); // a new key empties the form
  const [busy, setBusy] = useState<string | null>(null);
  const [bad, setBad] = useState<string[]>([]);
  const top = useRef<HTMLDivElement>(null);

  const send = async (key: string, body: object) => {
    setBusy(key);
    const res = await fetch("/api/admin/listings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ table, ...body }) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(null);
    if (!res?.ok) {
      setBad(data?.fields ?? []);
      toast.error(data?.fields ? "راجع الخانات الملوّنة بالأحمر." : "لم يتم الحفظ. حاول مرة أخرى.");
      return null;
    }
    return data.row as Row;
  };

  const pick = (next: Table) => {
    setTable(next);
    setEditing(null);
    setBad([]);
    setRound((n) => n + 1);
  };
  const edit = (r: Row | null) => {
    setEditing(r);
    setBad([]);
    setRound((n) => n + 1);
    top.current?.scrollIntoView({ behavior: "smooth" });
  };

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBad([]);
    const f = new FormData(e.currentTarget);
    const values: Record<string, unknown> = {};
    for (const x of FIELDS[table]) {
      if (x.type === "yesno") values[x.name] = f.get(x.name) === "yes";
      else if (x.type === "levels") values.levels = f.getAll("levels");
      else values[x.name] = String(f.get(x.name) ?? "");
    }
    const row = await send("save", { action: "save", id: editing?.id ?? null, values });
    if (!row) return;
    setRows((rs) => ({ ...rs, [table]: editing ? rs[table].map((r) => (r.id === row.id ? row : r)) : [row, ...rs[table]] }));
    toast.success(editing ? "تم حفظ التعديل" : "تم الحفظ");
    edit(null);
  };

  const act = async (r: Row, action: "hide" | "show" | "checked" | "delete") => {
    if (action === "delete" && !confirm(`حذف «${r.title}» نهائيًا؟ لا يمكن التراجع.`)) return;
    const row = await send(r.id + action, { action, id: r.id });
    if (!row) return;
    setRows((rs) => ({ ...rs, [table]: action === "delete" ? rs[table].filter((x) => x.id !== r.id) : rs[table].map((x) => (x.id === r.id ? row : x)) }));
    if (action === "delete" && editing?.id === r.id) edit(null);
    toast.success("تم");
  };

  const old = editing as Record<string, unknown> | null;
  // What still needs a decision comes first
  const waiting = (r: Row) => r.hidden && !(r.deadline && daysLeft(r.deadline) < 0);
  const list = [...rows[table]].sort((a, b) => Number(waiting(b)) - Number(waiting(a)));
  const count = list.filter(waiting).length;

  return (
    <section dir="rtl" lang="ar" className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-extrabold">الوظائف والمنح</h1>
      <p className="mt-2 text-muted">هذه الصفحة لك وحدك. كل ما تحفظه يظهر في الموقع مباشرة.</p>
      {!ready && <p className="card mt-6 border-danger p-5 font-semibold text-danger">قاعدة البيانات غير جاهزة بعد: شغّل كود gulf.sql في Supabase، ثم حدّث الصفحة.</p>}

      <div ref={top} className="mt-7 flex scroll-mt-24 gap-2">
        {([["gulf_jobs", "وظائف الخليج"], ["scholarships", "المنح الدراسية"]] as const).map(([k, label]) => (
          <button key={k} type="button" aria-pressed={table === k} className={table === k ? "btn-primary" : "btn-secondary"} onClick={() => pick(k)}>
            {label} ({rows[k].length})
          </button>
        ))}
      </div>

      <form key={`${table}${round}`} onSubmit={save} className="card mt-5 p-5 sm:p-7">
        <h2 className="text-xl font-bold">{editing ? `تعديل: ${editing.title}` : table === "gulf_jobs" ? "إضافة وظيفة" : "إضافة منحة"}</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {FIELDS[table].map((x) => {
            const wrong = bad.includes(x.name);
            const cls = `input ${wrong ? "border-danger!" : ""}`;
            const value = (old?.[x.name] as string | null | undefined) ?? "";
            const common = { id: x.name, name: x.name, required: x.required, "aria-invalid": wrong || undefined, "aria-describedby": x.hint ? `${x.name}-hint` : undefined };
            const group = x.type === "yesno" || x.type === "levels";
            const Label = group ? "p" : "label";
            return (
              <div key={x.name} className={x.type === "area" || group ? "md:col-span-2" : ""}>
                <Label {...(group ? {} : { htmlFor: x.name })} className={`label ${wrong ? "text-danger" : ""}`}>
                  {x.label} {x.required && <span className="text-danger">*</span>}
                </Label>
                {x.type === "area" ? (
                  <textarea {...common} className={cls} rows={10} minLength={x.min} maxLength={x.max} defaultValue={value} dir="auto" />
                ) : x.type === "choice" ? (
                  <select {...common} className={cls} defaultValue={value}>
                    <option value="" disabled>اختر</option>
                    {x.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                ) : group ? (
                  <div role="group" aria-label={x.label} className="flex flex-wrap gap-x-6">
                    {(x.type === "levels" ? LEVELS.map((l) => [l, LEVEL_AR[l]]) : x.options!).map(([v, l]) => (
                      <label key={v} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm">
                        <input
                          type={x.type === "levels" ? "checkbox" : "radio"}
                          className="h-4 w-4 accent-forest"
                          name={x.name}
                          value={v}
                          required={x.type === "yesno"}
                          defaultChecked={x.type === "levels" ? (old?.levels as string[] | undefined)?.includes(v) : !!old && old[x.name] === (v === "yes")}
                        />{" "}
                        {l}
                      </label>
                    ))}
                  </div>
                ) : (
                  <input
                    {...common}
                    type={x.type ?? "text"}
                    className={cls}
                    minLength={x.min}
                    maxLength={x.max}
                    pattern={x.type === "url" ? "https://.*" : undefined}
                    placeholder={x.type === "url" ? "https://" : undefined}
                    defaultValue={value}
                    dir={x.type === "url" ? "ltr" : x.type === "date" ? undefined : "auto"}
                  />
                )}
                {x.hint && <p id={`${x.name}-hint`} className="mt-1 text-xs text-muted">{x.hint}</p>}
              </div>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" className="btn-primary" disabled={!!busy || !ready}>
            {busy === "save" ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />} {editing ? "حفظ التعديل" : "نشر في الموقع"}
          </button>
          {editing && (
            <button type="button" className="btn-secondary" onClick={() => edit(null)}>
              <X className="h-4 w-4" /> إلغاء
            </button>
          )}
        </div>
      </form>

      {count > 0 && <p className="mt-8 font-bold text-gold">{count} تنتظر مراجعتك: اقرأ التفاصيل، افتح الرابط الرسمي، ثم اضغط «إظهار» لنشرها.</p>}
      <div className={`${count ? "mt-4" : "mt-8"} space-y-3`}>
        {list.length === 0 && <p className="card p-5 text-sm text-muted">لا يوجد شيء بعد. أضف أول واحدة من الأعلى.</p>}
        {list.map((r) => {
          const s = status(r);
          const job = "company" in r;
          return (
            <div key={r.id} className="card flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1 basis-72">
                {s.on ? (
                  <Link href={t.href(job ? `/jobs/offer/${r.id}` : `/scholarships/${r.id}`)} className="font-bold break-words hover:text-forest"><Flag code={job ? r.country : r.flag} className="me-2 h-4 align-[-2px]" /><bdi>{r.title}</bdi></Link>
                ) : (
                  <span className="font-bold break-words"><Flag code={job ? r.country : r.flag} className="me-2 h-4 align-[-2px]" /><bdi>{r.title}</bdi></span>
                )}
                <p className="mt-1 text-sm text-muted">
                  <bdi>{job ? r.company : r.provider}</bdi> · <bdi>{job ? COUNTRY_AR[r.country] : r.country}</bdi> · <a href={r.apply_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline underline-offset-2"><bdi>{hostOf(r.apply_url)}</bdi></a>
                </p>
                <p className="mt-1 text-sm">
                  <span className={`font-semibold ${s.on ? "text-forest" : "text-danger"}`}>{s.text}</span>
                  <span className="text-muted"> · آخر تحقق: {arDate(r.checked_on)}</span>
                </p>
                <details className="mt-2 text-sm">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-forest">التفاصيل</summary>
                  <div className="space-y-3 rounded-xl bg-canvas p-4 leading-relaxed">
                    <p>
                      {job ? (r.from_abroad ? "التقديم من خارج البلد ممكن" : "يشترط التقديم من داخل البلد فقط") : `${r.funding === "full" ? "تمويل كامل" : "تمويل جزئي"} · ${r.levels.map((l) => LEVEL_AR[l]).join("، ")}`}
                      {r.deadline && ` · آخر أجل: ${arDate(r.deadline)}`}
                    </p>
                    {(job ? r.salary : r.covers) && <p dir="auto">{job ? r.salary : r.covers}</p>}
                    <p dir="auto" className="whitespace-pre-line">{r.description}</p>
                    <p dir="auto" className="whitespace-pre-line">{r.requirements}</p>
                  </div>
                </details>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary px-3" disabled={!!busy} onClick={() => act(r, "checked")} title="افتح الرابط الرسمي وتأكد أن الإعلان ما زال موجودًا، ثم اضغط هنا">
                  {busy === r.id + "checked" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} ما زال مفتوحًا
                </button>
                <button type="button" className="btn-secondary px-3" disabled={!!busy} onClick={() => edit(r)}><Pencil className="h-4 w-4" /> تعديل</button>
                <button type="button" className="btn-secondary px-3" disabled={!!busy} onClick={() => act(r, r.hidden ? "show" : "hide")}>
                  {r.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />} {r.hidden ? "إظهار" : "إخفاء"}
                </button>
                <button type="button" className="btn-secondary px-3 text-danger" disabled={!!busy} onClick={() => act(r, "delete")}><Trash2 className="h-4 w-4" /> حذف</button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
