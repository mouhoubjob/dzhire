import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { AuthForm } from "@/components/auth/AuthForm";
import { LogoMark } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: "Log in or Sign up",
  description: "Log in to DZHire to save your CVs, ATS analyses and optimized CVs in your private dashboard.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  return (
    <section className="container-page grid min-h-[calc(100dvh-4rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <LogoMark size={52} />
        <h1 className="mt-6 text-4xl font-extrabold">Your career toolkit, saved in one place.</h1>
        <p className="mt-4 max-w-md text-lg text-muted">A free DZHire account keeps your work safe and private.</p>
        <ul className="mt-8 space-y-3">
          {[
            "Save and edit multiple CVs",
            "Keep a history of your ATS scores",
            "Re-download every optimized CV",
            "Delete your documents and account anytime",
          ].map((t) => (
            <li key={t} className="flex items-center gap-3 text-ink">
              <CheckCircle2 className="h-5 w-5 text-fresh" /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-8 max-w-md rounded-xl bg-fresh-50 p-4 text-sm text-muted">
          No account? You can still use every tool as a guest. Guest CVs are saved only in your browser, and guest analyses aren&apos;t kept.
        </p>
      </div>
      <div className="card mx-auto w-full max-w-md p-7 sm:p-9">
        <h1 className="mb-6 text-2xl font-extrabold lg:hidden">Welcome to DZHire</h1>
        <Suspense>
          <AuthForm initialMode={mode === "signup" ? "signup" : "signin"} />
        </Suspense>
      </div>
    </section>
  );
}
