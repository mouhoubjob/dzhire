import type { Metadata } from "next";
import { Mail, MessageSquare } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { PageHero } from "@/components/ui/PageHero";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions, feedback or partnership ideas? Contact the DZHire team.",
  alternates: { canonical: "/contact" },
};

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow={
          <>
            <MessageSquare className="h-3.5 w-3.5" /> Contact
          </>
        }
        title="We'd love to hear from you"
        description="Questions about your CV, feedback on DZHire or partnership ideas — send us a message."
      />
      <section className="container-page grid max-w-5xl gap-8 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-bold">Support</h2>
            <p className="mt-2 text-sm text-muted">We usually reply within 2 business days.</p>
            {EMAIL && (
              <a href={`mailto:${EMAIL}`} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline">
                <Mail className="h-4 w-4" /> {EMAIL}
              </a>
            )}
          </div>
          <div className="card p-6">
            <h2 className="font-bold">Privacy requests</h2>
            <p className="mt-2 text-sm text-muted">
              Logged-in users can delete documents and their account from the dashboard. For anything else, use this form and choose “Privacy” as
              the subject.
            </p>
          </div>
        </div>
        <ContactForm fallbackEmail={EMAIL} />
      </section>
    </>
  );
}
