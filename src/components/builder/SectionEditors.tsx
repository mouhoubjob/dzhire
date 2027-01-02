"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { CVData, CustomItem, EducationItem, ExperienceItem } from "@/lib/cv/types";
import { uid } from "@/lib/cv/sample";
import { Area, Field, IconBtn, move } from "./fields";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    up: "Move up", down: "Move down", del: "Delete",
    fullName: "Full name", title: "Professional title", titlePh: "e.g. Your target job title", email: "Email", phone: "Phone",
    location: "Location", locationPh: "City, Country", linkedinPh: "linkedin.com/in/you", website: "Website / portfolio",
    summary: "Summary", summaryPh: "3–4 lines: your title, years of experience, key skills and one measurable achievement.",
    summaryHint: (n: number) => `${n} words — aim for 40–80.`,
    expN: (i: number) => `Experience ${i}`, jobTitle: "Job title", company: "Company", start: "Start", end: "End",
    startPh: "Mar 2021", endPh: "Jun 2024", present: "Present", current: "I currently work here", achievements: "Achievements",
    achN: (i: number) => `Achievement ${i}`, achPh: "Start with an action verb and add a result, e.g. Reduced costs by 15%…",
    removeAch: "Remove achievement", addAch: "+ Add achievement", addExp: "Add work experience",
    eduN: (i: number) => `Education ${i}`, degree: "Degree / qualification", school: "School / university",
    details: "Details (optional)", addEdu: "Add education",
    prof: "Professional Skills", profHint: "Business and soft skills, e.g. Project Management, Negotiation, Team Leadership.",
    tech: "Technical Skills", techHint: "Tools, software and technical methods, e.g. SQL, Power BI, AutoCAD, Python.",
    skillsTip: "Tip: list 8–15 skills in total that appear in the jobs you target.",
    remove: (s: string) => `Remove ${s}`, addLabel: (s: string) => `Add ${s}`, skillsPh: "Add skills, separated by commas", add: "Add",
    certN: (i: number) => `Certification ${i}`, name: "Name", issuer: "Issuer", year: "Year", addCert: "Add certification",
    language: "Language", level: "Level", levelPh: "Fluent (C1)", removeLang: "Remove language", addLang: "Add language",
    entryN: (i: number) => `Entry ${i}`, heading: "Heading", subheading: "Subheading", description: "Description", addEntry: "Add entry",
  },
  fr: {
    up: "Monter", down: "Descendre", del: "Supprimer",
    fullName: "Nom complet", title: "Titre professionnel", titlePh: "ex. votre poste cible", email: "E-mail", phone: "Téléphone",
    location: "Localisation", locationPh: "Ville, Pays", linkedinPh: "linkedin.com/in/vous", website: "Site web / portfolio",
    summary: "Profil", summaryPh: "3 à 4 lignes : votre titre, vos années d'expérience, vos compétences clés et une réalisation chiffrée.",
    summaryHint: (n: number) => `${n} mots — visez 40 à 80.`,
    expN: (i: number) => `Expérience ${i}`, jobTitle: "Intitulé du poste", company: "Entreprise", start: "Début", end: "Fin",
    startPh: "Mars 2021", endPh: "Juin 2024", present: "Aujourd'hui", current: "J'occupe actuellement ce poste", achievements: "Réalisations",
    achN: (i: number) => `Réalisation ${i}`, achPh: "Commencez par un verbe d'action et ajoutez un résultat, ex. Réduit les coûts de 15 %…",
    removeAch: "Retirer la réalisation", addAch: "+ Ajouter une réalisation", addExp: "Ajouter une expérience",
    eduN: (i: number) => `Formation ${i}`, degree: "Diplôme / qualification", school: "École / université",
    details: "Détails (facultatif)", addEdu: "Ajouter une formation",
    prof: "Compétences personnelles", profHint: "Savoir-être et qualités utiles au travail, ex. organisation, communication, travail en équipe.",
    tech: "Compétences techniques", techHint: "Outils, logiciels et méthodes techniques, ex. SQL, Power BI, AutoCAD, Python.",
    skillsTip: "Conseil : listez 8 à 15 compétences au total, présentes dans les offres que vous visez.",
    remove: (s: string) => `Retirer ${s}`, addLabel: (s: string) => `Ajouter : ${s}`, skillsPh: "Ajoutez des compétences, séparées par des virgules", add: "Ajouter",
    certN: (i: number) => `Certification ${i}`, name: "Nom", issuer: "Organisme", year: "Année", addCert: "Ajouter une certification",
    language: "Langue", level: "Niveau", levelPh: "Courant (C1)", removeLang: "Retirer la langue", addLang: "Ajouter une langue",
    entryN: (i: number) => `Élément ${i}`, heading: "Titre", subheading: "Sous-titre", description: "Description", addEntry: "Ajouter un élément",
  },
  ar: {
    up: "نقل إلى الأعلى", down: "نقل إلى الأسفل", del: "حذف",
    fullName: "الاسم الكامل", title: "المسمى المهني", titlePh: "مثال: الوظيفة التي تستهدفها", email: "البريد الإلكتروني", phone: "الهاتف",
    location: "مكان الإقامة", locationPh: "المدينة، البلد", linkedinPh: "linkedin.com/in/you", website: "الموقع أو معرض الأعمال",
    summary: "الملخص", summaryPh: "من 3 إلى 4 أسطر: مهنتك، وسنوات خبرتك، وأهم مهاراتك، وإنجاز واحد بالأرقام.",
    summaryHint: (n: number) => `عدد الكلمات: ${n}. الأفضل بين 40 و80.`,
    expN: (i: number) => `الخبرة ${i}`, jobTitle: "المسمى الوظيفي", company: "الشركة", start: "البداية", end: "النهاية",
    startPh: "Mar 2021", endPh: "Jun 2024", present: "حتى الآن", current: "ما زلت أعمل هنا", achievements: "المهام والإنجازات",
    achN: (i: number) => `الإنجاز ${i}`, achPh: "ابدأ بفعل قوي واذكر نتيجة، مثل: Reduced costs by 15%…",
    removeAch: "حذف الإنجاز", addAch: "+ إضافة إنجاز", addExp: "إضافة خبرة مهنية",
    eduN: (i: number) => `الدراسة ${i}`, degree: "الشهادة أو المؤهل", school: "المدرسة أو الجامعة",
    details: "تفاصيل (اختياري)", addEdu: "إضافة دراسة",
    prof: "المهارات المهنية", profHint: "مهارات العمل والتواصل، مثل: Project Management, Negotiation, Team Leadership.",
    tech: "المهارات التقنية", techHint: "الأدوات والبرامج والأساليب التقنية، مثل: SQL, Power BI, AutoCAD, Python.",
    skillsTip: "نصيحة: اذكر من 8 إلى 15 مهارة ترد في إعلانات الوظائف التي تستهدفها.",
    remove: (s: string) => `حذف ${s}`, addLabel: (s: string) => `إضافة إلى ${s}`, skillsPh: "اكتب المهارات وافصل بينها بفاصلة", add: "إضافة",
    certN: (i: number) => `الشهادة ${i}`, name: "الاسم", issuer: "الجهة المانحة", year: "السنة", addCert: "إضافة شهادة",
    language: "اللغة", level: "المستوى", levelPh: "Fluent (C1)", removeLang: "حذف اللغة", addLang: "إضافة لغة",
    entryN: (i: number) => `العنصر ${i}`, heading: "العنوان", subheading: "العنوان الفرعي", description: "الوصف", addEntry: "إضافة عنصر",
  },
};

