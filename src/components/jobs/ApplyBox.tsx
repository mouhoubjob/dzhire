"use client";

import { Check, CheckCircle2, Circle, Loader2, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import type { ApplicationStatus } from "@/lib/jobs/types";

const T = {
  en: {
    title: "Apply for this job",
    loginText: "Create a free account or log in to apply with your video and CV.",
    login: "Log in / Sign up",
    needs: "To apply, you need:",
    video: "Your 60-second video",
    cv: "Your PDF CV",
    complete: "Complete my profile",
    message: "Message to the company (optional)",
    messagePh: "Why are you interested in this job?",
    consent: (c: string) => `By applying, you share your profile, video, CV, email and phone with ${c} only. You can withdraw your application at any time.`,
    send: "Send my application",
    done: "Application sent",
    doneText: (c: string) => `Only ${c} can see it. We'll email you if they accept it.`,
    track: "See my applications",
    statuses: { sent: "Waiting for the company's answer", accepted: "Accepted — the company will contact you", declined: "Not selected" } as Record<ApplicationStatus, string>,
    fail: "Could not send your application. Please try again.",
    own: "This is your own job.",
    manage: "See the applications",
    closed: "This job no longer accepts applications.",
  },
  fr: {
    title: "Postuler à cette offre",
    loginText: "Créez un compte gratuit ou connectez-vous pour postuler avec votre vidéo et votre CV.",
    login: "Connexion / Inscription",
    needs: "Pour postuler, il vous faut :",
    video: "Votre vidéo de 60 secondes",
    cv: "Votre CV en PDF",
    complete: "Compléter mon profil",
    message: "Message à l'entreprise (facultatif)",
    messagePh: "Pourquoi ce poste vous intéresse-t-il ?",
    consent: (c: string) => `En postulant, vous partagez votre profil, votre vidéo, votre CV, votre e-mail et votre téléphone uniquement avec ${c}. Vous pouvez retirer votre candidature à tout moment.`,
    send: "Envoyer ma candidature",
    done: "Candidature envoyée",
    doneText: (c: string) => `Seule l'entreprise ${c} peut la voir. Nous vous enverrons un e-mail si elle l'accepte.`,
    track: "Voir mes candidatures",
    statuses: { sent: "En attente de la réponse de l'entreprise", accepted: "Acceptée — l'entreprise va vous contacter", declined: "Non retenue" } as Record<ApplicationStatus, string>,
    fail: "Impossible d'envoyer votre candidature. Veuillez réessayer.",
    own: "C'est votre propre offre.",
    manage: "Voir les candidatures",
    closed: "Cette offre n'accepte plus de candidatures.",
  },
  ar: {
    title: "قدّم لهذه الوظيفة",
    loginText: "أنشئ حسابًا مجانيًا أو ادخل إلى حسابك لتقدّم طلبك بالفيديو والسيرة الذاتية.",
    login: "الدخول / التسجيل",
    needs: "لتقديم طلبك، تحتاج إلى:",
    video: "فيديو من 60 ثانية",
    cv: "سيرة ذاتية بصيغة PDF",
    complete: "أكمل ملفي",
    message: "رسالة إلى الشركة (اختياري)",
    messagePh: "لماذا تهمك هذه الوظيفة؟",
    consent: (c: string) => `عند إرسال الطلب، تصل معلوماتك والفيديو والسيرة الذاتية والبريد والهاتف إلى ${c} وحدها. ويمكنك سحب طلبك في أي وقت.`,
    send: "إرسال طلبي",
    done: "أُرسل الطلب",
    doneText: (c: string) => `لا يراه أحد غير ${c}. سنراسلك بالبريد الإلكتروني إذا قُبل طلبك.`,
    track: "متابعة طلباتي",
    statuses: { sent: "في انتظار رد الشركة", accepted: "مقبول، وستتصل بك الشركة", declined: "لم يُقبل الطلب" } as Record<ApplicationStatus, string>,
    fail: "تعذّر إرسال طلبك. حاول مرة أخرى.",
    own: "هذه وظيفة نشرتها أنت.",
    manage: "عرض الطلبات",
    closed: "لم تعد هذه الوظيفة تستقبل الطلبات.",
  },
};

export function ApplyBox({
  jobId,
  company,
  open,
  signedIn,
  own,
  hasVideo,
  hasCv,
  status: initial,
}: {
  jobId: string;
  company: string;
  open: boolean;
  signedIn: boolean;
  own: boolean;
  hasVideo: boolean;
  hasCv: boolean;
  status: ApplicationStatus | null;
}) {
  const t = useT(T);
  const toast = useToast();
  const [status, setStatus] = useState(initial);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    // Sent through the server so the company also gets an email.
    const res = await fetch("/api/jobs/apply", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
      body: JSON.stringify({ jobId, message: message.trim() }),
    }).catch(() => null);
    setBusy(false);
    if (!res || (!res.ok && res.status !== 409)) return toast.error(t.fail);
    setStatus("sent");
    toast.success(t.done);
  };

  const box = "card p-6";
  if (own)
    return (
      <div className={box}>
        <p className="font-semibold text-ink">{t.own}</p>
        <Link href={t.href(`/employers/jobs/${jobId}`)} className="btn-primary mt-4 w-full">{t.manage}</Link>
      </div>
    );
  if (status)
    return (
      <div className={box}>
        <h2 className="flex items-center gap-2 text-lg font-bold"><CheckCircle2 className="h-5 w-5 text-forest" /> {t.done}</h2>
        <p className="mt-2 font-semibold text-ink">{t.statuses[status]}</p>
        {status === "sent" && <p className="mt-1 text-sm text-muted">{t.doneText(company)}</p>}
        <Link href={`${t.href("/video-profile")}#applications`} className="btn-secondary mt-4 w-full">{t.track}</Link>
      </div>
    );
  if (!open) return <p className={`${box} text-muted`}>{t.closed}</p>;
  if (!signedIn)
    return (
      <div className={box}>
        <h2 className="text-lg font-bold">{t.title}</h2>
        <p className="mt-2 text-sm text-muted">{t.loginText}</p>
        <Link href={`${t.href("/login")}?next=${t.href(`/jobs/${jobId}`)}`} className="btn-primary mt-4 w-full">{t.login}</Link>
      </div>
    );
  if (!hasVideo || !hasCv)
    return (
      <div className={box}>
        <h2 className="text-lg font-bold">{t.title}</h2>
        <p className="mt-2 text-sm text-muted">{t.needs}</p>
        <ul className="mt-3 space-y-2">
          {([[hasVideo, t.video], [hasCv, t.cv]] as const).map(([ok, label]) => (
            <li key={label} className="flex items-center gap-2 font-semibold text-ink">
              {ok ? <Check className="h-5 w-5 text-forest" /> : <Circle className="h-5 w-5 text-grey" />} {label}
            </li>
          ))}
        </ul>
        <Link href={`${t.href("/video-profile")}?job=${jobId}`} className="btn-primary mt-5 w-full">{t.complete}</Link>
      </div>
    );
  return (
    <div className={box}>
      <h2 className="text-lg font-bold">{t.title}</h2>
      <label className="label mt-4" htmlFor="apply-msg">{t.message}</label>
      <textarea id="apply-msg" className="input min-h-28 text-sm" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={600} placeholder={t.messagePh} />
      <p className="mt-3 text-sm text-muted">{t.consent(company)}</p>
      <button type="button" className="btn-primary mt-4 w-full" onClick={send} disabled={busy}>
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t.send}
      </button>
    </div>
  );
}
