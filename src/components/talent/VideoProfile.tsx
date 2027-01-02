"use client";

import { ArrowRight, Loader2, Lock, Save, Trash2 } from "lucide-react";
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
} from "@/lib/talent/types";
import { CV_BUCKET } from "@/lib/talent/cv";
import { MyApplications } from "@/components/jobs/MyApplications";
import { isUuid } from "@/lib/jobs/types";
import { CvPicker, type PendingCv } from "./CvPicker";
import { VideoRecorder, type RecordedVideo } from "./VideoRecorder";

const T = {
  en: {
    notConfigured: "Accounts aren't configured on this server yet, so video profiles can't be saved. Setup steps are in DEPLOYMENT.md.",
    loginTitle: "Create your free video profile",
    loginText: "Log in or create a free account to record your 60-second introduction. Only the companies you apply to can watch it.",
    login: "Log in / Sign up",
    step1: "1. Your profile",
    step2: "2. Your 60-second video",
    step3: "3. Your CV",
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
    phone: "Phone (private — shared only with companies you apply to)",
    current: "Your current video",
    replace: "Record or upload below to replace it.",
    deleteVideo: "Delete video",
    confirmDelete: "Delete your video? Companies you applied to will no longer see it, and you need one to apply.",
    shareHint: "Your video, CV, email and phone are private. Only the companies you apply to receive them.",
    ready: "Your profile is ready: you can apply.",
    notReady: "Add a video and a CV to be able to apply for jobs.",
    apply: "Back to the job",
    jobs: "See the jobs",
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
    confirmDeleteCv: "Delete your CV? Companies you applied to will no longer be able to open it, and you need one to apply.",
    cvDeleted: "CV deleted",
  },
  fr: {
    notConfigured: "Les comptes ne sont pas encore configurés sur ce serveur : les profils vidéo ne peuvent donc pas être enregistrés. Les étapes de configuration figurent dans DEPLOYMENT.md.",
    loginTitle: "Créez votre profil vidéo gratuit",
    loginText: "Connectez-vous ou créez un compte gratuit pour enregistrer votre présentation de 60 secondes. Seules les entreprises auxquelles vous postulez peuvent la regarder.",
    login: "Connexion / Inscription",
    step1: "1. Votre profil",
    step2: "2. Votre vidéo de 60 secondes",
    step3: "3. Votre CV",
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
    phone: "Téléphone (privé — partagé uniquement avec les entreprises auxquelles vous postulez)",
    current: "Votre vidéo actuelle",
    replace: "Enregistrez ou importez ci-dessous pour la remplacer.",
    deleteVideo: "Supprimer la vidéo",
    confirmDelete: "Supprimer votre vidéo ? Les entreprises auxquelles vous avez postulé ne la verront plus, et il en faut une pour postuler.",
    shareHint: "Votre vidéo, votre CV, votre e-mail et votre téléphone sont privés. Seules les entreprises auxquelles vous postulez les reçoivent.",
    ready: "Votre profil est prêt : vous pouvez postuler.",
    notReady: "Ajoutez une vidéo et un CV pour pouvoir postuler.",
    apply: "Revenir à l'offre",
    jobs: "Voir les offres",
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
    confirmDeleteCv: "Supprimer votre CV ? Les entreprises auxquelles vous avez postulé ne pourront plus l'ouvrir, et il en faut un pour postuler.",
    cvDeleted: "CV supprimé",
  },
  ar: {
    notConfigured: "خدمة الحسابات غير مفعّلة على هذا الخادم بعد، لذلك لا يمكن حفظ الفيديو. خطوات الإعداد في DEPLOYMENT.md.",
    loginTitle: "أنشئ سيرتك بالفيديو مجانًا",
    loginText: "ادخل إلى حسابك أو أنشئ حسابًا مجانيًا لتسجل تعريفًا بنفسك في 60 ثانية. لا تشاهده إلا الشركات التي تقدّم لها طلبك.",
    login: "الدخول / التسجيل",
    step1: "1. معلوماتك",
    step2: "2. فيديو من 60 ثانية",
    step3: "3. سيرتك الذاتية",
    fullName: "الاسم الكامل",
    headline: "الوظيفة التي تبحث عنها",
    headlinePh: "مثال: بائع، كهربائي، محاسب",
    wilaya: "الولاية",
    choose: "اختر…",
    exp: "سنوات الخبرة",
    skills: "المهارات (افصل بينها بفواصل)",
    skillsPh: "مثال: خدمة الزبائن، Excel، رخصة سياقة صنف ب",
    langs: "اللغات (افصل بينها بفواصل)",
    langsPh: "مثال: العربية، الفرنسية، الإنجليزية، الأمازيغية",
    about: "نبذة قصيرة (اختياري)",
    phone: "الهاتف (لا يظهر إلا للشركات التي تقدّم لها طلبك)",
    current: "الفيديو الحالي",
    replace: "سجّل فيديو جديدًا أو ارفعه أدناه ليحل محله.",
    deleteVideo: "حذف الفيديو",
    confirmDelete: "هل تريد حذف الفيديو؟ لن تراه الشركات التي قدّمت لها طلبك، ولن تستطيع التقديم من دونه.",
    shareHint: "الفيديو والسيرة الذاتية والبريد والهاتف معلومات خاصة، ولا تصل إلا إلى الشركات التي تقدّم لها طلبك.",
    ready: "ملفك جاهز، ويمكنك التقديم.",
    notReady: "أضف فيديو وسيرة ذاتية لتتمكن من التقديم.",
    apply: "العودة إلى الوظيفة",
    jobs: "تصفح الوظائف",
    save: "حفظ ملفي",
    saving: "جارٍ الحفظ…",
    uploading: "جارٍ رفع الفيديو…",
    saved: "حُفظ ملفك",
    saveFail: "تعذّر حفظ ملفك. حاول مرة أخرى.",
    uploadFail: "تعذّر رفع الفيديو. تحقق من الاتصال بالإنترنت ثم حاول مرة أخرى.",
    required: "اكتب اسمك والوظيفة التي تبحث عنها.",
    deleted: "حُذف الفيديو",
    uploadingCv: "جارٍ رفع السيرة الذاتية…",
    cvUploadFail: "تعذّر رفع السيرة الذاتية. تحقق من الاتصال بالإنترنت ثم حاول مرة أخرى.",
    confirmDeleteCv: "هل تريد حذف سيرتك الذاتية؟ لن تستطيع الشركات التي قدّمت لها طلبك فتحها، ولن تستطيع التقديم من دونها.",
    cvDeleted: "حُذفت السيرة الذاتية",
  },
};

