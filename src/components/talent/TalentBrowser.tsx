"use client";

import { Bookmark, BookmarkCheck, Briefcase, FileText, Loader2, Lock, Mail, MapPin, Phone, Play, Search, Send, X } from "lucide-react";
import { useMemo, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { WILAYAS, wilayaLabel } from "@/lib/talent/wilayas";
import { openSignedCv } from "@/lib/talent/cv";
import { SIGNED_URL_SECONDS, VIDEO_BUCKET, type CandidateProfile, type RequestStatus } from "@/lib/talent/types";

const T = {
  en: {
    search: "Search job, skill or language",
    allWilayas: "All wilayas",
    anyExp: "Any experience",
    expMin: (n: number) => `${n}+ years`,
    shortlisted: "Shortlist only",
    results: (n: number) => `${n} candidate${n === 1 ? "" : "s"}`,
    none: "No candidates match these filters yet.",
    years: (n: number) => (n === 0 ? "No experience yet" : `${n} year${n === 1 ? "" : "s"} of experience`),
    play: "Watch video",
    video: "Video",
    cv: "CV",
    cvLocked: "Available once the candidate accepts your request",
    cvNone: "This candidate hasn't added a CV",
    cvFail: "This CV can't be opened right now.",
    videoFail: "This video can't be played right now.",
    save: "Shortlist",
    saved: "Shortlisted",
    contact: "Request contact",
    msgLabel: "Message to the candidate",
    msgPh: "Introduce your company, the position, and where it's located.",
    send: "Send request",
    cancel: "Cancel",
    sent: "Request sent",
    pending: "Request sent — waiting for the candidate",
    declined: "The candidate declined",
    show: "Show contact details",
    sendFail: "Could not send the request.",
    contactFail: "Could not load the contact details.",
    msgShort: "Write a message of at least 20 characters.",
    close: "Close",
    actionFail: "Something went wrong. Please try again.",
  },
  fr: {
    search: "Rechercher un poste, une compétence ou une langue",
    allWilayas: "Toutes les wilayas",
    anyExp: "Toute expérience",
    expMin: (n: number) => `${n} ans et +`,
    shortlisted: "Présélection seulement",
    results: (n: number) => `${n} candidat${n > 1 ? "s" : ""}`,
    none: "Aucun candidat ne correspond encore à ces filtres.",
    years: (n: number) => (n === 0 ? "Pas encore d'expérience" : `${n} an${n > 1 ? "s" : ""} d'expérience`),
    play: "Voir la vidéo",
    video: "Vidéo",
    cv: "CV",
    cvLocked: "Disponible dès que le candidat accepte votre demande",
    cvNone: "Ce candidat n'a pas ajouté de CV",
    cvFail: "Ce CV ne peut pas être ouvert pour le moment.",
    videoFail: "Cette vidéo ne peut pas être lue pour le moment.",
    save: "Présélectionner",
    saved: "Présélectionné",
    contact: "Demander le contact",
    msgLabel: "Message au candidat",
    msgPh: "Présentez votre entreprise, le poste et son lieu.",
    send: "Envoyer la demande",
    cancel: "Annuler",
    sent: "Demande envoyée",
    pending: "Demande envoyée — en attente du candidat",
    declined: "Le candidat a refusé",
    show: "Afficher les coordonnées",
    sendFail: "Impossible d'envoyer la demande.",
    contactFail: "Impossible de charger les coordonnées.",
    msgShort: "Rédigez un message d'au moins 20 caractères.",
    close: "Fermer",
    actionFail: "Une erreur est survenue. Veuillez réessayer.",
  },
};

export type TalentCandidate = Pick<
  CandidateProfile,
  "user_id" | "full_name" | "headline" | "wilaya" | "experience_years" | "skills" | "languages" | "about" | "video_path" | "video_seconds" | "cv_path" | "cv_public" | "updated_at"
>;

export function TalentBrowser({
  employerId,
  candidates,
  shortlist: initialShortlist,
  requests: initialRequests,
}: {
  employerId: string;
  candidates: TalentCandidate[];
  shortlist: string[];
  requests: Record<string, RequestStatus>;
}) {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [q, setQ] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [minExp, setMinExp] = useState(0);
  const [onlySaved, setOnlySaved] = useState(false);
  const [shortlist, setShortlist] = useState(() => new Set(initialShortlist));
  const [requests, setRequests] = useState(initialRequests);
  const [playing, setPlaying] = useState<{ name: string; url: string } | null>(null);
  const [writing, setWriting] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [contacts, setContacts] = useState<Record<string, { email: string | null; phone: string | null }>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return candidates.filter((c) => {
      if (wilaya && c.wilaya !== wilaya) return false;
      if (c.experience_years < minExp) return false;
      if (onlySaved && !shortlist.has(c.user_id)) return false;
      if (!needle) return true;
      return [c.headline, c.full_name, c.about ?? "", ...c.skills, ...c.languages].some((s) => s.toLowerCase().includes(needle));
    });
  }, [candidates, q, wilaya, minExp, onlySaved, shortlist]);

  if (!sb) return null;

  const play = async (c: TalentCandidate) => {
    if (!c.video_path) return;
    setBusy("play" + c.user_id);
    const { data } = await sb.storage.from(VIDEO_BUCKET).createSignedUrl(c.video_path, SIGNED_URL_SECONDS);
    setBusy(null);
    if (!data?.signedUrl) return toast.error(t.videoFail);
    setPlaying({ name: c.full_name, url: data.signedUrl });
  };

  const openCv = async (c: TalentCandidate) => {
    if (!c.cv_path) return;
    setBusy("cv" + c.user_id);
    const ok = await openSignedCv(sb, c.cv_path);
    setBusy(null);
    if (!ok) toast.error(t.cvFail);
  };

  const toggleSave = async (id: string) => {
    setBusy("save" + id);
    const has = shortlist.has(id);
    const { error } = has
      ? await sb.from("shortlists").delete().eq("employer_id", employerId).eq("candidate_id", id)
      : await sb.from("shortlists").insert({ employer_id: employerId, candidate_id: id });
    setBusy(null);
    if (error) return toast.error(t.actionFail);
    setShortlist((s) => {
      const n = new Set(s);
      if (has) n.delete(id);
      else n.add(id);
      return n;
    });
  };

  const sendRequest = async (id: string) => {
    if (message.trim().length < 20) return toast.error(t.msgShort);
    setBusy("send" + id);
    // Sent through the server so the candidate also gets an email.
    const res = await fetch("/api/talent/requests", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
      body: JSON.stringify({ candidateId: id, message: message.trim().slice(0, 600) }),
    }).catch(() => null);
    setBusy(null);
    if (!res || (!res.ok && res.status !== 409)) return toast.error(t.sendFail);
    setRequests((r) => ({ ...r, [id]: "pending" }));
    setWriting(null);
    setMessage("");
    toast.success(t.sent);
  };

  const showContact = async (id: string) => {
    setBusy("show" + id);
    const { data, error } = await sb.rpc("get_candidate_contact", { candidate: id });
    setBusy(null);
    const row = Array.isArray(data) ? data[0] : null;
    if (error || !row) return toast.error(t.contactFail);
    setContacts((c) => ({ ...c, [id]: { email: row.email ?? null, phone: row.phone ?? null } }));
  };

  return (
    <div>
      {/* Filters */}
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_1fr_1fr_auto] lg:items-center">
        <label className="relative">
          <span className="sr-only">{t.search}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-grey" />
          <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} />
        </label>
        <select className="input" value={wilaya} onChange={(e) => setWilaya(e.target.value)} aria-label="Wilaya">
          <option value="">{t.allWilayas}</option>
          {WILAYAS.map((w) => (
            <option key={w} value={w}>{wilayaLabel(w)}</option>
          ))}
        </select>
        <select className="input" value={minExp} onChange={(e) => setMinExp(Number(e.target.value))} aria-label={t.anyExp}>
          <option value={0}>{t.anyExp}</option>
          {[1, 2, 3, 5, 10].map((n) => (
            <option key={n} value={n}>{t.expMin(n)}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm font-medium whitespace-nowrap text-ink">
          <input type="checkbox" className="h-4 w-4 accent-[#145a45]" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
          {t.shortlisted}
        </label>
      </div>

      <p className="mt-5 text-sm font-semibold text-muted">{t.results(list.length)}</p>

      {list.length === 0 ? (
        <p className="card mt-3 p-8 text-center text-sm text-muted">{t.none}</p>
      ) : (
        <div className="mt-3 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => {
            const req = requests[c.user_id];
            const contact = contacts[c.user_id];
            const saved = shortlist.has(c.user_id);
            // Display only: the storage policy (supabase/cv.sql) enforces the same rule.
            const cvOpen = !!c.cv_path && (c.cv_public || req === "accepted");
            const cvHint = !c.cv_path ? t.cvNone : cvOpen ? undefined : t.cvLocked;
            return (
              <article key={c.user_id} className="card flex flex-col p-5">
                <button
                  type="button"
                  onClick={() => play(c)}
                  className="group relative grid aspect-video place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-deep to-forest text-white"
                  aria-label={`${t.play} — ${c.full_name}`}
                >
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-white/15 backdrop-blur transition group-hover:scale-110 group-hover:bg-white/25">
                    {busy === "play" + c.user_id ? <Loader2 className="h-6 w-6 animate-spin" /> : <Play className="ml-1 h-6 w-6" />}
                  </span>
                  {c.video_seconds && (
                    <span className="absolute right-2 bottom-2 rounded-md bg-black/50 px-2 py-0.5 text-xs font-semibold">0:{String(c.video_seconds).padStart(2, "0")}</span>
                  )}
                </button>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button type="button" className="btn-secondary px-3 text-sm" onClick={() => play(c)} disabled={!!busy}>
                    <Play className="h-4 w-4" /> {t.video}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary px-3 text-sm disabled:opacity-50"
                    onClick={() => openCv(c)}
                    disabled={!!busy || !cvOpen}
                  >
                    {busy === "cv" + c.user_id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : c.cv_path && !cvOpen ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}{" "}
                    {t.cv}
                  </button>
                </div>
                {cvHint && <p className="mt-1.5 text-xs text-muted">CV : {cvHint}</p>}

                <div className="mt-4 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-ink">{c.full_name}</h3>
                    <p className="truncate text-sm font-semibold text-forest">{c.headline}</p>
                  </div>
                  <button
                    type="button"
                    className={`btn-ghost shrink-0 px-2 ${saved ? "text-forest" : ""}`}
                    onClick={() => toggleSave(c.user_id)}
                    disabled={!!busy}
                    aria-pressed={saved}
                    title={saved ? t.saved : t.save}
                    aria-label={saved ? t.saved : t.save}
                  >
                    {saved ? <BookmarkCheck className="h-5 w-5" /> : <Bookmark className="h-5 w-5" />}
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                  {c.wilaya && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {c.wilaya}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" /> {t.years(c.experience_years)}
                  </span>
                </div>

                {(c.skills.length > 0 || c.languages.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.skills.slice(0, 6).map((s) => (
                      <span key={s} className="rounded-full bg-fresh-50 px-2.5 py-0.5 text-xs font-medium text-forest">{s}</span>
                    ))}
                    {c.languages.map((s) => (
                      <span key={s} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">{s}</span>
                    ))}
                  </div>
                )}
                {c.about && <p className="mt-3 line-clamp-3 text-sm text-muted">{c.about}</p>}

                <div className="mt-auto pt-4">
                  {!req && writing !== c.user_id && (
                    <button type="button" className="btn-primary w-full" onClick={() => { setWriting(c.user_id); setMessage(""); }}>
                      <Send className="h-4 w-4" /> {t.contact}
                    </button>
                  )}
                  {!req && writing === c.user_id && (
                    <div>
                      <label className="label" htmlFor={`msg-${c.user_id}`}>{t.msgLabel}</label>
                      <textarea
                        id={`msg-${c.user_id}`}
                        className="input min-h-24 text-sm"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        maxLength={600}
                        placeholder={t.msgPh}
                      />
                      <div className="mt-2 flex gap-2">
                        <button type="button" className="btn-primary flex-1 text-sm" onClick={() => sendRequest(c.user_id)} disabled={!!busy}>
                          {busy === "send" + c.user_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {t.send}
                        </button>
                        <button type="button" className="btn-ghost text-sm" onClick={() => setWriting(null)}>
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                  {req === "pending" && <p className="rounded-xl bg-canvas p-3 text-center text-sm text-muted">{t.pending}</p>}
                  {req === "declined" && <p className="rounded-xl bg-canvas p-3 text-center text-sm text-muted">{t.declined}</p>}
                  {req === "accepted" && !contact && (
                    <button type="button" className="btn-secondary w-full" onClick={() => showContact(c.user_id)} disabled={!!busy}>
                      {busy === "show" + c.user_id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />} {t.show}
                    </button>
                  )}
                  {req === "accepted" && contact && (
                    <div className="space-y-1.5 rounded-xl bg-fresh-50 p-3 text-sm">
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-2 font-semibold break-all text-forest">
                          <Mail className="h-4 w-4 shrink-0" /> {contact.email}
                        </a>
                      )}
                      {contact.phone && (
                        <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="flex items-center gap-2 font-semibold text-forest">
                          <Phone className="h-4 w-4 shrink-0" /> {contact.phone}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {playing && (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-deep-900/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={playing.name} onClick={() => setPlaying(null)}>
          <div className="w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between text-white">
              <p className="font-semibold">{playing.name}</p>
              <button className="btn bg-white text-ink" onClick={() => setPlaying(null)}>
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
