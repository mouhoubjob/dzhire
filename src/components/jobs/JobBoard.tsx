"use client";

import { Briefcase, Building2, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useT } from "@/i18n/LangProvider";
import { CONTRACTS, CONTRACT_LABELS, jobDate, type Job } from "@/lib/jobs/types";
import { WILAYAS, wilayaLabel } from "@/lib/talent/wilayas";

const T = {
  en: {
    search: "Search a job or a company",
    allWilayas: "All wilayas",
    allContracts: "All contracts",
    results: (n: number) => `${n} job${n === 1 ? "" : "s"}`,
    empty: "No jobs published yet. Prepare your video and CV now, so you're ready to apply.",
    prepare: "Prepare my profile",
    none: "No jobs match these filters.",
    see: "See the job",
  },
  fr: {
    search: "Rechercher un poste ou une entreprise",
    allWilayas: "Toutes les wilayas",
    allContracts: "Tous les contrats",
    results: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
    empty: "Aucune offre publiée pour l'instant. Préparez votre vidéo et votre CV dès maintenant pour être prêt à postuler.",
    prepare: "Préparer mon profil",
    none: "Aucune offre ne correspond à ces filtres.",
    see: "Voir l'offre",
  },
};

export type JobCard = Pick<Job, "id" | "company_name" | "title" | "wilaya" | "contract" | "salary" | "created_at">;

export function JobBoard({ jobs }: { jobs: JobCard[] }) {
  const t = useT(T);
  const [q, setQ] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [contract, setContract] = useState("");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return jobs.filter(
      (j) =>
        (!wilaya || j.wilaya === wilaya) &&
        (!contract || j.contract === contract) &&
        (!needle || `${j.title} ${j.company_name}`.toLowerCase().includes(needle)),
    );
  }, [jobs, q, wilaya, contract]);

  if (jobs.length === 0)
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Briefcase className="mx-auto h-8 w-8 text-forest" />
        <p className="mt-3 text-muted">{t.empty}</p>
        <Link href={t.href("/video-profile")} className="btn-primary mt-5">
          {t.prepare}
        </Link>
      </div>
    );

  return (
    <div>
      <div className="card grid gap-3 p-4 md:grid-cols-[minmax(0,2fr)_1fr_1fr]">
        <label className="relative">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
        </label>
        <select className="input" value={wilaya} onChange={(e) => setWilaya(e.target.value)} aria-label="Wilaya">
          <option value="">{t.allWilayas}</option>
          {WILAYAS.map((w) => (
            <option key={w} value={w}>{wilayaLabel(w)}</option>
          ))}
        </select>
        <select className="input" value={contract} onChange={(e) => setContract(e.target.value)} aria-label={t.allContracts}>
          <option value="">{t.allContracts}</option>
          {CONTRACTS.map((c) => (
            <option key={c} value={c}>{CONTRACT_LABELS[t.lang][c]}</option>
          ))}
        </select>
      </div>

      <p className="mt-5 text-sm font-semibold text-muted">{t.results(list.length)}</p>
      {list.length === 0 && <p className="card mt-3 p-8 text-center text-sm text-muted">{t.none}</p>}
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        {list.map((j) => (
          <Link key={j.id} href={t.href(`/jobs/${j.id}`)} className="card flex flex-col p-5 transition hover:border-forest">
            <h2 className="text-lg font-bold break-words text-ink">{j.title}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-forest">
              <Building2 className="h-4 w-4 shrink-0" /> {j.company_name}
            </p>
            <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
              <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {j.wilaya}</span>
              <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" /> {CONTRACT_LABELS[t.lang][j.contract]}</span>
              {j.salary && <span>{j.salary}</span>}
            </p>
            <p className="mt-auto flex items-center justify-between pt-4 text-sm">
              <span className="text-grey">{jobDate(j.created_at, t.lang)}</span>
              <span className="font-semibold text-forest">{t.see} →</span>
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
