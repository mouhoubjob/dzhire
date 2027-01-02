"use client";

import { ArrowRight, Briefcase, CheckCircle2, Lightbulb, Target, XCircle } from "lucide-react";
import type { OptimizeResponse } from "@/lib/optimize-types";
import { Bar, ScoreRing, scoreColor } from "@/components/ui/motion";
import { Disclaimer } from "./AtsResults";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    ring: "job match",
    section: "Job description matching",
    title: "Job Match:",
    target: "Target role:",
    kw: "Keyword match",
    expAlign: "Experience alignment",
    expQuality: "Experience quality",
    ats: "ATS score",
    skills: "Skills & keywords",
    matched: (n: number) => `Matched Keywords (${n})`,
    noneMatched: "No keywords matched yet.",
    added: "Added in your optimized CV",
    missing: "Missing or Underrepresented",
    required: "Required skills not shown in your CV",
    notAdded: "We did not add these to your CV. Add them only if you truly have them.",
    relevant: "Relevant Skills",
    keyReq: "Key requirements of the role",
    alignment: "Experience Alignment",
    recs: "Improvement Recommendations",
  },
  fr: {
    ring: "correspondance",
    section: "Correspondance avec l'offre d'emploi",
    title: "Correspondance :",
    target: "Poste visé :",
    kw: "Mots-clés",
    expAlign: "Adéquation de l'expérience",
    expQuality: "Qualité de l'expérience",
    ats: "Score ATS",
    skills: "Compétences et mots-clés",
    matched: (n: number) => `Mots-clés trouvés (${n})`,
    noneMatched: "Aucun mot-clé trouvé pour l'instant.",
    added: "Ajoutés dans votre CV optimisé",
    missing: "Absents ou sous-représentés",
    required: "Compétences demandées absentes de votre CV",
    notAdded: "Nous ne les avons pas ajoutées à votre CV. Ajoutez-les uniquement si vous les possédez réellement.",
    relevant: "Compétences pertinentes",
    keyReq: "Exigences clés du poste",
    alignment: "Adéquation de l'expérience",
    recs: "Recommandations d'amélioration",
  },
  ar: {
    ring: "مدى الملاءمة",
    section: "مقارنة سيرتك بإعلان الوظيفة",
    title: "مدى الملاءمة:",
    target: "الوظيفة المستهدفة:",
    kw: "الكلمات المفتاحية",
    expAlign: "توافق الخبرة",
    expQuality: "جودة عرض الخبرة",
    ats: "تقييم السيرة",
    skills: "المهارات والكلمات المفتاحية",
    matched: (n: number) => `الكلمات الموجودة في سيرتك (${n})`,
    noneMatched: "لا توجد كلمات مشتركة بعد.",
    added: "أُضيفت في سيرتك المحسّنة",
    missing: "غائبة أو قليلة الظهور",
    required: "مهارات مطلوبة لا تظهر في سيرتك",
    notAdded: "لم نضفها إلى سيرتك. أضفها بنفسك إذا كنت تملكها فعلًا.",
    relevant: "المهارات المناسبة للوظيفة",
    keyReq: "أهم شروط الوظيفة",
    alignment: "توافق الخبرة",
    recs: "توصيات للتحسين",
  },
};

export function overallMatch(r: OptimizeResponse): number {
  const kw = r.before.keywords?.matchRate ?? 0;
  const exp = r.optimization?.experienceAlignment.score;
  const expCat = r.before.categories.find((c) => c.key === "experience")?.score ?? 0;
  return Math.round(exp !== undefined ? kw * 0.6 + exp * 0.4 : kw * 0.7 + expCat * 0.3);
}

function Chip({ children, tone }: { children: React.ReactNode; tone: "good" | "bad" | "neutral" }) {
  const cls =
    tone === "good" ? "bg-fresh-100 text-forest" : tone === "bad" ? "bg-[#FEF3F2] text-[#B42318]" : "bg-canvas text-ink ring-1 ring-line";
  return <span className={`rounded-lg px-2.5 py-1 text-sm font-medium ${cls}`}>{children}</span>;
}

