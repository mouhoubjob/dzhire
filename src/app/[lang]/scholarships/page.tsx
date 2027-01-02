import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import Link from "next/link";
import { ScholarshipBoard } from "@/components/listings/ScholarshipBoard";
import { PageHero } from "@/components/ui/PageHero";
import { alternates, langFromParams, lp } from "@/i18n/config";
import { scholarships } from "@/lib/listings/read";
import { COUNTRIES } from "@/lib/listings/types";

type Props = { params: Promise<{ lang: string }> };

const C = {
  en: {
    title: "Scholarships for Algerian Students — Deadlines and Requirements",
    description: "Scholarships open to Algerian students: what they cover, the requirements, the deadline and the official link to apply.",
    eyebrow: "Scholarships",
    h1a: "Study abroad,",
    h1b: "with a scholarship.",
    lead: "What each scholarship covers, who can apply and how many days are left, with the official link.",
    empty: "No open scholarships right now. New ones are on the way.",
    cv: "Prepare my CV",
  },
  fr: {
    title: "Bourses d'études pour les étudiants algériens — dates limites et conditions",
    description: "Bourses ouvertes aux étudiants algériens : prise en charge, conditions, date limite et lien officiel pour postuler.",
    eyebrow: "Bourses d'études",
    h1a: "Étudiez à l'étranger,",
    h1b: "avec une bourse.",
    lead: "La prise en charge, les conditions et les jours restants pour chaque bourse, avec le lien officiel.",
    empty: "Aucune bourse ouverte pour le moment. De nouvelles arrivent bientôt.",
    cv: "Préparer mon CV",
  },
  ar: {
    title: "منح دراسية للطلبة الجزائريين: الشروط وآخر الآجال",
    description: "منح دراسية مفتوحة للطلبة الجزائريين: ما تغطيه كل منحة، وشروطها، وآخر أجل لها، ورابط التقديم الرسمي.",
    eyebrow: "المنح الدراسية",
    h1a: "ادرس في الخارج",
    h1b: "بمنحة دراسية",
    lead: "اعرف ما تغطيه كل منحة، ومن يحق له التقديم، وكم يومًا بقي، مع الرابط الرسمي.",
    empty: "لا توجد منح مفتوحة حاليًا. سنضيف منحًا جديدة قريبًا.",
    cv: "جهّز سيرتي الذاتية",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = await langFromParams(params);
  const { title, description } = C[lang];
  return { title, description, alternates: alternates(lang, "/scholarships"), openGraph: { title, description, url: lp(lang, "/scholarships") } };
}

export const dynamic = "force-dynamic";

export default async function ScholarshipsPage({ params, searchParams }: Props & { searchParams: Promise<{ country?: string | string[] }> }) {
  const lang = await langFromParams(params);
  const c = C[lang];
  const [items, { country }] = await Promise.all([scholarships(), searchParams]);
  // ?country=qa, from the flags of the home page; "eu" stands for all its members
  const known = typeof country === "string" && (country === "eu" || COUNTRIES.some((k) => k === country) || items.some((s) => s.flag === country));
  return (
    <>
      <PageHero
        eyebrow={<><GraduationCap className="h-3.5 w-3.5" /> {c.eyebrow}</>}
        title={<>{c.h1a} <span className="text-gradient">{c.h1b}</span></>}
        description={c.lead}
      />
      <section className="container-page">
        {items.length ? (
          <ScholarshipBoard key={String(country)} items={items} initialCountry={known ? (country as string) : ""} />
        ) : (
          <div className="card mx-auto max-w-xl p-8 text-center">
            <GraduationCap className="mx-auto h-8 w-8 text-forest" aria-hidden />
            <p className="mt-3 text-muted">{c.empty}</p>
            <Link href={lp(lang, "/cv-builder")} className="btn-primary mt-5">{c.cv}</Link>
          </div>
        )}
      </section>
    </>
  );
}
