"use client";

import { Loader2, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    short: "Use at least 8 characters.",
    mismatch: "The passwords don't match.",
    notConfigured: "Accounts are not configured.",
    title: "Choose a new password",
    pw: "New password",
    pw2: "Confirm password",
    submit: "Update password",
  },
  fr: {
    short: "Utilisez au moins 8 caractères.",
    mismatch: "Les mots de passe ne correspondent pas.",
    notConfigured: "Les comptes ne sont pas configurés.",
    title: "Choisissez un nouveau mot de passe",
    pw: "Nouveau mot de passe",
    pw2: "Confirmer le mot de passe",
    submit: "Mettre à jour le mot de passe",
  },
  ar: {
    short: "اكتب 8 أحرف على الأقل.",
    mismatch: "كلمتا المرور غير متطابقتين.",
    notConfigured: "خدمة الحسابات غير مفعّلة.",
    title: "اختر كلمة مرور جديدة",
    pw: "كلمة المرور الجديدة",
    pw2: "تأكيد كلمة المرور",
    submit: "تغيير كلمة المرور",
  },
};

export default function ResetPasswordPage() {
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const t = useT(T);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (pw.length < 8) return setError(t.short);
    if (pw !== pw2) return setError(t.mismatch);
    const sb = getSupabaseBrowser();
    if (!sb) return setError(t.notConfigured);
    setLoading(true);
    const { error } = await sb.auth.updateUser({ password: pw });
    setLoading(false);
    if (error) return setError(error.message);
    router.replace(`${t.href("/dashboard")}?reset=1`);
  };

  return (
    <section className="container-page grid min-h-[70dvh] place-items-center py-16">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 p-8">
        <h1 className="text-2xl font-extrabold">{t.title}</h1>
        <div>
          <label htmlFor="pw" className="label">
            {t.pw}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input id="pw" type="password" className="input ps-10" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        <div>
          <label htmlFor="pw2" className="label">
            {t.pw2}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input id="pw2" type="password" className="input ps-10" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
          </div>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
            {error}
          </p>
        )}
        <button className="btn-primary h-12 w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />} {t.submit}
        </button>
      </form>
    </section>
  );
}
