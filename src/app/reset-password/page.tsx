"use client";

import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw.length < 8) return setError("Use at least 8 characters.");
    if (pw !== pw2) return setError("The passwords don't match.");
    const sb = getSupabaseBrowser();
    if (!sb) return setError("Accounts are not configured.");
    setLoading(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) return setError(error.message);
    router.replace("/dashboard?reset=1");
  };

  return (
    <section className="container-page grid min-h-[70dvh] place-items-center py-16">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-extrabold">Choose a new password</h1>
        <div>
          <label htmlFor="pw" className="label">
            New password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input id="pw" type="password" className="input pl-10" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <div>
          <label htmlFor="pw2" className="label">
            Confirm password
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input id="pw2" type="password" className="input pl-10" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
            {error}
          </p>
        )}
        <button className="btn-primary h-12 w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} Update password
        </button>
      </form>
    </section>
  );
}
