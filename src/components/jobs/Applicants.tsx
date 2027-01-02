"use client";

import { Briefcase, Check, FileText, Loader2, Mail, MapPin, Phone, Play, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { arCount } from "@/i18n/config";
import { useT } from "@/i18n/LangProvider";
import { jobDate, type Application, type ApplicationStatus } from "@/lib/jobs/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { openSignedCv } from "@/lib/talent/cv";
import { SIGNED_URL_SECONDS, VIDEO_BUCKET, type CandidateProfile } from "@/lib/talent/types";

const T = {
  en: {
    none: "No applications yet. They appear here as soon as a candidate applies, and you get an email.",
    years: (n: number) => (n === 0 ? "No experience yet" : `${n} year${n === 1 ? "" : "s"} of experience`),
    video: "Video",
    cv: "CV",
    videoFail: "This video can't be played right now.",
    cvFail: "This CV can't be opened right now.",
    accept: "Accept",
    decline: "Decline",
    statuses: { sent: "New", accepted: "Accepted", declined: "Declined" } as Record<ApplicationStatus, string>,
    acceptedToast: "Application accepted — the candidate is notified by email",
    fail: "Something went wrong. Please try again.",
    close: "Close",
  },
  fr: {
    none: "Aucune candidature pour l'instant. Elles apparaissent ici dès qu'un candidat postule, et vous recevez un e-mail.",
    years: (n: number) => (n === 0 ? "Pas encore d'expérience" : `${n} an${n > 1 ? "s" : ""} d'expérience`),
    video: "Vidéo",
    cv: "CV",
    videoFail: "Cette vidéo ne peut pas être lue pour le moment.",
    cvFail: "Ce CV ne peut pas être ouvert pour le moment.",
    accept: "Accepter",
    decline: "Refuser",
    statuses: { sent: "Nouvelle", accepted: "Acceptée", declined: "Refusée" } as Record<ApplicationStatus, string>,
    acceptedToast: "Candidature acceptée — le candidat est prévenu par e-mail",
    fail: "Une erreur est survenue. Veuillez réessayer.",
    close: "Fermer",
  },
  ar: {
    none: "لا توجد طلبات بعد. تظهر هنا فور تقديمها، ويصلك إشعار بالبريد الإلكتروني.",
    years: (n: number) => (n === 0 ? "من دون خبرة بعد" : `الخبرة: ${arCount(n, "سنة واحدة", "سنتان", "سنوات", "سنة")}`),
    video: "الفيديو",
    cv: "السيرة الذاتية",
    videoFail: "تعذّر تشغيل الفيديو الآن.",
    cvFail: "تعذّر فتح السيرة الذاتية الآن.",
    accept: "قبول",
    decline: "رفض",
    statuses: { sent: "جديد", accepted: "مقبول", declined: "مرفوض" } as Record<ApplicationStatus, string>,
    acceptedToast: "قُبل الطلب، وأُبلغ المترشح بالبريد الإلكتروني",
    fail: "حدث خطأ. حاول مرة أخرى.",
    close: "إغلاق",
  },
};

export type Applicant = Pick<Application, "id" | "candidate_id" | "message" | "status" | "created_at"> & {
  profile: Pick<
    CandidateProfile,
    "full_name" | "headline" | "wilaya" | "experience_years" | "skills" | "languages" | "about" | "video_path" | "cv_path"
  >;
  email: string | null;
  phone: string | null;
};

export function Applicants({ rows: initial }: { rows: Applicant[] }) {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [rows, setRows] = useState(initial);
  const [playing, setPlaying] = useState<{ name: string; url: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  if (!sb) return null;

  const play = async (a: Applicant) => {
    if (!a.profile.video_path) return;
    setBusy("video" + a.id);
    const { data } = await sb.storage.from(VIDEO_BUCKET).createSignedUrl(a.profile.video_path, SIGNED_URL_SECONDS);
    setBusy(null);
    if (!data?.signedUrl) return toast.error(t.videoFail);
    setPlaying({ name: a.profile.full_name, url: data.signedUrl });
  };

  const openCv = async (a: Applicant) => {
    if (!a.profile.cv_path) return;
    setBusy("cv" + a.id);
    const ok = await openSignedCv(sb, a.profile.cv_path);
    setBusy(null);
    if (!ok) toast.error(t.cvFail);
  };

  const answer = async (id: string, status: "accepted" | "declined") => {
    setBusy(status + id);
    // Sent through the server so the candidate gets an email when accepted.
    const res = await fetch("/api/jobs/answer", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
      body: JSON.stringify({ id, status }),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) return toast.error(t.fail);
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    if (status === "accepted") toast.success(t.acceptedToast);
  };

  const icon = (key: string, Icon: typeof Play) => (busy === key ? <Loader2 className="h-4 w-4 animate-spin" /> : <Icon className="h-4 w-4" />);

  if (rows.length === 0) return <p className="card p-8 text-center text-sm text-muted">{t.none}</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {rows.map((a) => {
        const p = a.profile;
        return (
          <article key={a.id} className="card flex flex-col p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-bold break-words text-ink">{p.full_name}</h2>
                <p className="text-sm font-semibold break-words text-forest">{p.headline}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  a.status === "sent" ? "bg-forest text-white" : a.status === "accepted" ? "bg-fresh-50 text-forest" : "bg-canvas text-muted"
                }`}
              >
                {t.statuses[a.status]}
              </span>
            </div>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {p.wilaya && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {p.wilaya}</span>}
              <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" /> {t.years(p.experience_years)}</span>
              <span>{jobDate(a.created_at, t.lang)}</span>
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="btn-primary px-3 text-sm" onClick={() => play(a)} disabled={!!busy || !p.video_path}>
                {icon("video" + a.id, Play)} {t.video}
              </button>
              <button type="button" className="btn-secondary px-3 text-sm" onClick={() => openCv(a)} disabled={!!busy || !p.cv_path}>
                {icon("cv" + a.id, FileText)} {t.cv}
              </button>
            </div>

            {(p.skills.length > 0 || p.languages.length > 0) && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {p.skills.map((s) => (
                  <span key={"s" + s} className="rounded-full bg-fresh-50 px-2.5 py-0.5 text-xs font-medium text-forest">{s}</span>
                ))}
                {p.languages.map((s) => (
                  <span key={"l" + s} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{s}</span>
                ))}
              </div>
            )}
            {p.about && <p className="mt-3 text-sm break-words text-muted">{p.about}</p>}
            {a.message && <p className="mt-3 rounded-xl bg-canvas p-3 text-sm break-words whitespace-pre-line text-ink">{a.message}</p>}

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
              {a.email && (
                <a href={`mailto:${a.email}`} className="inline-flex items-center gap-2 font-semibold break-all text-forest">
                  <Mail className="h-4 w-4 shrink-0" /> {a.email}
                </a>
              )}
              {a.phone && (
                <a href={`tel:${a.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-2 font-semibold text-forest">
                  <Phone className="h-4 w-4 shrink-0" /> {a.phone}
                </a>
              )}
            </div>

            <div className="mt-auto flex gap-2 pt-4">
              {a.status !== "accepted" && (
                <button type="button" className="btn-secondary px-4 text-sm" onClick={() => answer(a.id, "accepted")} disabled={!!busy}>
                  {icon("accepted" + a.id, Check)} {t.accept}
                </button>
              )}
              {a.status !== "declined" && (
                <button type="button" className="btn-ghost px-4 text-sm hover:text-danger" onClick={() => answer(a.id, "declined")} disabled={!!busy}>
                  {icon("declined" + a.id, X)} {t.decline}
                </button>
              )}
            </div>
          </article>
        );
      })}

      {playing && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-deep-900/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={playing.name} onClick={() => setPlaying(null)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between text-white">
              <p className="font-semibold">{playing.name}</p>
              <button type="button" className="btn bg-white text-ink" onClick={() => setPlaying(null)}>
                <X className="h-4 w-4" /> {t.close}
              </button>
            </div>
            <video
              src={playing.url}
              className="aspect-video w-full rounded-2xl bg-black"
              controls
              autoPlay
              playsInline
              controlsList="nodownload"
              onContextMenu={(e) => e.preventDefault()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
