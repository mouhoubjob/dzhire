"use client";

import { Camera, CircleStop, RotateCcw, Upload, Video } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/LangProvider";
import {
  MAX_UPLOAD_SECONDS,
  MAX_VIDEO_BYTES,
  MAX_VIDEO_SECONDS,
  VIDEO_TYPES,
  pickRecorderMime,
} from "@/lib/talent/types";

const T = {
  en: {
    start: "Turn on camera",
    record: "Start recording",
    stop: "Stop",
    retake: "Record again",
    upload: "Upload a video instead",
    uploadHint: "MP4, WebM or MOV · up to 60 seconds · 50 MB max",
    noCamera: "Your browser can't record video here. Upload a video file instead.",
    denied: "Camera or microphone access was blocked. Allow it in your browser settings, or upload a video file instead.",
    camError: "We couldn't start your camera. Upload a video file instead.",
    micBlocked: "Your camera works, but the microphone is blocked or missing. Allow the microphone for this site (and in Windows privacy settings), then try again.",
    camBlocked: "Your microphone works, but the camera is blocked or missing. Allow the camera for this site (and in Windows privacy settings), then try again.",
    busy: "Your camera is being used by another app (Zoom, Teams, Camera…). Close it and try again.",
    tooLong: "This video is longer than 60 seconds. Trim it and try again.",
    tooBig: "This video is larger than 50 MB.",
    badType: "Unsupported format. Use MP4, WebM or MOV.",
    unreadable: "We couldn't read this video file.",
    getReady: "Get ready…",
    left: (s: number) => `${s}s left`,
    prompts: [
      "Say hello: your name, your age range if you wish, and your wilaya.",
      "Your experience: where you worked and what you did.",
      "Your skills and tools — and the languages you speak.",
      "The job you're looking for, and why an employer should pick you.",
    ],
    tipsTitle: "Tips for a strong video",
    tips: [
      "Face a window or a lamp; avoid a bright light behind you.",
      "Hold the phone at eye level, or lean it on something.",
      "Quiet room, plain background, smile and speak clearly.",
      "Darja, Arabic, French or English — choose what fits the job.",
    ],
    preview: "Camera preview",
  },
  fr: {
    start: "Activer la caméra",
    record: "Commencer l'enregistrement",
    stop: "Arrêter",
    retake: "Recommencer",
    upload: "Importer une vidéo",
    uploadHint: "MP4, WebM ou MOV · 60 secondes max · 50 Mo max",
    noCamera: "Votre navigateur ne peut pas enregistrer de vidéo ici. Importez plutôt un fichier vidéo.",
    denied: "L'accès à la caméra ou au micro est bloqué. Autorisez-le dans les réglages du navigateur, ou importez un fichier vidéo.",
    camError: "Impossible de démarrer la caméra. Importez plutôt un fichier vidéo.",
    micBlocked: "La caméra fonctionne, mais le micro est bloqué ou absent. Autorisez le micro pour ce site (et dans les paramètres de confidentialité de Windows), puis réessayez.",
    camBlocked: "Le micro fonctionne, mais la caméra est bloquée ou absente. Autorisez la caméra pour ce site (et dans les paramètres de confidentialité de Windows), puis réessayez.",
    busy: "La caméra est utilisée par une autre application (Zoom, Teams, Caméra…). Fermez-la puis réessayez.",
    tooLong: "Cette vidéo dépasse 60 secondes. Raccourcissez-la puis réessayez.",
    tooBig: "Cette vidéo dépasse 50 Mo.",
    badType: "Format non pris en charge. Utilisez MP4, WebM ou MOV.",
    unreadable: "Impossible de lire ce fichier vidéo.",
    getReady: "Préparez-vous…",
    left: (s: number) => `${s} s restantes`,
    prompts: [
      "Présentez-vous : votre prénom, votre tranche d'âge si vous le souhaitez et votre wilaya.",
      "Votre expérience : où vous avez travaillé et ce que vous y faisiez.",
      "Vos compétences, vos outils et les langues que vous parlez.",
      "Le poste recherché, et pourquoi un employeur devrait vous choisir.",
    ],
    tipsTitle: "Conseils pour une bonne vidéo",
    tips: [
      "Placez-vous face à une fenêtre ou une lampe, jamais dos à la lumière.",
      "Tenez le téléphone à hauteur des yeux, ou posez-le.",
      "Pièce calme, fond neutre, souriez et parlez clairement.",
      "Darja, arabe, français ou anglais : choisissez selon le poste.",
    ],
    preview: "Aperçu de la caméra",
  },
  ar: {
    start: "تشغيل الكاميرا",
    record: "بدء التسجيل",
    stop: "إيقاف",
    retake: "إعادة التسجيل",
    upload: "رفع فيديو جاهز",
    uploadHint: "MP4 أو WebM أو MOV · حتى 60 ثانية · 50 ميغابايت على الأكثر",
    noCamera: "لا يستطيع متصفحك تسجيل الفيديو هنا. ارفع فيديو جاهزًا.",
    denied: "لم يُسمح باستعمال الكاميرا أو الميكروفون. اسمح بذلك في إعدادات المتصفح، أو ارفع فيديو جاهزًا.",
    camError: "تعذّر تشغيل الكاميرا. ارفع فيديو جاهزًا.",
    micBlocked: "الكاميرا تعمل، لكن الميكروفون محظور أو غير موجود. اسمح لهذا الموقع باستعمال الميكروفون (وفي إعدادات الخصوصية في Windows أيضًا)، ثم حاول مرة أخرى.",
    camBlocked: "الميكروفون يعمل، لكن الكاميرا محظورة أو غير موجودة. اسمح لهذا الموقع باستعمال الكاميرا (وفي إعدادات الخصوصية في Windows أيضًا)، ثم حاول مرة أخرى.",
    busy: "يستعمل تطبيق آخر الكاميرا الآن (Zoom أو Teams أو Camera…). أغلقه ثم حاول مرة أخرى.",
    tooLong: "مدة الفيديو أطول من 60 ثانية. قصّره ثم حاول مرة أخرى.",
    tooBig: "حجم الفيديو أكبر من 50 ميغابايت.",
    badType: "صيغة غير مدعومة. استعمل MP4 أو WebM أو MOV.",
    unreadable: "تعذّرت قراءة ملف الفيديو.",
    getReady: "استعد…",
    left: (s: number) => `المتبقي: ${s} ث`,
    prompts: [
      "ابدأ بالتحية، ثم اذكر اسمك وولايتك، وعمرك إن أردت.",
      "خبرتك: أين عملت، وماذا كنت تفعل؟",
      "مهاراتك والأدوات التي تتقنها، واللغات التي تتكلمها.",
      "الوظيفة التي تبحث عنها، ولماذا أنت الشخص المناسب لها.",
    ],
    tipsTitle: "نصائح لفيديو ناجح",
    tips: [
      "قف أمام نافذة أو مصباح، وتجنب الضوء القوي خلفك.",
      "ضع الهاتف في مستوى عينيك، أو أسنده إلى شيء ثابت.",
      "اختر مكانًا هادئًا وخلفية بسيطة، وابتسم وتكلم بوضوح.",
      "تكلم بالدارجة أو العربية أو الفرنسية أو الإنجليزية، حسب ما يناسب الوظيفة.",
    ],
    preview: "معاينة الكاميرا",
  },
};

