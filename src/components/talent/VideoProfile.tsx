"use client";

import { Building2, Check, EyeOff, Eye, Loader2, Lock, Save, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { WILAYAS, wilayaLabel } from "@/lib/talent/wilayas";
import {
  SIGNED_URL_SECONDS,
  VIDEO_BUCKET,
  extForMime,
  toList,
  type CandidateProfile,
  type ContactRequest,
} from "@/lib/talent/types";
import { CV_BUCKET } from "@/lib/talent/cv";
import { CvPicker, type PendingCv } from "./CvPicker";
import { VideoRecorder, type RecordedVideo } from "./VideoRecorder";

const T = {
  en: {
    notConfigured: "Accounts aren't configured on this server yet, so video profiles can't be saved. Setup steps are in DEPLOYMENT.md.",
    loginTitle: "Create your free video profile",
    loginText: "Log in or create a free account to record your 60-second introduction. Your video stays private until you decide to show it to verified employers.",
    login: "Log in / Sign up",
    step1: "1. Your profile",
    step2: "2. Your 60-second video",
    step3: "3. Your CV",
    step4: "4. Visibility",
    fullName: "Full name",
    headline: "Job you're looking for",
    headlinePh: "e.g. Sales assistant, Electrician, Accountant",
    wilaya: "Wilaya",
    choose: "Choose…",
    exp: "Years of experience",
    skills: "Skills (comma separated)",
    skillsPh: "e.g. Customer service, Excel, Driving licence B",
    langs: "Languages (comma separated)",
    langsPh: "e.g. Arabic, French, English, Tamazight",
    about: "Short description (optional)",
    phone: "Phone (private — shared only with employers you accept)",
    current: "Your current video",
    replace: "Record or upload below to replace it.",
    deleteVideo: "Delete video",
    confirmDelete: "Delete your video? Employers will no longer see your profile.",
    visibleOn: "Visible to verified employers",
    visibleOff: "Hidden — only you can see it",
    visibleHint: "Only employers whose company DZHire has checked can watch your video. Your email and phone are never listed on your profile: an employer must send a request, and you decide.",
    needVideo: "Add a video to make your profile visible.",
    save: "Save my profile",
    saving: "Saving…",
    uploading: "Uploading video…",
    saved: "Profile saved",
    saveFail: "Could not save your profile. Please try again.",
    uploadFail: "The video upload failed. Check your connection and try again.",
    required: "Fill in your name and the job you're looking for.",
    deleted: "Video deleted",
    uploadingCv: "Uploading CV…",
    cvUploadFail: "The CV upload failed. Check your connection and try again.",
    confirmDeleteCv: "Delete your CV? Employers will no longer be able to open it.",
    cvDeleted: "CV deleted",
    requests: "Contact requests from employers",
    noRequests: "No requests yet. When a verified employer wants to contact you, it appears here.",
    accept: "Share my contact and CV",
    decline: "Decline",
    accepted: "Accepted — they can see your email, phone and CV",
    declinedLabel: "Declined",
    answerFail: "Could not answer this request.",
    company: "Company",
  },
  fr: {
    notConfigured: "Les comptes ne sont pas encore configurés sur ce serveur : les profils vidéo ne peuvent donc pas être enregistrés. Les étapes de configuration figurent dans DEPLOYMENT.md.",
    loginTitle: "Créez votre profil vidéo gratuit",
    loginText: "Connectez-vous ou créez un compte gratuit pour enregistrer votre présentation de 60 secondes. Votre vidéo reste privée jusqu'à ce que vous décidiez de la montrer aux employeurs vérifiés.",
    login: "Connexion / Inscription",
    step1: "1. Votre profil",
    step2: "2. Votre vidéo de 60 secondes",
    step3: "3. Votre CV",
    step4: "4. Visibilité",
    fullName: "Nom complet",
    headline: "Poste recherché",
    headlinePh: "ex. Vendeur, Électricien, Comptable",
    wilaya: "Wilaya",
    choose: "Choisir…",
    exp: "Années d'expérience",
    skills: "Compétences (séparées par des virgules)",
    skillsPh: "ex. Service client, Excel, Permis B",
    langs: "Langues (séparées par des virgules)",
    langsPh: "ex. Arabe, Français, Anglais, Tamazight",
    about: "Courte description (facultatif)",
    phone: "Téléphone (privé — partagé uniquement avec les employeurs que vous acceptez)",
    current: "Votre vidéo actuelle",
    replace: "Enregistrez ou importez ci-dessous pour la remplacer.",
    deleteVideo: "Supprimer la vidéo",
    confirmDelete: "Supprimer votre vidéo ? Les employeurs ne verront plus votre profil.",
    visibleOn: "Visible par les employeurs vérifiés",
    visibleOff: "Masqué — vous seul pouvez le voir",
    visibleHint: "Seuls les employeurs dont DZHire a vérifié l'entreprise peuvent voir votre vidéo. Votre e-mail et votre téléphone ne sont jamais affichés sur votre profil : l'employeur doit envoyer une demande, et c'est vous qui décidez.",
    needVideo: "Ajoutez une vidéo pour rendre votre profil visible.",
    save: "Enregistrer mon profil",
    saving: "Enregistrement…",
    uploading: "Envoi de la vidéo…",
    saved: "Profil enregistré",
    saveFail: "Impossible d'enregistrer votre profil. Veuillez réessayer.",
    uploadFail: "L'envoi de la vidéo a échoué. Vérifiez votre connexion et réessayez.",
    required: "Indiquez votre nom et le poste recherché.",
    deleted: "Vidéo supprimée",
    uploadingCv: "Envoi du CV…",
    cvUploadFail: "L'envoi du CV a échoué. Vérifiez votre connexion et réessayez.",
    confirmDeleteCv: "Supprimer votre CV ? Les employeurs ne pourront plus l'ouvrir.",
    cvDeleted: "CV supprimé",
    requests: "Demandes de contact des employeurs",
    noRequests: "Aucune demande pour l'instant. Lorsqu'un employeur vérifié souhaite vous contacter, elle apparaît ici.",
    accept: "Partager mes coordonnées et mon CV",
    decline: "Refuser",
    accepted: "Acceptée — l'employeur voit votre e-mail, votre téléphone et votre CV",
    declinedLabel: "Refusée",
    answerFail: "Impossible de répondre à cette demande.",
    company: "Entreprise",
  },
};

type Req = ContactRequest & { company?: string; sector?: string | null; wilaya?: string | null };

const empty = { full_name: "", headline: "", wilaya: "", experience_years: 0, skills: "", languages: "", about: "", phone: "" };

export function VideoProfile() {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [form, setForm] = useState(empty);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [visible, setVisible] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [take, setTake] = useState<RecordedVideo | null>(null);
  const [busy, setBusy] = useState<null | "saving" | "uploading" | "delete" | string>(null);
  const [requests, setRequests] = useState<Req[]>([]);
  const [recorderKey, setRecorderKey] = useState(0);
  const [pendingCv, setPendingCv] = useState<PendingCv | null>(null);
  const [cvPublic, setCvPublic] = useState(false);

  const load = useCallback(async () => {
    if (!sb) return;
    const {
      data: { user },
    } = await sb.auth.getUser();
    setUser(user);
    if (!user) return;
    const [{ data: p }, { data: c }, { data: r }] = await Promise.all([
      sb.from("candidate_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      sb.from("candidate_contacts").select("phone").eq("user_id", user.id).maybeSingle(),
      sb.from("contact_requests").select("*").eq("candidate_id", user.id).order("created_at", { ascending: false }),
    ]);
    const prof = p as CandidateProfile | null;
    setProfile(prof);
    setVisible(!!prof?.visible);
    setCvPublic(!!prof?.cv_public);
    setForm({
      full_name: prof?.full_name ?? ((user.user_metadata?.full_name as string) || ""),
      headline: prof?.headline ?? "",
      wilaya: prof?.wilaya ?? "",
      experience_years: prof?.experience_years ?? 0,
      skills: (prof?.skills ?? []).join(", "),
      languages: (prof?.languages ?? []).join(", "),
      about: prof?.about ?? "",
      phone: (c?.phone as string) ?? "",
    });
    if (prof?.video_path) {
      const { data } = await sb.storage.from(VIDEO_BUCKET).createSignedUrl(prof.video_path, SIGNED_URL_SECONDS);
      setVideoUrl(data?.signedUrl ?? null);
    } else setVideoUrl(null);

    const reqs = (r ?? []) as Req[];
    const ids = [...new Set(reqs.map((x) => x.employer_id))];
    if (ids.length) {
      const { data: emps } = await sb.from("employers").select("user_id,company_name,sector,wilaya").in("user_id", ids);
      const byId = new Map((emps ?? []).map((e) => [e.user_id as string, e]));
      reqs.forEach((x) => {
        const e = byId.get(x.employer_id);
        x.company = (e?.company_name as string) ?? "—";
        x.sector = (e?.sector as string) ?? null;
        x.wilaya = (e?.wilaya as string) ?? null;
      });
    }
    setRequests(reqs);
  }, [sb]);

  useEffect(() => {
    load();
  }, [load]);

  if (!sb) {
    return <p className="rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-4 text-sm text-[#93370D]">{t.notConfigured}</p>;
  }
  if (user === undefined) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-forest" />
      </div>
    );
  }
  if (!user) {
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-forest" />
        <h2 className="mt-3 text-xl font-bold">{t.loginTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.loginText}</p>
        <Link href={`${t.href("/login")}?next=${t.href("/video-profile")}`} className="btn-primary mt-5">
          {t.login}
        </Link>
      </div>
    );
  }

  const hasVideo = !!take || !!profile?.video_path;
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === "experience_years" ? Math.max(0, Math.min(60, Number(e.target.value) || 0)) : e.target.value }));

  const save = async () => {
    if (!form.full_name.trim() || !form.headline.trim()) return toast.error(t.required);
    let videoPath = profile?.video_path ?? null;
    let seconds = profile?.video_seconds ?? null;
    const oldPath = videoPath;
    const oldCv = profile?.cv_path ?? null;
    let cvPath = oldCv;
    // Don't leave orphan files behind if the profile row couldn't be written.
    const dropNewFiles = async () => {
      if (videoPath && videoPath !== oldPath) await sb.storage.from(VIDEO_BUCKET).remove([videoPath]);
      if (cvPath && cvPath !== oldCv) await sb.storage.from(CV_BUCKET).remove([cvPath]);
    };
    try {
      if (take) {
        setBusy("uploading");
        const path = `${user.id}/intro-${Date.now()}.${extForMime(take.mime)}`;
        const { error } = await sb.storage.from(VIDEO_BUCKET).upload(path, take.blob, { contentType: take.mime, upsert: false });
        if (error) {
          setBusy(null);
          return toast.error(t.uploadFail);
        }
        videoPath = path;
        seconds = take.seconds;
      }
      if (pendingCv) {
        setBusy("uploadingCv");
        const path = `${user.id}/cv-${Date.now()}.pdf`;
        const { error } = await sb.storage.from(CV_BUCKET).upload(path, pendingCv.blob, { contentType: "application/pdf", upsert: false });
        if (error) {
          await dropNewFiles();
          return toast.error(t.cvUploadFail);
        }
        cvPath = path;
      }
      setBusy("saving");
      const row = {
        user_id: user.id,
        full_name: form.full_name.trim().slice(0, 120),
        headline: form.headline.trim().slice(0, 120),
        wilaya: form.wilaya || null,
        experience_years: form.experience_years,
        skills: toList(form.skills, 20),
        languages: toList(form.languages, 8, 30),
        about: form.about.trim().slice(0, 600) || null,
        video_path: videoPath,
        video_seconds: seconds,
        visible: visible && !!videoPath,
        cv_path: cvPath,
        cv_public: cvPublic && !!cvPath,
      };
      const [{ data, error }, { error: cErr }] = await Promise.all([
        sb.from("candidate_profiles").upsert(row).select("*").single(),
        sb.from("candidate_contacts").upsert({ user_id: user.id, phone: form.phone.trim().slice(0, 30) || null }),
      ]);
      if (error || cErr) throw error || cErr;
      if (take && oldPath && oldPath !== videoPath) await sb.storage.from(VIDEO_BUCKET).remove([oldPath]);
      if (oldCv && oldCv !== cvPath) await sb.storage.from(CV_BUCKET).remove([oldCv]);
      setPendingCv(null);
      setProfile(data as CandidateProfile);
      setVisible((data as CandidateProfile).visible);
      if (take && videoPath) {
        const { data: signed } = await sb.storage.from(VIDEO_BUCKET).createSignedUrl(videoPath, SIGNED_URL_SECONDS);
        setVideoUrl(signed?.signedUrl ?? null);
        setTake(null);
        setRecorderKey((k) => k + 1);
      }
      toast.success(t.saved);
    } catch {
      await dropNewFiles();
      toast.error(t.saveFail);
    } finally {
      setBusy(null);
    }
  };

  const deleteVideo = async () => {
    if (!profile?.video_path || !confirm(t.confirmDelete)) return;
    setBusy("delete");
    const { error } = await sb.from("candidate_profiles").update({ video_path: null, video_seconds: null, visible: false }).eq("user_id", user.id);
    if (!error) await sb.storage.from(VIDEO_BUCKET).remove([profile.video_path]);
    setBusy(null);
    if (error) return toast.error(t.saveFail);
    setProfile({ ...profile, video_path: null, video_seconds: null, visible: false });
    setVisible(false);
    setVideoUrl(null);
    toast.success(t.deleted);
  };

  const deleteCv = async () => {
    if (!profile?.cv_path || !confirm(t.confirmDeleteCv)) return;
    setBusy("deleteCv");
    const { error } = await sb.from("candidate_profiles").update({ cv_path: null, cv_public: false }).eq("user_id", user.id);
    if (!error) await sb.storage.from(CV_BUCKET).remove([profile.cv_path]);
    setBusy(null);
    if (error) return toast.error(t.saveFail);
    setProfile({ ...profile, cv_path: null, cv_public: false });
    setCvPublic(false);
    toast.success(t.cvDeleted);
  };

  const answer = async (id: string, status: "accepted" | "declined") => {
    setBusy(id);
    // Sent through the server so the employer gets an email when you accept.
    const res = await fetch("/api/talent/requests/answer", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
      body: JSON.stringify({ id, status }),
    }).catch(() => null);
    setBusy(null);
    if (!res?.ok) return toast.error(t.answerFail);
    setRequests((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Profile */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t.step1}</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="vp-name">{t.fullName}</label>
            <input id="vp-name" className="input" value={form.full_name} onChange={set("full_name")} maxLength={120} autoComplete="name" />
          </div>
          <div>
            <label className="label" htmlFor="vp-headline">{t.headline}</label>
            <input id="vp-headline" className="input" value={form.headline} onChange={set("headline")} maxLength={120} placeholder={t.headlinePh} />
          </div>
          <div>
            <label className="label" htmlFor="vp-wilaya">{t.wilaya}</label>
            <select id="vp-wilaya" className="input" value={form.wilaya} onChange={set("wilaya")}>
              <option value="">{t.choose}</option>
              {WILAYAS.map((w) => (
                <option key={w} value={w}>{wilayaLabel(w)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="vp-exp">{t.exp}</label>
            <input id="vp-exp" type="number" min={0} max={60} inputMode="numeric" className="input" value={form.experience_years} onChange={set("experience_years")} />
          </div>
          <div>
            <label className="label" htmlFor="vp-skills">{t.skills}</label>
            <input id="vp-skills" className="input" value={form.skills} onChange={set("skills")} placeholder={t.skillsPh} />
          </div>
          <div>
            <label className="label" htmlFor="vp-langs">{t.langs}</label>
            <input id="vp-langs" className="input" value={form.languages} onChange={set("languages")} placeholder={t.langsPh} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="vp-about">{t.about}</label>
            <textarea id="vp-about" className="input min-h-24" value={form.about} onChange={set("about")} maxLength={600} />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="vp-phone">{t.phone}</label>
            <input id="vp-phone" type="tel" className="input sm:max-w-xs" value={form.phone} onChange={set("phone")} maxLength={30} autoComplete="tel" placeholder="05 / 06 / 07 …" />
          </div>
        </div>
      </section>

      {/* Video */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t.step2}</h2>
        {profile?.video_path && videoUrl && !take && (
          <div className="mt-5 flex flex-wrap items-start gap-4 rounded-xl border border-line bg-canvas p-4">
            <video src={videoUrl} className="aspect-video w-full max-w-xs rounded-lg bg-black" controls playsInline preload="metadata" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{t.current}{profile.video_seconds ? ` · ${profile.video_seconds}s` : ""}</p>
              <p className="mt-1 text-sm text-muted">{t.replace}</p>
              <button type="button" className="btn-ghost mt-3 px-3 text-sm hover:text-danger" onClick={deleteVideo} disabled={!!busy}>
                {busy === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} {t.deleteVideo}
              </button>
            </div>
          </div>
        )}
        <div className="mt-5">
          <VideoRecorder key={recorderKey} onChange={setTake} disabled={!!busy} />
        </div>
      </section>

      {/* CV */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t.step3}</h2>
        <CvPicker
          userId={user.id}
          cvPath={profile?.cv_path ?? null}
          pending={pendingCv}
          onPending={setPendingCv}
          consent={cvPublic}
          onConsent={setCvPublic}
          onDelete={deleteCv}
          deleting={busy === "deleteCv"}
          disabled={!!busy}
        />
      </section>

      {/* Visibility + save */}
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-bold">{t.step4}</h2>
        <label className={`mt-5 flex cursor-pointer items-center gap-3 ${!hasVideo ? "opacity-60" : ""}`}>
          <input
            type="checkbox"
            className="peer sr-only"
            checked={visible && hasVideo}
            disabled={!hasVideo}
            onChange={(e) => setVisible(e.target.checked)}
          />
          <span className="relative h-7 w-12 shrink-0 rounded-full bg-line transition peer-checked:bg-forest peer-focus-visible:ring-2 peer-focus-visible:ring-fresh after:absolute after:top-1 after:left-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
          <span className="flex items-center gap-2 font-semibold text-ink">
            {visible && hasVideo ? <Eye className="h-4 w-4 text-forest" /> : <EyeOff className="h-4 w-4 text-muted" />}
            {visible && hasVideo ? t.visibleOn : t.visibleOff}
          </span>
        </label>
        <p className="mt-2 text-sm text-muted">{hasVideo ? t.visibleHint : t.needVideo}</p>
        <button type="button" className="btn-primary mt-6" onClick={save} disabled={!!busy}>
          {busy === "uploading" || busy === "uploadingCv" || busy === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {busy === "uploading" ? t.uploading : busy === "uploadingCv" ? t.uploadingCv : busy === "saving" ? t.saving : t.save}
        </button>
      </section>

      {/* Requests */}
      <section id="requests" className="scroll-mt-24">
        <h2 className="text-xl font-bold">{t.requests}</h2>
        <div className="mt-4 space-y-3">
          {requests.length === 0 && <p className="card p-5 text-sm text-muted">{t.noRequests}</p>}
          {requests.map((r) => (
            <div key={r.id} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Building2 className="h-5 w-5 text-forest" />
                <p className="font-semibold text-ink">{r.company}</p>
                <p className="text-sm text-muted">{[r.sector, r.wilaya].filter(Boolean).join(" · ")}</p>
              </div>
              <p className="mt-3 text-sm whitespace-pre-line text-ink">{r.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {r.status === "pending" ? (
                  <>
                    <button className="btn-primary px-4 text-sm" onClick={() => answer(r.id, "accepted")} disabled={!!busy}>
                      {busy === r.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {t.accept}
                    </button>
                    <button className="btn-secondary px-4 text-sm" onClick={() => answer(r.id, "declined")} disabled={!!busy}>
                      <X className="h-4 w-4" /> {t.decline}
                    </button>
                  </>
                ) : (
                  <span className={`text-sm font-semibold ${r.status === "accepted" ? "text-forest" : "text-muted"}`}>
                    {r.status === "accepted" ? t.accepted : t.declinedLabel}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
