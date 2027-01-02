"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/LangProvider";

const T = {
  en: { generic: "Something went wrong.", sent: "Message sent", thanks: (e: string) => `Thanks for reaching out — we'll reply to ${e} as soon as possible.`, name: "Name", email: "Email", subject: "Subject", message: "Message", send: "Send message" },
  fr: { generic: "Une erreur est survenue.", sent: "Message envoyé", thanks: (e: string) => `Merci pour votre message — nous répondrons à ${e} dès que possible.`, name: "Nom", email: "E-mail", subject: "Objet", message: "Message", send: "Envoyer le message" },
  ar: { generic: "حدث خطأ.", sent: "أُرسلت الرسالة", thanks: (e: string) => `شكرًا لتواصلك معنا. سنرد عليك في أقرب وقت على ${e}.`, name: "الاسم", email: "البريد الإلكتروني", subject: "الموضوع", message: "الرسالة", send: "إرسال الرسالة" },
};

export function ContactForm({ fallbackEmail }: { fallbackEmail: string }) {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const t = useT(T);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setState("sending");
    const res = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json", "x-dzhire-lang": t.lang }, body: JSON.stringify(form) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setState("idle");
      setError(data.error || t.generic);
      return;
    }
    setState("sent");
  };

  if (state === "sent")
    return (
      <div className="card p-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-12 w-12 text-fresh" />
        <h2 className="mt-4 text-2xl font-bold">{t.sent}</h2>
        <p className="mt-2 text-muted">{t.thanks(form.email)}</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="c-name" className="label">{t.name}</label>
          <input id="c-name" required className="input" value={form.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-email" className="label">{t.email}</label>
          <input id="c-email" type="email" required className="input" value={form.email} onChange={set("email")} autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor="c-subject" className="label">{t.subject}</label>
        <input id="c-subject" className="input" value={form.subject} onChange={set("subject")} />
      </div>
      <div>
        <label htmlFor="c-msg" className="label">{t.message}</label>
        <textarea id="c-msg" required minLength={10} rows={6} className="input resize-y" value={form.message} onChange={set("message")} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" value={form.website} onChange={set("website")} />
      {error && (
        <p role="alert" className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]">
          {error}{" "}
          {fallbackEmail && (
            <a href={`mailto:${fallbackEmail}`} className="underline">
              {fallbackEmail}
            </a>
          )}
        </p>
      )}
      <button className="btn-primary h-12 w-full sm:w-auto" disabled={state === "sending"}>
        {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t.send}
      </button>
    </form>
  );
}
