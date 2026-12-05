"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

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
  const next = params.get("next") || "/dashboard";
  const sb = getSupabaseBrowser();

  if (!sb) {
    return (
      <div className="rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-5 text-sm leading-relaxed text-[#93370D]">
        <p className="font-semibold">Accounts are not configured yet.</p>
        <p className="mt-1">
          The site owner needs to add Supabase keys (see <code>DEPLOYMENT.md</code>). Meanwhile, every tool works as a guest and your CV is saved in
          this browser.
        </p>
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
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        const { data, error } = await sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: name }, emailRedirectTo: `${origin}/auth/callback?next=/dashboard` },
        });
        if (error) throw error;
        if (data.session) {
          router.replace("/dashboard");
          router.refresh();
        } else setInfo("Check your inbox to confirm your email address, then log in.");
      } else {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${origin}/auth/callback?next=/reset-password` });
        if (error) throw error;
        setInfo("If an account exists for this email, you'll receive a password reset link shortly.");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setError(msg === "Invalid login credentials" ? "Incorrect email or password." : msg);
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
              ["signin", "Log in"],
              ["signup", "Sign up"],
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
          <h2 className="text-xl font-bold">Reset your password</h2>
          <p className="mt-1 text-sm text-muted">Enter your email and we&apos;ll send you a reset link.</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate>
        <AnimatePresence initial={false}>
          {mode === "signup" && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <label htmlFor="name" className="label">
                Full name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
                <input id="name" className="input pl-10" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
            <input
              id="email"
              type="email"
              required
              className="input pl-10"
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
                Password
              </label>
              {mode === "signin" && (
                <button type="button" className="mb-1.5 cursor-pointer text-xs font-semibold text-forest hover:underline" onClick={() => setMode("forgot")}>
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-grey" />
              <input
                id="password"
                type={show ? "text" : "password"}
                required
                minLength={8}
                className="input pr-11 pl-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-1.5 grid h-9 w-9 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-grey hover:text-ink"
                onClick={() => setShow((v) => !v)}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {mode === "signup" && <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>}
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
          {mode === "signin" ? "Log in" : mode === "signup" ? "Create free account" : "Send reset link"}
        </button>

        {mode === "forgot" && (
          <button type="button" className="w-full cursor-pointer text-sm font-semibold text-forest hover:underline" onClick={() => setMode("signin")}>
            Back to log in
          </button>
        )}
        {mode === "signup" && (
          <p className="text-center text-xs text-muted">
            By creating an account you agree to our{" "}
            <Link href="/terms" className="text-forest underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-forest underline">
              Privacy Policy
            </Link>
            .
          </p>
        )}
      </form>
    </div>
  );
}