const empty = { full_name: "", headline: "", wilaya: "", experience_years: 0, skills: "", languages: "", about: "", phone: "" };

export function VideoProfile() {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [form, setForm] = useState(empty);
  const [profile, setProfile] = useState<CandidateProfile | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [take, setTake] = useState<RecordedVideo | null>(null);
  const [busy, setBusy] = useState<null | "saving" | "uploading" | "delete" | string>(null);
  const [recorderKey, setRecorderKey] = useState(0);
  const [pendingCv, setPendingCv] = useState<PendingCv | null>(null);
  /** Job the candidate came from (?job=…), to send them back once the profile is ready. */
  const [jobId, setJobId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!sb) return;
    const {
      data: { user },
    } = await sb.auth.getUser();
    setUser(user);
    if (!user) return;
    const [{ data: p }, { data: c }] = await Promise.all([
      sb.from("candidate_profiles").select("*").eq("user_id", user.id).maybeSingle(),
      sb.from("candidate_contacts").select("phone").eq("user_id", user.id).maybeSingle(),
    ]);
    const prof = p as CandidateProfile | null;
    setProfile(prof);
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
  }, [sb]);

  useEffect(() => {
    const job = new URLSearchParams(window.location.search).get("job");
    if (isUuid(job)) setJobId(job);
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
        cv_path: cvPath,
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
    const { error } = await sb.from("candidate_profiles").update({ video_path: null, video_seconds: null }).eq("user_id", user.id);
    if (!error) await sb.storage.from(VIDEO_BUCKET).remove([profile.video_path]);
    setBusy(null);
    if (error) return toast.error(t.saveFail);
    setProfile({ ...profile, video_path: null, video_seconds: null });
    setVideoUrl(null);
    toast.success(t.deleted);
  };

  const deleteCv = async () => {
    if (!profile?.cv_path || !confirm(t.confirmDeleteCv)) return;
    setBusy("deleteCv");
    const { error } = await sb.from("candidate_profiles").update({ cv_path: null }).eq("user_id", user.id);
    if (!error) await sb.storage.from(CV_BUCKET).remove([profile.cv_path]);
    setBusy(null);
    if (error) return toast.error(t.saveFail);
    setProfile({ ...profile, cv_path: null });
    toast.success(t.cvDeleted);
  };

  const ready = !!profile?.video_path && !!profile?.cv_path;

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
          onDelete={deleteCv}
          deleting={busy === "deleteCv"}
          disabled={!!busy}
        />
      </section>

      {/* Save */}
      <section className="card p-6 sm:p-8">
        <p className="flex items-start gap-2 text-sm text-muted">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-forest" /> {t.shareHint}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className="btn-primary" onClick={save} disabled={!!busy}>
            {busy === "uploading" || busy === "uploadingCv" || busy === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {busy === "uploading" ? t.uploading : busy === "uploadingCv" ? t.uploadingCv : busy === "saving" ? t.saving : t.save}
          </button>
          {ready && (
            <Link href={t.href(jobId ? `/jobs/${jobId}` : "/jobs/companies")} className="btn-secondary">
              {jobId ? t.apply : t.jobs} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <p className={`mt-3 text-sm font-semibold ${ready ? "text-forest" : "text-muted"}`}>{ready ? t.ready : t.notReady}</p>
      </section>

      <MyApplications userId={user.id} />
    </div>
  );
}
