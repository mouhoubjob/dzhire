import type { Metadata } from "next";
import { Wand2 } from "lucide-react";
import { CvOptimizer } from "@/components/tools/CvOptimizer";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "AI CV Optimizer — Match Your CV to Any Job Description",
  description:
    "Upload your CV, paste a job description and let DZHire AI tailor your resume: job match score, missing keywords, a rewritten summary and stronger bullet points. Download as Word or PDF.",
  alternates: { canonical: "/cv-optimizer" },
  openGraph: { url: "/cv-optimizer", title: "AI CV Optimizer | DZHire" },
};

export default function CvOptimizerPage() {
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <Wand2 className="h-3.5 w-3.5" /> AI CV Optimizer
          </>
        }
        title={
          <>
            Make Your CV <span className="text-gradient">Match the Job.</span>
          </>
        }
        description="Upload your CV, paste the job description, and let DZHire AI tailor your resume to the position."
      />
      <section className="container-page" aria-label="CV optimizer">
        <CvOptimizer />
      </section>

      <SeoBlock title="How job description CV matching works">
        <p>
          Recruiters and applicant tracking systems compare your CV with the job posting. DZHire extracts the most important skills, tools and
          qualifications from the job description, checks which ones your CV already shows, and highlights what is missing or underrepresented.
        </p>
        <h3>What the AI optimizer changes</h3>
        <ul>
          <li>A professional summary aimed at the specific role.</li>
          <li>Experience bullets rewritten with strong action verbs and the job&apos;s own terminology — when it truthfully describes your work.</li>
          <li>Your most relevant skills and achievements moved to the top.</li>
          <li>A clean, ATS-friendly structure you can download as Word or PDF, or keep editing online.</li>
        </ul>
        <h3>What it never does</h3>
        <p>
          DZHire never invents employers, job titles, dates, degrees, certifications, achievements or skills. If the job asks for something your CV
          doesn&apos;t show, it is flagged as a missing skill so you can decide what to do — not silently added.
        </p>
      </SeoBlock>
    </>
  );
}