export function JobMatchReport({ r }: { r: OptimizeResponse }) {
  const match = overallMatch(r);
  const t = useT(T);
  const kwBefore = r.before.keywords;
  const kwAfter = r.keywordsAfter;
  const o = r.optimization;
  const recs = o?.recommendations?.length ? o.recommendations : r.before.recommendations.map((x) => `${x.title}: ${x.detail}`);

  return (
    <div className="space-y-6">
      <div className="card grid items-center gap-8 p-6 sm:p-8 md:grid-cols-[auto_1fr]">
        <div className="mx-auto">
          <ScoreRing score={match} size={170} stroke={13} label={t.ring} />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-forest uppercase">{t.section}</p>
          <h3 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            {t.title} <span style={{ color: scoreColor(match) }}>{match}%</span>
          </h3>
          {o?.targetRole && (
            <p className="mt-2 flex items-center gap-2 text-muted">
              <Briefcase className="h-4 w-4" /> {t.target} <strong className="text-ink">{o.targetRole}</strong>
            </p>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Metric label={t.kw} value={kwBefore?.matchRate ?? 0} after={kwAfter?.matchRate} />
            {o ? (
              <Metric label={t.expAlign} value={o.experienceAlignment.score} />
            ) : (
              <Metric label={t.expQuality} value={r.before.categories.find((c) => c.key === "experience")?.score ?? 0} />
            )}
            <Metric label={t.ats} value={r.before.score} after={r.after?.score} />
            <Metric label={t.skills} value={r.before.categories.find((c) => c.key === "keywords")?.score ?? 0} after={r.after?.categories.find((c) => c.key === "keywords")?.score} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h4 className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-fresh" /> {t.matched(kwBefore?.matched.length ?? 0)}
          </h4>
          <div className="mt-4 flex flex-wrap gap-2">
            {kwBefore?.matched.map((k) => <Chip key={k} tone="good">{k}</Chip>)}
            {!kwBefore?.matched.length && <p className="text-sm text-muted">{t.noneMatched}</p>}
          </div>
          {kwAfter && kwAfter.matched.length > (kwBefore?.matched.length ?? 0) && (
            <>
              <p className="mt-5 text-sm font-semibold text-ink">{t.added}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {kwAfter.matched.filter((k) => !kwBefore?.matched.includes(k)).map((k) => (
                  <Chip key={k} tone="good">+ {k}</Chip>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="card p-6">
          <h4 className="flex items-center gap-2 font-bold">
            <XCircle className="h-5 w-5 text-[#D1533F]" /> {t.missing}
          </h4>
          <div className="mt-4 flex flex-wrap gap-2">
            {(kwAfter?.missing ?? kwBefore?.missing ?? []).map((k) => <Chip key={k} tone="bad">{k}</Chip>)}
          </div>
          {o?.missingSkills?.length ? (
            <>
              <p className="mt-5 text-sm font-semibold text-ink">{t.required}</p>
              <p className="text-xs text-muted">{t.notAdded}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {o.missingSkills.map((k) => <Chip key={k} tone="neutral">{k}</Chip>)}
              </div>
            </>
          ) : null}
        </div>
      </div>

      {o && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h4 className="flex items-center gap-2 font-bold">
              <Target className="h-5 w-5 text-forest" /> {t.relevant}
            </h4>
            <div className="mt-4 flex flex-wrap gap-2">
              {o.relevantSkills.map((k) => <Chip key={k} tone="good">{k}</Chip>)}
            </div>
            {o.requiredQualifications.length > 0 && (
              <>
                <p className="mt-5 text-sm font-semibold text-ink">{t.keyReq}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {o.requiredQualifications.map((q) => (
                    <li key={q} className="flex gap-2">
                      <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" /> {q}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="card p-6">
            <h4 className="flex items-center gap-2 font-bold">
              <Briefcase className="h-5 w-5 text-forest" /> {t.alignment}
            </h4>
            <div className="mt-4 flex items-center gap-4">
              <span className="font-display text-3xl font-extrabold" style={{ color: scoreColor(o.experienceAlignment.score) }}>
                {o.experienceAlignment.score}%
              </span>
              <div className="flex-1">
                <Bar value={o.experienceAlignment.score} color={scoreColor(o.experienceAlignment.score)} />
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">{o.experienceAlignment.summary}</p>
          </div>
        </div>
      )}

      <div className="card p-6">
        <h4 className="flex items-center gap-2 font-bold">
          <Lightbulb className="h-5 w-5 text-forest" /> {t.recs}
        </h4>
        <ol className="mt-4 space-y-3">
          {recs.map((t, i) => (
            <li key={i} className="flex gap-3 text-[15px] text-ink">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-forest text-xs font-bold text-white">{i + 1}</span>
              {t}
            </li>
          ))}
        </ol>
      </div>

      <Disclaimer kind="match" />
    </div>
  );
}

function Metric({ label, value, after }: { label: string; value: number; after?: number }) {
  const shown = after ?? value;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums text-ink">
          {after !== undefined && after !== value ? (
            <>
              <span className="text-grey line-through">{value}%</span> → <span style={{ color: scoreColor(after) }}>{after}%</span>
            </>
          ) : (
            `${value}%`
          )}
        </span>
      </div>
      <Bar value={shown} color={scoreColor(shown)} />
    </div>
  );
}