type Update = (fn: (d: CVData) => CVData) => void;

function ItemShell({
  title,
  index,
  count,
  onUp,
  onDown,
  onDelete,
  children,
}: {
  title: string;
  index: number;
  count: number;
  onUp: () => void;
  onDown: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const t = useT(T);
  return (
    <div className="rounded-xl border border-line bg-canvas/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold text-ink">{title}</span>
        <div className="flex shrink-0">
          <IconBtn label={t.up} onClick={onUp} disabled={index === 0}>
            <ArrowUp className="h-4 w-4" />
          </IconBtn>
          <IconBtn label={t.down} onClick={onDown} disabled={index === count - 1}>
            <ArrowDown className="h-4 w-4" />
          </IconBtn>
          <IconBtn label={t.del} onClick={onDelete} danger>
            <Trash2 className="h-4 w-4" />
          </IconBtn>
        </div>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function AddButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-fresh/60 text-sm font-semibold text-forest transition-colors hover:bg-fresh-50"
    >
      <Plus className="h-4 w-4" /> {children}
    </button>
  );
}

export function PersonalEditor({ cv, update }: { cv: CVData; update: Update }) {
  const set = (k: keyof CVData["personal"]) => (v: string) =>
    update((d) => ({ ...d, personal: { ...d.personal, [k]: v } }));
  const p = cv.personal;
  const t = useT(T);
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label={t.fullName} value={p.fullName} onChange={set("fullName")} autoComplete="name" className="sm:col-span-2" />
      <Field label={t.title} value={p.title} onChange={set("title")} placeholder={t.titlePh} className="sm:col-span-2" />
      <Field label={t.email} type="email" value={p.email} onChange={set("email")} autoComplete="email" />
      <Field label={t.phone} type="tel" value={p.phone} onChange={set("phone")} autoComplete="tel" />
      <Field label={t.location} value={p.location} onChange={set("location")} placeholder={t.locationPh} />
      <Field label="LinkedIn" value={p.linkedin} onChange={set("linkedin")} placeholder={t.linkedinPh} />
      <Field label={t.website} value={p.website} onChange={set("website")} className="sm:col-span-2" />
    </div>
  );
}

