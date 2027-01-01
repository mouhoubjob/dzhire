"use client";

import { Building2, GraduationCap, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useT } from "@/i18n/LangProvider";
import { lp, type Lang } from "@/i18n/config";
import { FUNDING_LABELS, LEVELS, LEVEL_LABELS, type Scholarship } from "@/lib/listings/types";
import { fold } from "./GulfBoard";
import { DaysLeft } from "./parts";

const T = {
  en: {
    search: "Search a scholarship or a country",
    levels: "All levels",
    full: "Fully funded only",
    results: (n: number) => `${n} scholarship${n === 1 ? "" : "s"}, closest deadline first`,
    none: "No scholarships match your search.",
  },
  fr: {
    search: "Rechercher une bourse ou un pays",
    levels: "Tous les niveaux",
    full: "Financement complet uniquement",
    results: (n: number) => `${n} bourse${n > 1 ? "s" : ""}, date limite la plus proche en premier`,
    none: "Aucune bourse ne correspond à votre recherche.",
  },
};

export function ScholarshipCard({ item: s, lang }: { item: Scholarship; lang: Lang }) {
  return (
    <Link href={lp(lang, `/scholarships/${s.id}`)} className="card flex h-full flex-col p-5 transition hover:border-forest">
      <h3 className="text-lg font-bold break-words text-ink" dir="auto">{s.title}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-forest"><Building2 className="h-4 w-4 shrink-0" aria-hidden /> {s.provider}</p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" aria-hidden /> {s.country}</span>
        <span className="inline-flex items-center gap-1"><GraduationCap className="h-4 w-4" aria-hidden /> {s.levels.map((l) => LEVEL_LABELS[lang][l]).join(", ")}</span>
      </p>
      <p className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
        <span className="font-semibold text-ink">{FUNDING_LABELS[lang][s.funding]}</span>
        <DaysLeft deadline={s.deadline} lang={lang} />
      </p>
    </Link>
  );
}

export function ScholarshipBoard({ items }: { items: Scholarship[] }) {
  const t = useT(T);
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [full, setFull] = useState(false);
  const list = useMemo(
    () =>
      items.filter(
        (s) => (!level || s.levels.some((l) => l === level)) && (!full || s.funding === "full") && fold(`${s.title} ${s.provider} ${s.country}`).includes(fold(q.trim())),
      ),
    [items, q, level, full],
  );
  return (
    <div>
      <div className="card grid items-center gap-3 p-4 md:grid-cols-[minmax(0,2fr)_1fr_auto]">
        <label className="relative">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
        </label>
        <select className="input" value={level} onChange={(e) => setLevel(e.target.value)} aria-label={t.levels}>
          <option value="">{t.levels}</option>
          {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABELS[t.lang][l]}</option>)}
        </select>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input type="checkbox" className="h-4 w-4 accent-forest" checked={full} onChange={(e) => setFull(e.target.checked)} /> {t.full}
        </label>
      </div>
      <p className="mt-5 text-sm font-semibold text-muted" aria-live="polite">{t.results(list.length)}</p>
      {list.length === 0 && <p className="card mt-3 p-8 text-center text-sm text-muted">{t.none}</p>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">{list.map((s) => <ScholarshipCard key={s.id} item={s} lang={t.lang} />)}</div>
    </div>
  );
}
