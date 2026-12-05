import type { Metadata } from "next";
import { ScanSearch } from "lucide-react";
import { AtsChecker } from "@/components/tools/AtsChecker";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Free ATS CV Checker — Get Your ATS Resume Score",
  description:
    "Upload your CV (PDF or DOCX) and get a free ATS resume score out of 100, with a breakdown of structure, formatting, keywords, summary and experience plus clear recommendations.",
  alternates: { canonical: "/ats-checker" },
  openGraph: { url: "/ats-checker", title: "Free ATS CV Checker | DZHire" },
};

const methodology = [
  { name: "Experience Quality", w: 25, d: "Number of achievement bullets, share with measurable results, share starting with action verbs, and dates for each role." },
  { name: "Skills and Keywords", w: 20, d: "A dedicated skills list, recognised industry skills and tools, and — when you add a job description — the share of its key terms found in your CV." },
  { name: "CV Structure", w: 20, d: "Standard section headings (Summary, Experience, Education, Skills) plus complete contact details: email, phone, LinkedIn and location." },
  { name: "Formatting", w: 15, d: "Length, clean machine-readable text, short paragraphs, readable sentences, no table-like columns and consistent dates." },
  { name: "Professional Summary", w: 10, d: "Presence, length (40–80 words is ideal), years of experience, a measurable achievement and a concise voice." },
  { name: "Content Quality", w: 10, d: "Avoids generic phrases and repeated verbs, keeps a professional tone and includes education and certifications." },
];

export default function AtsCheckerPage() {
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <ScanSearch className="h-3.5 w-3.5" /> Free ATS Resume Checker
          </>
        }
        title={
          <>
            How Strong Is <span className="text-gradient">Your CV?</span>
          </>
        }
        description="Upload your resume and let DZHire AI analyze its structure, content, readability, and ATS compatibility."
      />

      <section className="container-page" aria-label="ATS checker">
        <AtsChecker />
      </section>

      <section className="container-page mt-24" aria-labelledby="method">
        <div className="mx-auto max-w-5xl">
          <h2 id="method" className="text-2xl font-extrabold sm:text-3xl">
            How the DZHire ATS score is calculated
          </h2>
          <p className="mt-3 max-w-3xl text-muted">
            Your score comes from real checks on the text of your CV — never from random numbers. Each of six categories is scored from 0 to 100,
            then weighted into your total.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {methodology.map((m) => (
              <div key={m.name} className="card p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-bold">{m.name}</h3>
                  <span className="font-display text-lg font-extrabold text-forest">{m.w}%</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-muted">{m.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            The score is a DZHire compatibility assessment, not a guaranteed score from any specific ATS software. When AI is enabled, it adds
            written feedback and rewrite suggestions but does not change the calculated score.
          </p>
        </div>
      </section>

      <SeoBlock title="What is an ATS resume score?">
        <p>
          An ATS resume score estimates how easily applicant tracking software can read your CV and how well it presents the information recruiters
          look for. A high score means clear headings, complete contact details, quantified achievements and the right keywords for your target role.
        </p>
        <h3>How to improve your ATS score</h3>
        <ul>
          <li>Use standard headings like “Work Experience”, “Education” and “Skills”.</li>
          <li>Start every bullet with an action verb and add a number that proves the result.</li>
          <li>Mirror the exact keywords from the job description where they are true for you.</li>
          <li>Avoid images, text boxes, tables and multi-column layouts.</li>
          <li>Export as a text-based PDF or Word document — not a scanned image.</li>
        </ul>
      </SeoBlock>
    </>
  );
}
