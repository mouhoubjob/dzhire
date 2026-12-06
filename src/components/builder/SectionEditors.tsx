"use client";

import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { CVData, CustomItem, EducationItem, ExperienceItem } from "@/lib/cv/types";
import { uid } from "@/lib/cv/sample";
import { Area, Field, IconBtn, move } from "./fields";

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
  return (
    <div className="rounded-xl border border-line bg-canvas/60 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="truncate text-sm font-semibold text-ink">{title}</span>
        <div className="flex shrink-0">
          <IconBtn label="Move up" onClick={onUp} disabled={index === 0}>
            <ArrowUp className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="Move down" onClick={onDown} disabled={index === count - 1}>
            <ArrowDown className="h-4 w-4" />
          </IconBtn>
          <IconBtn label="Delete" onClick={onDelete} danger>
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
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Full name" value={p.fullName} onChange={set("fullName")} autoComplete="name" className="sm:col-span-2" />
      <Field label="Professional title" value={p.title} onChange={set("title")} placeholder="e.g. Senior Accountant" className="sm:col-span-2" />
      <Field label="Email" type="email" value={p.email} onChange={set("email")} autoComplete="email" />
      <Field label="Phone" type="tel" value={p.phone} onChange={set("phone")} autoComplete="tel" />
      <Field label="Location" value={p.location} onChange={set("location")} placeholder="City, Country" />
      <Field label="LinkedIn" value={p.linkedin} onChange={set("linkedin")} placeholder="linkedin.com/in/you" />
      <Field label="Website / portfolio" value={p.website} onChange={set("website")} className="sm:col-span-2" />
    </div>
  );
}

export function SummaryEditor({ cv, update }: { cv: CVData; update: Update }) {
  return (
    <Area
      label="Summary"
      rows={5}
      value={cv.summary}
      onChange={(v) => update((d) => ({ ...d, summary: v }))}
      placeholder="3–4 lines: your title, years of experience, key skills and one measurable achievement."
      hint={`${cv.summary.trim().split(/\s+/).filter(Boolean).length} words — aim for 40–80.`}
    />
  );
}

