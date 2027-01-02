"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { arCount } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";
import type { GulfJob } from "@/lib/listings/types";
import { GulfJobCard } from "./GulfJobCard";

const T = {
  en: {
    search: "Search a job, a company or a city",
    abroad: "Only jobs open to applicants abroad",
    results: (n: number) => `${n} job${n === 1 ? "" : "s"}`,
    none: "No jobs match your search.",
  },
  fr: {
    search: "Rechercher un poste, une entreprise ou une ville",
    abroad: "Uniquement les offres ouvertes depuis l'étranger",
    results: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
    none: "Aucune offre ne correspond à votre recherche.",
  },
  ar: {
    search: "ابحث عن وظيفة أو شركة أو مدينة",
    abroad: "أظهر فقط الوظائف المفتوحة للتقديم من الخارج",
    results: (n: number) => (n ? arCount(n, "وظيفة واحدة", "وظيفتان", "وظائف", "وظيفة") : "لا توجد وظائف"),
    none: "لا توجد وظائف تطابق بحثك.",
  },
};

export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Jobs of one country, with search and filters. */
export function GulfBoard({ jobs }: { jobs: GulfJob[] }) {
  const t = useT(T);
  const [q, setQ] = useState("");
  const [abroad, setAbroad] = useState(false);
  const list = useMemo(
    () => jobs.filter((j) => (!abroad || j.from_abroad) && fold(`${j.title} ${j.company} ${j.city ?? ""}`).includes(fold(q.trim()))),
    [jobs, q, abroad],
  );
  return (
    <div>
      <div className="card p-4">
        <label className="relative block">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-grey" />
          <input className="input ps-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
        </label>
        <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input type="checkbox" className="h-4 w-4 accent-forest" checked={abroad} onChange={(e) => setAbroad(e.target.checked)} /> {t.abroad}
        </label>
      </div>
      <p className="mt-5 text-sm font-semibold text-muted" aria-live="polite">{t.results(list.length)}</p>
      {list.length === 0 && <p className="card mt-3 p-8 text-center text-sm text-muted">{t.none}</p>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {list.map((j) => <GulfJobCard key={j.id} job={j} lang={t.lang} />)}
      </div>
    </div>
  );
}
