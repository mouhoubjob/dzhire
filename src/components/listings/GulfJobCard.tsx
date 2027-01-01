import { Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { COUNTRY, listingDate, type GulfJob } from "@/lib/listings/types";
import { DaysLeft, WhoCanApply } from "./parts";

export function GulfJobCard({ job: j, lang }: { job: GulfJob; lang: Lang }) {
  return (
    <Link href={lp(lang, `/jobs/offer/${j.id}`)} className="card flex h-full flex-col p-5 transition hover:border-forest">
      <h3 className="text-lg font-bold break-words text-ink" dir="auto">{j.title}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-forest">
        <Building2 className="h-4 w-4 shrink-0" aria-hidden /> {j.company}
      </p>
      <p className="mt-3 mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-4 w-4" aria-hidden /> {j.city ? `${j.city}, ` : ""}{COUNTRY[j.country][lang].name}
        </span>
        {j.salary && <span>{j.salary}</span>}
      </p>
      <WhoCanApply job={j} lang={lang} />
      <p className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
        <span className="text-grey">{listingDate(j.created_at, lang)}</span>
        {j.deadline ? <DaysLeft deadline={j.deadline} lang={lang} /> : <span className="font-semibold text-forest">{lang === "fr" ? "Voir l'offre" : "See the job"} →</span>}
      </p>
    </Link>
  );
}
