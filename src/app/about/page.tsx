import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/ui/motion";

export const metadata: Metadata = {
  title: "About DZHire",
  description:
    "DZHire builds AI-powered career tools that help job seekers create ATS-friendly CVs, understand their ATS score and tailor every application.",
  alternates: { canonical: "/about" },
};

const values = [
  { icon: Compass, title: "Clarity", text: "We show you exactly how your CV is evaluated, with transparent criteria instead of black-box numbers." },
  { icon: ShieldCheck, title: "Honesty", text: "Our AI improves how you present real experience. It never invents jobs, skills or achievements." },
  { icon: HeartHandshake, title: "Accessibility", text: "Core tools are free, work on any phone and support both English and French CVs." },
  { icon: Sparkles, title: "Quality", text: "Clean, ATS-friendly exports in real Word and PDF formats that recruiters can open anywhere." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About DZHire"
        title={
          <>
            Helping job seekers get <span className="text-gradient">seen</span>
          </>
        }
        description="DZHire is an AI-powered career platform that helps people build stronger CVs and smarter application strategies."
      />
      <section className="container-page max-w-4xl">
        <Reveal>
          <div className="card space-y-5 p-7 text-[17px] leading-relaxed text-muted sm:p-10">
            <p>
              Too many qualified candidates are filtered out before a recruiter ever reads their CV — because of an unreadable layout, a missing
              section, or simply not using the words the job description asks for.
            </p>
            <p>
              DZHire was created to close that gap. We combine a transparent ATS scoring method, a clean CV builder and an AI optimizer that tailors
              your CV to each job — while keeping every fact true to your experience.
            </p>
            <p>
              We started with job seekers in Algeria and the wider francophone and Arabic-speaking world in mind, and built tools that work for
              anyone applying to modern employers.
            </p>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.06}>
              <div className="card h-full p-6">
                <v.icon className="h-6 w-6 text-forest" />
                <h2 className="mt-4 text-lg font-bold">{v.title}</h2>
                <p className="mt-2 text-muted">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 text-center">
          <Link href="/ats-checker" className="btn-primary h-12 px-7">
            Try the free ATS checker <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
