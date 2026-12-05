import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms that apply when you use DZHire's CV builder, ATS checker and CV optimizer.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <article className="container-page max-w-3xl py-14 sm:py-20">
      <p className="text-sm font-semibold text-forest">Legal</p>
      <h1 className="mt-2 text-4xl font-extrabold">Terms and Conditions</h1>
      <p className="mt-2 text-sm text-muted">Last updated: 5 December 2026</p>

      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <h2>1. The service</h2>
          <p>
            DZHire provides online tools to build CVs, assess their compatibility with applicant tracking systems (ATS) and tailor them to job
            descriptions. By using DZHire you agree to these terms.
          </p>
        </section>
        <section>
          <h2>2. Scores and AI suggestions</h2>
          <ul>
            <li>The ATS score is a DZHire compatibility assessment based on transparent criteria. It is not a score from any specific ATS software.</li>
            <li>The job match score estimates relevance to a posting. It does not predict or guarantee interviews or hiring decisions.</li>
            <li>
              AI suggestions may contain mistakes. You are responsible for reviewing your CV and making sure everything in it is accurate and true.
            </li>
          </ul>
        </section>
        <section>
          <h2>3. Your content</h2>
          <p>
            You keep all rights to your CV and the content you provide. You give DZHire permission to process it only to deliver the service to
            you. You must not upload content you have no right to use, or content that is unlawful.
          </p>
        </section>
        <section>
          <h2>4. Accounts</h2>
          <p>
            Keep your login details secure. You may delete your account at any time from the dashboard. We may suspend accounts used for abuse, such
            as automated scraping or attempts to disrupt the service.
          </p>
        </section>
        <section>
          <h2>5. Free use and limits</h2>
          <p>Core tools are free. To keep the service reliable for everyone, we apply fair-use limits, such as a number of analyses per minute.</p>
        </section>
        <section>
          <h2>6. Liability</h2>
          <p>
            DZHire is provided “as is”. To the extent permitted by law, we are not liable for indirect losses or for outcomes of job applications.
          </p>
        </section>
        <section>
          <h2>7. Contact</h2>
          <p>
            Questions about these terms? Reach us through the{" "}
            <Link href="/contact" className="text-forest underline">
              contact page
            </Link>
            .
          </p>
        </section>
      </div>
    </article>
  );
}
