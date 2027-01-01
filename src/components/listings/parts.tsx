import { BadgeCheck, CalendarClock, ExternalLink, Flag, MapPinned, Plane, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { lp, type Lang } from "@/i18n/config";
import { daysLeft, hostOf, listingDate, type GulfJob } from "@/lib/listings/types";

const T = {
  en: {
    today: "Last day to apply",
    left: (n: number) => `${n} day${n === 1 ? "" : "s"} left`,
    abroad: "Apply from abroad",
    inside: "Only for applicants already in the country",
    checked: "Source checked on",
    apply: "Apply on the official site",
    opens: "Opens",
    safeTitle: "Stay safe",
    safe: "DZHire shares this ad and isn't the employer or the institution. Apply only on the official site, and never pay anyone for a job, a contract or a visa.",
    report: "Report a problem with this ad",
  },
  fr: {
    today: "Dernier jour pour postuler",
    left: (n: number) => `${n} jour${n > 1 ? "s" : ""} restant${n > 1 ? "s" : ""}`,
    abroad: "Candidature depuis l'étranger",
    inside: "Réservé aux candidats déjà sur place",
    checked: "Source vérifiée le",
    apply: "Postuler sur le site officiel",
    opens: "Ouvre",
    safeTitle: "Restez prudent",
    safe: "DZHire relaie cette annonce et n'est ni l'employeur ni l'établissement. Postulez uniquement sur le site officiel et ne payez jamais pour un emploi, un contrat ou un visa.",
    report: "Signaler un problème avec cette annonce",
  },
};

export function DaysLeft({ deadline, lang }: { deadline: string; lang: Lang }) {
  const n = daysLeft(deadline);
  const soon = n <= 7;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${soon ? "bg-[#fef0ee] text-[#b42318]" : "bg-fresh-50 text-forest"}`}>
      <CalendarClock className="h-3.5 w-3.5" aria-hidden /> {n <= 0 ? T[lang].today : T[lang].left(n)}
    </span>
  );
}

/** Whether people outside the country can apply. */
export function WhoCanApply({ job, lang }: { job: Pick<GulfJob, "from_abroad">; lang: Lang }) {
  const Icon = job.from_abroad ? Plane : MapPinned;
  return (
    <p className="inline-flex items-center gap-1.5 self-start rounded-full border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink">
      <Icon className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden /> {job.from_abroad ? T[lang].abroad : T[lang].inside}
    </p>
  );
}

export function Checked({ date, lang }: { date: string; lang: Lang }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <BadgeCheck className="h-4 w-4 shrink-0 text-forest" aria-hidden /> {T[lang].checked} {listingDate(date, lang)}
    </span>
  );
}

/** Side box of a job or scholarship page: official link, last check and the scam warning. */
export function ApplyOutside({ url, deadline, checked, lang, children }: { url: string; deadline: string | null; checked: string; lang: Lang; children?: React.ReactNode }) {
  const t = T[lang];
  return (
    <div className="card p-6">
      {deadline && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold">{listingDate(deadline, lang)}</span>
          <DaysLeft deadline={deadline} lang={lang} />
        </div>
      )}
      <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary w-full">
        {t.apply} <ExternalLink className="h-4 w-4" aria-hidden />
      </a>
      <p className="mt-2 text-center text-xs break-all text-muted">
        {t.opens} {hostOf(url)}
      </p>
      {children}
      <div className="mt-5 border-t border-line pt-4">
        <Checked date={checked} lang={lang} />
        <p className="mt-4 flex gap-2 text-sm font-bold">
          <ShieldAlert className="h-5 w-5 shrink-0 text-forest" aria-hidden /> {t.safeTitle}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">{t.safe}</p>
        <Link href={lp(lang, "/contact")} className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest hover:underline">
          <Flag className="h-4 w-4" aria-hidden /> {t.report}
        </Link>
      </div>
    </div>
  );
}

export function TextBlock({ title, text }: { title: string; text: string }) {
  return (
    <section className="card p-6">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3 leading-relaxed break-words whitespace-pre-line text-ink" dir="auto">{text}</div>
    </section>
  );
}