export type RecordedVideo = { blob: Blob; seconds: number; mime: string; url: string };

type Phase = "idle" | "live" | "countdown" | "recording" | "done";

/** Reads a video file's duration (seconds), or null when the browser can't tell. */
function readDuration(url: string): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.onloadedmetadata = () => resolve(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => resolve(-1);
    v.src = url;
  });
}

export function VideoRecorder({ onChange, disabled }: { onChange: (v: RecordedVideo | null) => void; disabled?: boolean }) {
  const t = useT(T);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [count, setCount] = useState(3);
  const [result, setResult] = useState<RecordedVideo | null>(null);
  const liveRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
  }, []);
  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  useEffect(
    () => () => {
      clearTimer();
      if (recRef.current?.state === "recording") recRef.current.stop();
      stopStream();
    },
    [stopStream],
  );
  // Release the previous object URL when the take changes.
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  const setTake = (v: RecordedVideo | null) => {
    setResult(v);
    onChange(v);
  };

  const startCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") return setError(t.noCamera);
    const md = navigator.mediaDevices;
    // Try the preferred settings first, then plain defaults: some laptop cameras and drivers reject exact sizes or frame rates.
    const attempts: MediaStreamConstraints[] = [
      {
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 24, max: 30 } },
        audio: { echoCancellation: true, noiseSuppression: true },
      },
      { video: true, audio: true },
    ];
    let stream: MediaStream | null = null;
    let lastError: unknown = null;
    for (const c of attempts) {
      try {
        stream = await md.getUserMedia(c);
        break;
      } catch (e) {
        lastError = e;
        // A refused permission won't change with other settings.
        if ((e as DOMException)?.name === "NotAllowedError" || (e as DOMException)?.name === "SecurityError") break;
      }
    }
    if (!stream) {
      // Find out which device is the problem so the message can say so.
      let cameraOk = false;
      let micOk = false;
      try {
        (await md.getUserMedia({ video: true })).getTracks().forEach((tr) => tr.stop());
        cameraOk = true;
      } catch {}
      try {
        (await md.getUserMedia({ audio: true })).getTracks().forEach((tr) => tr.stop());
        micOk = true;
      } catch {}
      const err = lastError as DOMException | null;
      const name = err?.name ?? "Error";
      const base =
        cameraOk && !micOk ? t.micBlocked : !cameraOk && micOk ? t.camBlocked : name === "NotAllowedError" || name === "SecurityError" ? t.denied : name === "NotReadableError" ? t.busy : t.camError;
      return setError(`${base} (${name}${err?.message ? `: ${err.message}` : ""})`);
    }
    streamRef.current = stream;
    setTake(null);
    setPhase("live");
    requestAnimationFrame(() => {
      if (liveRef.current) {
        liveRef.current.srcObject = stream;
        liveRef.current.play().catch(() => {});
      }
    });
  };

  const stopRecording = useCallback(() => {
    clearTimer();
    if (recRef.current?.state === "recording") recRef.current.stop();
  }, []);

  const beginRecording = () => {
    const stream = streamRef.current;
    if (!stream) return;
    const mime = pickRecorderMime();
    let rec: MediaRecorder;
    try {
      // ~1 Mbps keeps a 60 s video around 7–8 MB: friendly to slow mobile connections.
      rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), videoBitsPerSecond: 1_000_000, audioBitsPerSecond: 64_000 });
    } catch {
      return setError(t.noCamera);
    }
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      const type = (rec.mimeType || mime || "video/webm").split(";")[0];
      const blob = new Blob(chunks, { type });
      const seconds = Math.max(1, Math.min(MAX_VIDEO_SECONDS, Math.round((Date.now() - startedRef.current) / 1000)));
      stopStream();
      setTake({ blob, seconds, mime: type, url: URL.createObjectURL(blob) });
      setPhase("done");
    };
    recRef.current = rec;
    rec.start(1000);
    startedRef.current = Date.now();
    setElapsed(0);
    setPhase("recording");
    timerRef.current = setInterval(() => {
      const s = (Date.now() - startedRef.current) / 1000;
      setElapsed(s);
      if (s >= MAX_VIDEO_SECONDS) stopRecording();
    }, 200);
  };

  const countdown = () => {
    setCount(3);
    setPhase("countdown");
    let n = 3;
    const id = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(id);
        beginRecording();
      } else setCount(n);
    }, 1000);
  };

  const onFile = async (file: File | undefined) => {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    setError(null);
    const type = file.type || (file.name.toLowerCase().endsWith(".mov") ? "video/quicktime" : "");
    if (!(VIDEO_TYPES as readonly string[]).includes(type)) return setError(t.badType);
    if (file.size > MAX_VIDEO_BYTES) return setError(t.tooBig);
    const url = URL.createObjectURL(file);
    const d = await readDuration(url);
    if (d === -1) {
      URL.revokeObjectURL(url);
      return setError(t.unreadable);
    }
    if (d !== null && d > MAX_UPLOAD_SECONDS) {
      URL.revokeObjectURL(url);
      return setError(t.tooLong);
    }
    stopStream();
    setTake({ blob: file, seconds: Math.max(1, Math.min(MAX_VIDEO_SECONDS, Math.round(d ?? MAX_VIDEO_SECONDS))), mime: type, url });
    setPhase("done");
  };

  const left = Math.max(0, Math.ceil(MAX_VIDEO_SECONDS - elapsed));
  const prompt = t.prompts[Math.min(t.prompts.length - 1, Math.floor((elapsed / MAX_VIDEO_SECONDS) * t.prompts.length))];
  const showLive = phase === "live" || phase === "countdown" || phase === "recording";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-deep-900">
          {showLive && <video ref={liveRef} className="h-full w-full -scale-x-100 object-cover" muted playsInline aria-label={t.preview} />}
          {phase === "done" && result && <video key={result.url} src={result.url} className="h-full w-full bg-black object-contain" controls playsInline />}
          {phase === "idle" && (
            <div className="grid h-full place-items-center p-6 text-center text-white/80">
              <div>
                <Video className="mx-auto h-10 w-10 text-fresh" />
                <p className="mt-3 text-sm">{t.prompts[0]}</p>
              </div>
            </div>
          )}
          {phase === "countdown" && (
            <div className="absolute inset-0 grid place-items-center bg-black/40 text-white">
              <div className="text-center">
                <p className="text-sm font-semibold">{t.getReady}</p>
                <p className="font-display text-7xl font-extrabold">{count}</p>
              </div>
            </div>
          )}
          {phase === "recording" && (
            <>
              <div className="absolute top-3 start-3 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-sm font-semibold text-white">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#F04438]" /> {t.left(left)}
              </div>
              <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/60 px-4 py-3 text-sm text-white">{prompt}</div>
              <div className="absolute inset-x-0 top-0 h-1 bg-white/20">
                <div className="h-full bg-fresh transition-[width] duration-200" style={{ width: `${(elapsed / MAX_VIDEO_SECONDS) * 100}%` }} />
              </div>
            </>
          )}
        </div>

        {error && <p className="mt-3 rounded-xl border border-[#F5C2BC] bg-[#FEF3F2] p-3 text-sm text-[#B42318]">{error}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          {phase === "idle" && (
            <button type="button" className="btn-primary" onClick={startCamera} disabled={disabled}>
              <Camera className="h-4 w-4" /> {t.start}
            </button>
          )}
          {phase === "live" && (
            <button type="button" className="btn-primary" onClick={countdown} disabled={disabled}>
              <span className="h-3 w-3 rounded-full bg-[#F04438]" /> {t.record}
            </button>
          )}
          {phase === "recording" && (
            <button type="button" className="btn-secondary" onClick={stopRecording}>
              <CircleStop className="h-4 w-4 text-danger" /> {t.stop}
            </button>
          )}
          {phase === "done" && (
            <button type="button" className="btn-secondary" onClick={startCamera} disabled={disabled}>
              <RotateCcw className="h-4 w-4" /> {t.retake}
            </button>
          )}
          {(phase === "idle" || phase === "done" || phase === "live") && (
            <>
              <button type="button" className="btn-ghost" onClick={() => fileRef.current?.click()} disabled={disabled}>
                <Upload className="h-4 w-4" /> {t.upload}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mov"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </>
          )}
        </div>
        <p className="mt-2 text-xs text-muted">{t.uploadHint}</p>
      </div>

      <aside className="card h-fit p-5">
        <h3 className="font-bold text-ink">{t.tipsTitle}</h3>
        <ul className="mt-3 space-y-2 text-sm text-muted">
          {t.tips.map((tip) => (
            <li key={tip} className="flex gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fresh" />
              {tip}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
