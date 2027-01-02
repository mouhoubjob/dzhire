import { Briefcase, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { Flag } from "@/components/listings/Flag";
import { lp, type Lang } from "@/i18n/config";
import { CONTRACT_LABELS, jobDate } from "@/lib/jobs/types";
import type { JobCard } from "./JobBoard";

const SEE: Record<Lang, string> = { en: "See the job →", fr: "Voir l'offre →", ar: "تفاصيل الوظيفة ←" };

/** One job in a list, linking to its page. */
export function JobLink({ job: j, lang }: { job: JobCard; lang: Lang }) {
  return (
    <Link href={lp(lang, `/jobs/${j.id}`)} className="card flex flex-col p-5 transition hover:border-forest">
      <h3 className="flex items-start gap-2.5 text-lg font-bold text-ink">
        <Flag code="dz" className="mt-1 h-5" /> <span className="min-w-0 break-words">{j.title}</span>
      </h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-forest">
        <Building2 className="h-4 w-4 shrink-0" /> {j.company_name}
      </p>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {j.wilaya}</span>
        <span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" /> {CONTRACT_LABELS[lang][j.contract]}</span>
        {j.salary && <span>{j.salary}</span>}
      </p>
      <p className="mt-auto flex items-center justify-between pt-4 text-sm">
        <span className="text-grey">{jobDate(j.created_at, lang)}</span>
        <span className="font-semibold text-forest">{SEE[lang]}</span>
      </p>
    </Link>
  );
}
