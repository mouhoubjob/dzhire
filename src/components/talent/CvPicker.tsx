"use client";

import { ExternalLink, FileText, Loader2, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import type { CVData } from "@/lib/cv/types";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { MAX_CV_BYTES, isPdf, openSignedCv } from "@/lib/talent/cv";

const T = {
  en: {
    intro: "Optional. Add a PDF, or pick a CV you saved in the CV Builder.",
    current: "Your current CV",
    pending: "Ready — save your profile below to send it",
    view: "View",
    remove: "Delete CV",
    cancel: "Cancel",
    upload: "Upload a PDF",
    replace: "Upload another PDF",
    limits: "PDF only, 5 MB max",
    fromBuilder: "Or use a CV from the CV Builder",
    choose: "Choose…",
    noSaved: "No CV saved in your account yet.",
    openBuilder: "Create one in the CV Builder",
    consent: "I agree that verified employers can see my CV directly, including the contact details written in it.",
    consentOff: "If you leave this unticked, an employer can open your CV only after you accept their contact request.",
    notPdf: "This file isn't a PDF.",
    tooBig: "This file is larger than 5 MB.",
    buildFail: "Could not prepare this CV. Please try again.",
    openFail: "Could not open the CV. Please try again.",
  },
  fr: {
    intro: "Facultatif. Ajoutez un PDF ou choisissez un CV enregistré dans le Créateur de CV.",
    current: "Votre CV actuel",
    pending: "Prêt — enregistrez votre profil ci-dessous pour l'envoyer",
    view: "Voir",
    remove: "Supprimer le CV",
    cancel: "Annuler",
    upload: "Importer un PDF",
    replace: "Importer un autre PDF",
    limits: "PDF uniquement, 5 Mo max",
    fromBuilder: "Ou utiliser un CV du Créateur de CV",
    choose: "Choisir…",
    noSaved: "Aucun CV enregistré dans votre compte pour l'instant.",
    openBuilder: "En créer un dans le Créateur de CV",
    consent: "J'accepte que les employeurs vérifiés voient directement mon CV, y compris les coordonnées qui y figurent.",
    consentOff: "Si vous ne cochez pas cette case, un employeur ne peut ouvrir votre CV qu'après que vous avez accepté sa demande de contact.",
    notPdf: "Ce fichier n'est pas un PDF.",
    tooBig: "Ce fichier dépasse 5 Mo.",
    buildFail: "Impossible de préparer ce CV. Veuillez réessayer.",
    openFail: "Impossible d'ouvrir le CV. Veuillez réessayer.",
  },
};

export interface PendingCv {
  blob: Blob;
  name: string;
}

export function CvPicker({
  userId,
  cvPath,
  pending,
  onPending,
  consent,
  onConsent,
  onDelete,
  deleting,
  disabled,
}: {
  userId: string;
  cvPath: string | null;
  pending: PendingCv | null;
  onPending: (cv: PendingCv | null) => void;
  consent: boolean;
  onConsent: (v: boolean) => void;
  onDelete: () => void;
  deleting: boolean;
  disabled: boolean;
}) {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const input = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState<{ id: string; title: string }[] | null>(null);
  const [building, setBuilding] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.from("saved_cvs")
      .select("id,title")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false })
      .then(({ data }) => setSaved((data ?? []) as { id: string; title: string }[]));
  }, [sb, userId]);

  const pickFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_CV_BYTES) return toast.error(t.tooBig);
    if (!(await isPdf(file))) return toast.error(t.notPdf);
    onPending({ blob: file, name: file.name });
  };

  const pickSaved = async (id: string) => {
    if (!sb || !id) return;
    setBuilding(true);
    try {
      const { data, error } = await sb.from("saved_cvs").select("title,data").eq("id", id).single();
      if (error || !data) throw error;
      const { cvToPdfBlob } = await import("@/lib/cv/pdf");
      onPending({ blob: await cvToPdfBlob(data.data as CVData), name: data.title as string });
    } catch {
      toast.error(t.buildFail);
    } finally {
      setBuilding(false);
    }
  };

  const view = async () => {
    if (pending) {
      const url = URL.createObjectURL(pending.blob);
      window.open(url, "_blank");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } else if (sb && cvPath && !(await openSignedCv(sb, cvPath))) toast.error(t.openFail);
  };

  const hasCv = !!pending || !!cvPath;
  const off = disabled || building;

  return (
    <div className="mt-2">
      <p className="text-sm text-muted">{t.intro}</p>

      {hasCv && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-canvas p-4">
          <FileText className="h-6 w-6 shrink-0 text-forest" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-ink">{pending ? pending.name : t.current}</p>
            {pending && <p className="text-sm text-muted">{t.pending}</p>}
          </div>
          <button type="button" className="btn-secondary px-3 text-sm" onClick={view} disabled={off}>
            <ExternalLink className="h-4 w-4" /> {t.view}
          </button>
          {pending ? (
            <button type="button" className="btn-ghost px-3 text-sm" onClick={() => onPending(null)} disabled={off}>
              <X className="h-4 w-4" /> {t.cancel}
            </button>
          ) : (
            <button type="button" className="btn-ghost px-3 text-sm hover:text-danger" onClick={onDelete} disabled={off}>
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} {t.remove}
            </button>
          )}
        </div>
      )}

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <input
            ref={input}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            aria-label={t.upload}
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <button type="button" className="btn-secondary" onClick={() => input.current?.click()} disabled={off}>
            <Upload className="h-4 w-4" /> {hasCv ? t.replace : t.upload}
          </button>
          <p className="mt-2 text-xs text-muted">{t.limits}</p>
        </div>
        <div>
          <label className="label" htmlFor="vp-cv">
            {t.fromBuilder} {building && <Loader2 className="inline h-4 w-4 animate-spin" />}
          </label>
          {saved && saved.length === 0 ? (
            <p className="text-sm text-muted">
              {t.noSaved}{" "}
              <Link href={t.href("/cv-builder")} className="text-forest underline">
                {t.openBuilder}
              </Link>
            </p>
          ) : (
            <select id="vp-cv" className="input" value="" onChange={(e) => pickSaved(e.target.value)} disabled={off || !saved}>
              <option value="">{t.choose}</option>
              {saved?.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {hasCv && (
        <div className="mt-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0 accent-[#145a45]"
              checked={consent}
              onChange={(e) => onConsent(e.target.checked)}
              disabled={disabled}
            />
            <span className="font-semibold text-ink">{t.consent}</span>
          </label>
          <p className="mt-2 text-sm text-muted">{t.consentOff}</p>
        </div>
      )}
    </div>
  );
}
