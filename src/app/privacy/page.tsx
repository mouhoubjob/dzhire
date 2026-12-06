import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How DZHire processes, stores and protects your CV and personal data.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "6 December 2026";

export default function PrivacyPage() {
  return (
    <article className="container-page max-w-3xl py-14 sm:py-20">
      <p className="text-sm font-semibold text-forest">Legal</p>
      <h1 className="mt-2 text-4xl font-extrabold">Privacy Policy</h1>
      <p className="mt-2 text-sm text-muted">Last updated: {UPDATED}</p>

      <div className="mt-10 space-y-8 leading-relaxed text-muted [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink [&_ul]:mt-3 [&_ul]:space-y-1.5">
        <section>
          <p>
            Your CV contains sensitive personal information. This policy explains what DZHire collects, how it is processed and the choices you
            have. In short: <strong>we never sell your data, we never use your CV to train AI models, and uploaded files are not stored.</strong>
          </p>
        </section>

        <section>
          <h2>1. Using DZHire as a guest</h2>
          <ul>
            <li>
              <strong>CV Builder:</strong> your CV is saved only in your own browser&apos;s local storage. It is not sent to our servers unless you
              export it, run a check, or save it to an account.
            </li>
            <li>
              <strong>ATS Checker and CV Optimizer:</strong> uploaded files (PDF, DOCX, TXT, max 5 MB) are processed in memory on our server to
              extract text. The file itself is discarded immediately after processing and never written to storage.
            </li>
            <li>Guest analyses are not kept after you leave the page.</li>
          </ul>
        </section>

        <section>
          <h2>2. If you create an account</h2>
          <ul>
            <li>We store your email address, name and an encrypted password through our authentication provider (Supabase).</li>
            <li>We store the CVs you choose to save and the results of your analyses and optimizations, so you can view them in your dashboard.</li>
            <li>Your data is protected by row-level security: only you can read, change or delete it.</li>
            <li>
              You can delete any saved item, or your entire account and all associated data, at any time from your{" "}
              <Link href="/dashboard" className="text-forest underline">
                dashboard
              </Link>
              .
            </li>
          </ul>
        </section>

        <section>
          <h2>3. AI processing</h2>
          <p>
            When AI features are enabled, the text of your CV and any job description you provide are sent to our AI provider (Anthropic) solely to
            generate your results. Under the provider&apos;s commercial terms, API inputs are not used to train their models. We do not use your
            CVs to train any AI models.
          </p>
        </section>

        <section>
          <h2>4. Service providers</h2>
          <ul>
            <li>Hosting: Vercel (application hosting and server functions).</li>
            <li>Database and authentication: Supabase (PostgreSQL).</li>
            <li>AI: Anthropic (Claude API), only when AI features are used.</li>
            <li>
              Visitor statistics: Vercel Web Analytics. It counts page views, referring sites, country, browser and device type in aggregate. It
              uses no cookies, does not track you across other sites, and does not record the contents of your CV.
            </li>
          </ul>
        </section>

        <section>
          <h2>5. Security</h2>
          <ul>
            <li>All traffic is encrypted with HTTPS.</li>
            <li>Uploads are validated by file type and size and processed server-side; secret keys are never exposed to the browser.</li>
            <li>API endpoints are rate-limited to prevent abuse.</li>
          </ul>
        </section>

        <section>
          <h2>6. Cookies</h2>
          <p>
            We use only essential cookies to keep you logged in. Our visitor statistics (Vercel Web Analytics) are cookieless. If we ever add
            analytics that use cookies, we will update this policy and ask for consent where required.
          </p>
        </section>

        <section>
          <h2>7. Your rights</h2>
          <p>
            You can access, correct, export or delete your data. Most actions are available directly in your dashboard; for anything else, use our{" "}
            <Link href="/contact" className="text-forest underline">
              contact form
            </Link>
            .
          </p>
        </section>

        <section>
          <h2>8. Changes</h2>
          <p>We may update this policy. Material changes will be announced on this page with a new “last updated” date.</p>
        </section>
      </div>
    </article>
  );
}
