"use client";

import { Briefcase, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { arCount } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";
import { CONTRACTS, CONTRACT_LABELS, type Job } from "@/lib/jobs/types";
import { JobLink } from "./JobLink";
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
  },
  fr: {
    search: "Rechercher un poste ou une entreprise",
    allWilayas: "Toutes les wilayas",
    allContracts: "Tous les contrats",
    results: (n: number) => `${n} offre${n > 1 ? "s" : ""}`,
    empty: "Aucune offre publiée pour l'instant. Préparez votre vidéo et votre CV dès maintenant pour être prêt à postuler.",
    prepare: "Préparer mon profil",
    none: "Aucune offre ne correspond à ces filtres.",
  },
  ar: {
    search: "ابحث عن وظيفة أو شركة",
    allWilayas: "كل الولايات",
    allContracts: "كل أنواع العقود",
    results: (n: number) => (n ? arCount(n, "وظيفة واحدة", "وظيفتان", "وظائف", "وظيفة") : "لا توجد وظائف"),
    empty: "لا توجد وظائف منشورة حاليًا. جهّز الفيديو وسيرتك الذاتية من الآن لتكون مستعدًا للتقديم.",
    prepare: "جهّز ملفي",
    none: "لا توجد وظائف تطابق هذه الاختيارات.",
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
          <Search className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-grey" />
          <input className="input ps-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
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
          <JobLink key={j.id} job={j} lang={t.lang} />
        ))}
      </div>
    </div>
  );
}