export function ExperienceEditor({ cv, update }: { cv: CVData; update: Update }) {
  const setItem = (id: string, patch: Partial<ExperienceItem>) =>
    update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  return (
    <div className="space-y-3">
      {cv.experience.map((x, i) => (
        <ItemShell
          key={x.id}
          title={x.role || x.company || `Experience ${i + 1}`}
          index={i}
          count={cv.experience.length}
          onUp={() => update((d) => ({ ...d, experience: move(d.experience, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, experience: move(d.experience, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, experience: d.experience.filter((e) => e.id !== x.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Job title" value={x.role} onChange={(v) => setItem(x.id, { role: v })} />
            <Field label="Company" value={x.company} onChange={(v) => setItem(x.id, { company: v })} />
            <Field label="Location" value={x.location} onChange={(v) => setItem(x.id, { location: v })} className="sm:col-span-2" />
            <Field label="Start" value={x.start} onChange={(v) => setItem(x.id, { start: v })} placeholder="Mar 2021" />
            <div>
              <Field label="End" value={x.current ? "Present" : x.end} onChange={(v) => setItem(x.id, { end: v })} placeholder="Jun 2024" />
              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-[#145A45]"
                  checked={x.current}
                  onChange={(e) => setItem(x.id, { current: e.target.checked })}
                />
                I currently work here
              </label>
            </div>
          </div>
          <div>
            <span className="label text-[13px]">Achievements</span>
            <div className="space-y-2">
              {x.bullets.map((b, bi) => (
                <div key={bi} className="flex items-start gap-1.5">
                  <textarea
                    rows={2}
                    aria-label={`Achievement ${bi + 1}`}
                    className="input min-h-11 resize-y py-2"
                    value={b}
                    placeholder="Start with an action verb and add a result, e.g. Reduced costs by 15%…"
                    onChange={(e) =>
                      setItem(x.id, { bullets: x.bullets.map((bb, j) => (j === bi ? e.target.value : bb)) })
                    }
                  />
                  <IconBtn label="Remove achievement" danger onClick={() => setItem(x.id, { bullets: x.bullets.filter((_, j) => j !== bi) })}>
                    <X className="h-4 w-4" />
                  </IconBtn>
                </div>
              ))}
              <button
                type="button"
                className="cursor-pointer text-sm font-semibold text-forest hover:underline"
                onClick={() => setItem(x.id, { bullets: [...x.bullets, ""] })}
              >
                + Add achievement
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
        Add work experience
      </AddButton>
    </div>
  );
}

export function EducationEditor({ cv, update }: { cv: CVData; update: Update }) {
  const setItem = (id: string, patch: Partial<EducationItem>) =>
    update((d) => ({ ...d, education: d.education.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  return (
    <div className="space-y-3">
      {cv.education.map((x, i) => (
        <ItemShell
          key={x.id}
          title={x.degree || x.school || `Education ${i + 1}`}
          index={i}
          count={cv.education.length}
          onUp={() => update((d) => ({ ...d, education: move(d.education, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, education: move(d.education, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, education: d.education.filter((e) => e.id !== x.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Degree / qualification" value={x.degree} onChange={(v) => setItem(x.id, { degree: v })} className="sm:col-span-2" />
            <Field label="School / university" value={x.school} onChange={(v) => setItem(x.id, { school: v })} />
            <Field label="Location" value={x.location} onChange={(v) => setItem(x.id, { location: v })} />
            <Field label="Start" value={x.start} onChange={(v) => setItem(x.id, { start: v })} placeholder="2016" />
            <Field label="End" value={x.end} onChange={(v) => setItem(x.id, { end: v })} placeholder="2018" />
          </div>
          <Area label="Details (optional)" rows={2} value={x.details} onChange={(v) => setItem(x.id, { details: v })} />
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
        Add education
      </AddButton>
    </div>
  );
}

export function SkillsEditor({ cv, update }: { cv: CVData; update: Update }) {
  return (
    <div className="space-y-5">
      <SkillList
        label="Professional Skills"
        hint="Business and soft skills, e.g. Project Management, Negotiation, Team Leadership."
        items={cv.skills}
        set={(fn) => update((d) => ({ ...d, skills: fn(d.skills) }))}
      />
      <SkillList
        label="Technical Skills"
        hint="Tools, software and technical methods, e.g. SQL, Power BI, AutoCAD, Python."
        items={cv.technicalSkills ?? []}
        set={(fn) => update((d) => ({ ...d, technicalSkills: fn(d.technicalSkills ?? []) }))}
      />
      <p className="text-xs text-muted">Tip: list 8–15 skills in total that appear in the jobs you target.</p>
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
  const add = () => {
    const parts = draft.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    set((list) => [...list, ...parts.filter((p) => !list.includes(p))]);
    setDraft("");
  };
  return (
    <div>
      <p className="label mb-2">{label}</p>
      <div className="flex flex-wrap gap-2">
        {items.map((s, i) => (
          <span key={s + i} className="inline-flex items-center gap-1 rounded-lg bg-fresh-100 py-1 pr-1 pl-2.5 text-sm font-medium text-forest">
            {s}
            <button
              type="button"
              aria-label={`Remove ${s}`}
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
          aria-label={`Add ${label}`}
          placeholder="Add skills, separated by commas"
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
          Add
        </button>
      </div>
      <p className="mt-1.5 text-xs text-muted">{hint}</p>
    </div>
  );
}

export function CertificationsEditor({ cv, update }: { cv: CVData; update: Update }) {
  const set = (id: string, k: "name" | "issuer" | "year", v: string) =>
    update((d) => ({ ...d, certifications: d.certifications.map((c) => (c.id === id ? { ...c, [k]: v } : c)) }));
  return (
    <div className="space-y-3">
      {cv.certifications.map((c, i) => (
        <ItemShell
          key={c.id}
          title={c.name || `Certification ${i + 1}`}
          index={i}
          count={cv.certifications.length}
          onUp={() => update((d) => ({ ...d, certifications: move(d.certifications, i, i - 1) }))}
          onDown={() => update((d) => ({ ...d, certifications: move(d.certifications, i, i + 1) }))}
          onDelete={() => update((d) => ({ ...d, certifications: d.certifications.filter((x) => x.id !== c.id) }))}
        >
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px]">
            <Field label="Name" value={c.name} onChange={(v) => set(c.id, "name", v)} />
            <Field label="Issuer" value={c.issuer} onChange={(v) => set(c.id, "issuer", v)} />
            <Field label="Year" value={c.year} onChange={(v) => set(c.id, "year", v)} />
          </div>
        </ItemShell>
      ))}
      <AddButton onClick={() => update((d) => ({ ...d, certifications: [...d.certifications, { id: uid(), name: "", issuer: "", year: "" }] }))}>
        Add certification
      </AddButton>
    </div>
  );
}

export function LanguagesEditor({ cv, update }: { cv: CVData; update: Update }) {
  const set = (id: string, k: "name" | "level", v: string) =>
    update((d) => ({ ...d, languages: d.languages.map((c) => (c.id === id ? { ...c, [k]: v } : c)) }));
  return (
    <div className="space-y-2">
      {cv.languages.map((l, i) => (
        <div key={l.id} className="flex items-end gap-2">
          <Field label={i === 0 ? "Language" : ""} value={l.name} onChange={(v) => set(l.id, "name", v)} className="flex-1" />
          <Field label={i === 0 ? "Level" : ""} value={l.level} onChange={(v) => set(l.id, "level", v)} placeholder="Fluent (C1)" className="flex-1" />
          <IconBtn label="Remove language" danger onClick={() => update((d) => ({ ...d, languages: d.languages.filter((x) => x.id !== l.id) }))}>
            <Trash2 className="h-4 w-4" />
          </IconBtn>
        </div>
      ))}
      <AddButton onClick={() => update((d) => ({ ...d, languages: [...d.languages, { id: uid(), name: "", level: "" }] }))}>
        Add language
      </AddButton>
    </div>
  );
}

export function CustomEditor({ sectionId, cv, update }: { sectionId: string; cv: CVData; update: Update }) {
  const items = cv.custom[sectionId] || [];
  const setItems = (fn: (items: CustomItem[]) => CustomItem[]) =>
    update((d) => ({ ...d, custom: { ...d.custom, [sectionId]: fn(d.custom[sectionId] || []) } }));
  return (
    <div className="space-y-3">
      {items.map((c, i) => (
        <ItemShell
          key={c.id}
          title={c.heading || `Entry ${i + 1}`}
          index={i}
          count={items.length}
          onUp={() => setItems((it) => move(it, i, i - 1))}
          onDown={() => setItems((it) => move(it, i, i + 1))}
          onDelete={() => setItems((it) => it.filter((x) => x.id !== c.id))}
        >
          <Field label="Heading" value={c.heading} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, heading: v } : x)))} />
          <Field label="Subheading" value={c.subheading} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, subheading: v } : x)))} />
          <Area label="Description" rows={3} value={c.body} onChange={(v) => setItems((it) => it.map((x) => (x.id === c.id ? { ...x, body: v } : x)))} />
        </ItemShell>
      ))}
      <AddButton onClick={() => setItems((it) => [...it, { id: uid(), heading: "", subheading: "", body: "" }])}>Add entry</AddButton>
    </div>
  );
}