export function SummaryEditor({ cv, update }: { cv: CVData; update: Update }) {
  const t = useT(T);
  return (
    <Area
      label={t.summary}
      rows={5}
      value={cv.summary}
      onChange={(v) => update((d) => ({ ...d, summary: v }))}
      placeholder={t.summaryPh}
      hint={t.summaryHint(cv.summary.trim().split(/\s+/).filter(Boolean).length)}
    />
  );
}

export function ExperienceEditor({ cv, update }: { cv: CVData; update: Update }) {
  const setItem = (id: string, patch: Partial<ExperienceItem>) =>
    update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const t = useT(T);
  return (
    <div className="space-y-3">
      {cv.experience.map((x, i) => (
        <ItemShell
          key={x.id}
          title={x.role || x.company || t.expN(i + 1)}
          index={i}
          count={cv.experience.length}
          onUp={() => update((d) => ({ ...d, experience: move(d.experience, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, experience: move(d.experience, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== x.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.jobTitle} value={x.role} onChange={(v) => setItem(x.id, { role: v })} />
            <Field label={t.company} value={x.company} onChange={(v) => setItem(x.id, { company: v })} />
            <Field label={t.location} value={x.location} onChange={(v) => setItem(x.id, { location: v })} className="sm:col-span-2" />
            <Field label={t.start} value={x.start} onChange={(v) => setItem(x.id, { start: v })} placeholder={t.startPh} />
            <div>
              <Field label={t.end} value={x.current ? t.present : x.end} onChange={(v) => setItem(x.id, { end: v })} placeholder={t.endPh} />
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#145A45]"
                  checked={x.current}
                  onChange={(e) => setItem(x.id, { current: e.target.checked })}
                />
                {t.current}
              </label>
            </div>
          </div>
          <div>
            <span className="label text-[13px]">{t.achievements}</span>
            <div className="space-y-2">
              {x.bullets.map((b, bi) => (
                <div key={bi} className="flex items-start gap-1.5">
                  <textarea
                    rows={2}
                    aria-label={t.achN(bi + 1)}
                    className="input min-h-11 resize-y py-2"
                    value={b}
                    placeholder={t.achPh}
                    onChange={(e) =>
                      setItem(x.id, { bullets: x.bullets.map((bb, j) => (j === bi ? e.target.value : bb)) })
                    }
                  />
                  <IconBtn label={t.removeAch} danger onClick={() => setItem(x.id, { bullets: x.bullets.filter((_, j) => j !== bi) })}>
                    <X className="h-4 w-4" />
                  </IconBtn>
                </div>
              ))}
              <button
                type="button"
                className="cursor-pointer text-sm font-semibold text-forest hover:underline"
                onClick={() => setItem(x.id, { bullets: [...x.bullets, ""] })}
              >
                {t.addAch}
              </button>
            </div>
          </div>
        </ItemShell>
      ))}
      <AddButton
        onClick={() =>
          update((d) => ({
            ...d,
            experience: [
              ...d.experience,
              { id: uid(), role: "", company: "", location: "", start: "", end: "", current: false, bullets: [""] },
            ],
          }))
        }
      >
        {t.addExp}
      </AddButton>
    </div>
  );
}

export function EducationEditor({ cv, update }: { cv: CVData; update: Update }) {
  const setItem = (id: string, patch: Partial<EducationItem>) =>
    update((d) => ({ ...d, education: d.education.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const t = useT(T);
  return (
    <div className="space-y-3">
      {cv.education.map((x, i) => (
        <ItemShell
          key={x.id}
          title={x.degree || x.school || t.eduN(i + 1)}
          index={i}
          count={cv.education.length}
          onUp={() => update((d) => ({ ...d, education: move(d.education, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, education: move(d.education, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, education: d.education.filter((e) => e.id !== x.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.degree} value={x.degree} onChange={(v) => setItem(x.id, { degree: v })} className="sm:col-span-2" />
            <Field label={t.school} value={x.school} onChange={(v) => setItem(x.id, { school: v })} />
            <Field label={t.location} value={x.location} onChange={(v) => setItem(x.id, { location: v })} />
            <Field label={t.start} value={x.start} onChange={(v) => setItem(x.id, { start: v })} placeholder="2016" />
            <Field label={t.end} value={x.end} onChange={(v) => setItem(x.id, { end: v })} placeholder="2018" />
          </div>
          <Area label={t.details} rows={2} value={x.details} onChange={(v) => setItem(x.id, { details: v })} />
        </ItemShell>
      ))}
      <AddButton
        onClick={() =>
          update((d) => ({
            ...d,
            education: [...d.education, { id: uid(), degree: "", school: "", location: "", start: "", end: "", details: "" }],
          }))
        }
      >
        {t.addEdu}
      </AddButton>
    </div>
  );
}

export function SkillsEditor({ cv, update }: { cv: CVData; update: Update }) {
  const t = useT(T);
  return (
    <div className="space-y-5">
      <SkillList
        label={t.prof}
        hint={t.profHint}
        items={cv.skills}
        set={(fn) => update((d) => ({ ...d, skills: fn(d.skills) }))}
      />
      <SkillList
        label={t.tech}
        hint={t.techHint}
        items={cv.technicalSkills ?? []}
        set={(fn) => update((d) => ({ ...d, technicalSkills: fn(d.technicalSkills ?? []) }))}
      />
      <p className="text-xs text-muted">{t.skillsTip}</p>
    </div>
  );
}

function SkillList({
  label,
  hint,
  items,
  set,
}: {
  label: string;
  hint: string;
  items: string[];
  set: (fn: (list: string[]) => string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const t = useT(T);
  const add = () => {
    const parts = draft.split(/[,;،؛\n]/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    set((list) => [...list, ...parts.filter((p) => !list.includes(p))]);
    setDraft("");
  };
  return (
    <div>
      <p className="label mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((s, i) => (
          <span key={s + i} className="inline-flex items-center gap-1 rounded-lg bg-fresh-100 py-1 pe-1 ps-2.5 text-sm font-medium text-forest">
            {s}
            <button
              type="button"
              aria-label={t.remove(s)}
              className="grid h-6 w-6 cursor-pointer place-items-center rounded-md hover:bg-white"
              onClick={() => set((list) => list.filter((_, j) => j !== i))}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <input
          className="input"
          aria-label={t.addLabel(label)}
          placeholder={t.skillsPh}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn-secondary shrink-0" onClick={add}>
          {t.add}
        </button>
      </div>
      <p className="mt-1.5 text-xs text-muted">{hint}</p>
    </div>
  );
}

export function CertificationsEditor({ cv, update }: { cv: CVData; update: Update }) {
  const set = (id: string, k: "name" | "issuer" | "year", v: string) =>
    update((d) => ({ ...d, certifications: d.certifications.map((c) => (c.id === id ? { ...c, [k]: v } : c)) }));
  const t = useT(T);
  return (
    <div className="space-y-3">
      {cv.certifications.map((c, i) => (
        <ItemShell
          key={c.id}
          title={c.name || t.certN(i + 1)}
          index={i}
          count={cv.certifications.length}
          onUp={() => update((d) => ({ ...d, certifications: move(d.certifications, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, certifications: move(d.certifications, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, certifications: d.certifications.filter((x) => x.id !== c.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px]">
            <Field label={t.name} value={c.name} onChange={(v) => set(c.id, "name", v)} />
            <Field label={t.issuer} value={c.issuer} onChange={(v) => set(c.id, "issuer", v)} />
            <Field label={t.year} value={c.year} onChange={(v) => set(c.id, "year", v)} />
          </div>
        </ItemShell>
      ))}
      <AddButton onClick={() => update((d) => ({ ...d, certifications: [...d.certifications, { id: uid(), name: "", issuer: "", year: "" }] }))}>
        {t.addCert}
      </AddButton>
    </div>
  );
}

export function LanguagesEditor({ cv, update }: { cv: CVData; update: Update }) {
  const set = (id: string, k: "name" | "level", v: string) =>
    update((d) => ({ ...d, languages: d.languages.map((c) => (c.id === id ? { ...c, [k]: v } : c)) }));
  const t = useT(T);
  return (
    <div className="space-y-2">
      {cv.languages.map((l, i) => (
        <div key={l.id} className="flex items-end gap-2">
          <Field label={i === 0 ? t.language : ""} value={l.name} onChange={(v) => set(l.id, "name", v)} className="flex-1" />
          <Field label={i === 0 ? t.level : ""} value={l.level} onChange={(v) => set(l.id, "level", v)} placeholder={t.levelPh} className="flex-1" />
          <IconBtn label={t.removeLang} danger onClick={() => update((d) => ({ ...d, languages: d.languages.filter((x) => x.id !== l.id) }))}>
            <Trash2 className="h-4 w-4" />
          </IconBtn>
        </div>
      ))}
      <AddButton onClick={() => update((d) => ({ ...d, languages: [...d.languages, { id: uid(), name: "", level: "" }] }))}>
        {t.addLang}
      </AddButton>
    </div>
  );
}

export function CustomEditor({ sectionId, cv, update }: { sectionId: string; cv: CVData; update: Update }) {
  const items = cv.custom[sectionId] || [];
  const setItems = (fn: (items: CustomItem[]) => CustomItem[]) =>
    update((d) => ({ ...d, custom: { ...d.custom, [sectionId]: fn(d.custom[sectionId] || []) } }));
  const t = useT(T);
  return (
    <div className="space-y-3">
      {items.map((c, i) => (
        <ItemShell
          key={c.id}
          title={c.heading || t.entryN(i + 1)}
          index={i}
          count={items.length}
          onUp={() => setItems((it) => move(it, i, i - 1))}
          onDown={() => setItems((it) => move(it, i, i + 1))}
          onDelete={() => setItems((it) => it.filter((x) => x.id !== c.id))}
        >
          <Field label={t.heading} value={c.heading} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, heading: v } : x)))} />
          <Field label={t.subheading} value={c.subheading} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, subheading: v } : x)))} />
          <Area label={t.description} rows={3} value={c.body} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, body: v } : x)))} />
        </ItemShell>
      ))}
      <AddButton onClick={() => setItems((it) => [...it, { id: uid(), heading: "", subheading: "", body: "" }])}>{t.addEntry}</AddButton>
    </div>
  );
}
