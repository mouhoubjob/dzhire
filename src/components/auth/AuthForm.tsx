"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: {
    notConfigured: "Accounts are not configured yet.",
    notConfiguredText: "The site owner needs to add Supabase keys (see DEPLOYMENT.md). Meanwhile, every tool works as a guest and your CV is saved in this browser.",
    pwShort: "Use at least 8 characters for your password.",
    confirm: "Check your inbox to confirm your email address, then log in.",
    resetSent: "If an account exists for this email, you'll receive a password reset link shortly.",
    generic: "Something went wrong.",
    badLogin: "Incorrect email or password.",
    login: "Log in", signup: "Sign up",
    resetTitle: "Reset your password", resetLead: "Enter your email and we'll send you a reset link.",
    fullName: "Full name", email: "Email", password: "Password", forgot: "Forgot password?",
    hide: "Hide password", show: "Show password", min: "At least 8 characters.",
    create: "Create free account", sendLink: "Send reset link", back: "Back to log in",
    agreeA: "By creating an account you agree to our", terms: "Terms", and: "and", privacy: "Privacy Policy",
  },
  fr: {
    notConfigured: "Les comptes ne sont pas encore configurés.",
    notConfiguredText: "Le propriétaire du site doit ajouter les clés Supabase (voir DEPLOYMENT.md). En attendant, tous les outils fonctionnent en mode invité et votre CV est enregistré dans ce navigateur.",
    pwShort: "Utilisez au moins 8 caractères pour votre mot de passe.",
    confirm: "Consultez votre boîte de réception pour confirmer votre adresse e-mail, puis connectez-vous.",
    resetSent: "Si un compte existe pour cette adresse, vous recevrez bientôt un lien de réinitialisation du mot de passe.",
    generic: "Une erreur est survenue.",
    badLogin: "E-mail ou mot de passe incorrect.",
    login: "Connexion", signup: "Inscription",
    resetTitle: "Réinitialiser votre mot de passe", resetLead: "Saisissez votre e-mail et nous vous enverrons un lien de réinitialisation.",
    fullName: "Nom complet", email: "E-mail", password: "Mot de passe", forgot: "Mot de passe oublié ?",
    hide: "Masquer le mot de passe", show: "Afficher le mot de passe", min: "Au moins 8 caractères.",
    create: "Créer un compte gratuit", sendLink: "Envoyer le lien", back: "Retour à la connexion",
    agreeA: "En créant un compte, vous acceptez nos", terms: "Conditions d'utilisation", and: "et notre", privacy: "Politique de confidentialité",
  },
  ar: {
    notConfigured: "خدمة الحسابات غير مفعّلة بعد.",
    notConfiguredText: "على صاحب الموقع إضافة مفاتيح Supabase (انظر DEPLOYMENT.md). يمكنك في الأثناء استعمال كل الأدوات من دون حساب، وتُحفظ سيرتك في هذا المتصفح.",
    pwShort: "اختر كلمة مرور من 8 أحرف على الأقل.",
    confirm: "افتح بريدك الإلكتروني لتأكيد عنوانك، ثم ادخل إلى حسابك.",
    resetSent: "إذا كان لهذا البريد حساب عندنا، فستصلك بعد قليل رسالة لتغيير كلمة المرور.",
    generic: "حدث خطأ.",
    badLogin: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    login: "تسجيل الدخول", signup: "إنشاء حساب",
    resetTitle: "تغيير كلمة المرور", resetLead: "اكتب بريدك الإلكتروني لنرسل إليك رابطًا لتغييرها.",
    fullName: "الاسم الكامل", email: "البريد الإلكتروني", password: "كلمة المرور", forgot: "نسيت كلمة المرور؟",
    hide: "إخفاء كلمة المرور", show: "إظهار كلمة المرور", min: "8 أحرف على الأقل.",
    create: "أنشئ حسابًا مجانيًا", sendLink: "أرسل الرابط", back: "العودة إلى تسجيل الدخول",
    agreeA: "بإنشاء حساب، أنت توافق على", terms: "شروط الاستخدام", and: "و", privacy: "سياسة الخصوصية",
  },
};

type Mode = "signin" | "signup" | "forgot";

export function AuthForm({ initialMode = "signin" }: { initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const router = useRouter();
  const params = useSearchParams();
  const t = useT(T);
  const dashboard = t.href("/dashboard");
  const next = params.get("next") || dashboard;
  const sb = getSupabaseBrowser();

  if (!sb) {
    return (
      <div className="rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-5 text-sm leading-relaxed text-[#93370D]">
        <p className="font-semibold">{t.notConfigured}</p>
        <p className="mt-1">{t.notConfiguredText}</p>
      </div>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    const origin = window.location.origin;
    try {
      if (mode === "signin") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next);
        router.refresh();
      } else if (mode === "signup") {
        if (password.length < 8) throw new Error(t.pwShort);
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
        });
        if (error) throw error;
        if (data.session) {
          router.replace(dashboard);
          router.refresh();
        } else setInfo(t.confirm);
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=${t.href("/reset-password")}` });
        if (error) throw error;
        setInfo(t.resetSent);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.generic;
      setError(msg === "Invalid login credentials" ? t.badLogin : msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {mode !== "forgot" && (
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-canvas p-1 ring-1 ring-line" role="tablist">
          {(
            [
              ["signin", t.login],
              ["signup", t.signup],
            ] as [Mode, string][]
          ).map(([m, l]) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
                setInfo(null);
              }}
              className={`min-h-10 cursor-pointer rounded-lg text-sm font-semibold transition ${mode === m ? "bg-white text-forest shadow-soft" : "text-muted"}`}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      {mode === "forgot" && (
        <div className="mb-6">
          <h2 className="text-xl font-bold">{t.resetTitle}</h2>
          <p className="mt-1 text-sm text-muted">{t.resetLead}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <label htmlFor="name" className="label">
                {t.fullName}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
                <input id="name" className="input ps-10" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div>
          <label htmlFor="email" className="label">
            {t.email}
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input
              id="email"
              type="email"
              required
              className="input ps-10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
        </div>
        {mode !== "forgot" && (
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="label">
                {t.password}
              </label>
              {mode === "signin" && (
                <button type="button" className="mb-1.5 cursor-pointer text-xs font-semibold text-forest hover:underline" onClick={() => setMode("forgot")}>
                  {t.forgot}
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 start-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
              <input
                id="password"
                type={show ? "text" : "password"}
                required
                minLength={8}
                className="input pe-11 ps-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label={show ? t.hide : t.show}
                className="absolute top-1/2 end-1.5 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-grey hover:text-ink"
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mode === "signup" && <p className="mt-1.5 text-xs text-muted">{t.min}</p>}
          </div>
        )}

        {error && (
          <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="rounded-xl bg-fresh-50 px-4 py-3 text-sm text-forest">
            {info}
          </p>
        )}

        <button type="submit" className="btn-primary h-12 w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === "signin" ? t.login : mode === "signup" ? t.create : t.sendLink}
        </button>

        {mode === "forgot" && (
          <button type="button" className="w-full cursor-pointer text-sm font-semibold text-forest hover:underline" onClick={() => setMode("signin")}>
            {t.back}
          </button>
        )}
        {mode === "signup" && (
          <p className="text-center text-xs text-muted">
            {t.agreeA}{" "}
            <Link href={t.href("/terms")} className="text-forest underline">
              {t.terms}
            </Link>{" "}
            {t.and}{" "}
            <Link href={t.href("/privacy")} className="text-forest underline">
              {t.privacy}
            </Link>
            .
          </p>
        )}
      </form>
    </div>
  );
}
