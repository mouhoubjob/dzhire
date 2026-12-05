import type { Metadata } from "next";
import { Download, PenLine } from "lucide-react";
import { CvBuilder } from "@/components/builder/CvBuilder";
import { PageHero, SeoBlock } from "@/components/ui/PageHero";
import { TEMPLATE_PATH } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free CV Builder Online — ATS-Friendly CV in Word & PDF",
  description:
    "Create an ATS-friendly CV online with a live preview. Add, edit and reorder sections, then download your CV as Word (.docx) or PDF. Free ATS CV template included.",
  alternates: { canonical: "/cv-builder" },
  openGraph: { url: "/cv-builder", title: "DZHire CV Builder — ATS-friendly CV in Word & PDF" },
};

export default function CvBuilderPage() {
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <PenLine className="h-3.5 w-3.5" /> CV Builder
          </>
        }
        title={
          <>
            Build an <span className="text-gradient whitespace-nowrap">ATS&#8209;friendly</span> <span className="text-gradient">CV</span> in minutes
          </>
        }
        description="Write your CV with a live preview, reorder sections in one click and download it as a real Word or PDF file."
      >
        <div className="mt-7 flex justify-center">
          <a href={TEMPLATE_PATH} download className="btn-secondary">
            <Download className="h-4 w-4" /> Download Free ATS CV Template (.docx)
          </a>
        </div>
      </PageHero>

      <section className="container-page" aria-label="CV editor">
        <CvBuilder />
      </section>

      <SeoBlock title="How to write an ATS-friendly CV">
        <p>
          Applicant Tracking Systems read your CV from top to bottom and map it into fields like experience, education and skills. The DZHire CV
          Builder produces a clean, single-column layout with standard section headings so that both software and recruiters can read it easily.
        </p>
        <h3>What makes a CV ATS-friendly?</h3>
        <ul>
          <li>Standard headings such as Professional Summary, Work Experience, Education and Skills.</li>
          <li>No text boxes, images, icons or multi-column tables that break parsing.</li>
          <li>Dates in a consistent format, for example “Mar 2021 – Present”.</li>
          <li>Keywords from the job description, used naturally in your summary, skills and achievements.</li>
          <li>Achievements that start with an action verb and include a measurable result.</li>
        </ul>
        <h3>Word or PDF?</h3>
        <p>
          Both exports contain real, selectable text. Use <strong>Word (.docx)</strong> when a recruiter or job portal asks for an editable file, and{" "}
          <strong>PDF</strong> when you want the layout to look identical everywhere.
        </p>
      </SeoBlock>
    </>
  );
}
