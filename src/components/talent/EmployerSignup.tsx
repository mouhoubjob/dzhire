"use client";

import {
  ArrowRight,
  Building2,
  Clock,
  Info,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/i18n/LangProvider";
import { WILAYAS, wilayaLabel } from "@/lib/talent/wilayas";
import type { Employer } from "@/lib/talent/types";

const T = {
  en: {
    notConfigured:
      "Accounts aren't configured on this server yet. Setup steps are in DEPLOYMENT.md.",
    loginTitle: "Register your company",
    loginText:
      "Log in or create a free account first, then add your company details. Use a work email if you have one.",
    login: "Log in / Sign up",
    formTitle: "Company details",
    formLead:
      "We check every company before it can post jobs. This protects job seekers from fake offers.",
    company: "Company name",
    rc: "Commercial register (RC) or NIF number",
    sector: "Sector",
    sectorPh: "e.g. Retail, Construction, IT, Restaurants",
    wilaya: "Wilaya",
    choose: "Choose…",
    phone: "Phone",
    website: "Website or Facebook page (optional)",
    submit: "Submit for verification",
    required: "Fill in the company name and the RC / NIF number.",
    fail: "Could not save your company. Please try again.",
    sent: "Company submitted for verification",
    pendingTitle: "Verification in progress",
    pendingText:
      "We're checking your company. You'll be able to post jobs as soon as it's approved — usually within 1–2 working days.",
    approvedTitle: "Your company is verified",
    approvedText:
      "Post your jobs and receive applications with a video and a CV.",
    browse: "My jobs and applications",
    rejectedTitle: "We couldn't verify your company",
    rejectedText:
      "Please contact us with a copy of your commercial register so we can review it again.",
    contact: "Contact us",
    fromJobsTitle: "This page is for verified companies only",
    fromJobsText: (email: string) =>
      `You're signed in as ${email}, which isn't a verified company account. If you opened a link from an employer email, log out and sign in with the company's account.`,
    switchAccount: "Log out and switch account",
  },
  fr: {
    notConfigured:
      "Les comptes ne sont pas encore configurés sur ce serveur. Les étapes de configuration figurent dans DEPLOYMENT.md.",
    loginTitle: "Inscrivez votre entreprise",
    loginText:
      "Connectez-vous ou créez d'abord un compte gratuit, puis ajoutez les informations de votre entreprise. Utilisez une adresse professionnelle si possible.",
    login: "Connexion / Inscription",
    formTitle: "Informations sur l'entreprise",
    formLead:
      "Nous vérifions chaque entreprise avant qu'elle puisse publier des offres. Cela protège les candidats des fausses offres.",
    company: "Nom de l'entreprise",
    rc: "Numéro de registre du commerce (RC) ou NIF",
    sector: "Secteur",
    sectorPh: "ex. Commerce, BTP, Informatique, Restauration",
    wilaya: "Wilaya",
    choose: "Choisir…",
    phone: "Téléphone",
    website: "Site web ou page Facebook (facultatif)",
    submit: "Envoyer pour vérification",
    required: "Indiquez le nom de l'entreprise et le numéro RC / NIF.",
    fail: "Impossible d'enregistrer votre entreprise. Veuillez réessayer.",
    sent: "Entreprise envoyée pour vérification",
    pendingTitle: "Vérification en cours",
    pendingText:
      "Nous vérifions votre entreprise. Vous pourrez publier des offres d'emploi dès son approbation — en général sous 1 à 2 jours ouvrables.",
    approvedTitle: "Votre entreprise est vérifiée",
    approvedText:
      "Publiez vos offres et recevez des candidatures avec vidéo et CV.",
    browse: "Mes offres et candidatures",
    rejectedTitle: "Nous n'avons pas pu vérifier votre entreprise",
    rejectedText:
      "Contactez-nous avec une copie de votre registre du commerce afin que nous puissions le réexaminer.",
    contact: "Nous contacter",
    fromJobsTitle:
      "Cette page est réservée aux entreprises vérifiées",
    fromJobsText: (email: string) =>
      `Vous êtes connecté avec ${email}, qui n'est pas un compte entreprise vérifié. Si vous avez ouvert un lien reçu par e-mail en tant qu'employeur, déconnectez-vous puis connectez-vous avec le compte de l'entreprise.`,
    switchAccount: "Se déconnecter et changer de compte",
  },
  ar: {
    notConfigured: "خدمة الحسابات غير مفعّلة على هذا الخادم بعد. خطوات الإعداد في DEPLOYMENT.md.",
    loginTitle: "سجّل شركتك",
    loginText: "ادخل إلى حسابك أو أنشئ حسابًا مجانيًا، ثم أضف معلومات الشركة. استعمل بريد العمل إن وُجد.",
    login: "الدخول / التسجيل",
    formTitle: "معلومات الشركة",
    formLead: "نتحقق من كل شركة قبل أن تنشر وظائفها، لنحمي الباحثين عن عمل من العروض الوهمية.",
    company: "اسم الشركة",
    rc: "رقم السجل التجاري (RC) أو NIF",
    sector: "مجال النشاط",
    sectorPh: "مثال: التجارة، البناء، الإعلام الآلي، المطاعم",
    wilaya: "الولاية",
    choose: "اختر…",
    phone: "الهاتف",
    website: "الموقع أو صفحة Facebook (اختياري)",
    submit: "إرسال للتحقق",
    required: "اكتب اسم الشركة ورقم RC أو NIF.",
    fail: "تعذّر حفظ معلومات الشركة. حاول مرة أخرى.",
    sent: "أُرسلت معلومات الشركة للتحقق",
    pendingTitle: "التحقق جارٍ",
    pendingText: "نتحقق من معلومات شركتك. يمكنك نشر الوظائف فور قبولها، وذلك عادةً خلال يوم أو يومي عمل.",
    approvedTitle: "تم التحقق من شركتك",
    approvedText: "انشر وظائفك واستقبل طلبات مرفقة بفيديو وسيرة ذاتية.",
    browse: "وظائفي والطلبات",
    rejectedTitle: "لم نتمكن من التحقق من شركتك",
    rejectedText: "اتصل بنا وأرفق نسخة من السجل التجاري لنراجع الطلب من جديد.",
    contact: "اتصل بنا",
    fromJobsTitle: "هذه الصفحة للشركات المقبولة فقط",
    fromJobsText: (email: string) =>
      `أنت داخل بحساب ${email}، وهو ليس حساب شركة مقبولة. إذا فتحت رابطًا من بريد وصل إلى الشركة، فاخرج من هذا الحساب وادخل بحساب الشركة.`,
    switchAccount: "الخروج واستعمال حساب آخر",
  },
};

const empty = {
  company_name: "",
  rc_number: "",
  sector: "",
  wilaya: "",
  phone: "",
  website: "",
};

export function EmployerSignup() {
  const t = useT(T);
  const toast = useToast();
  const sb = getSupabaseBrowser();
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [employer, setEmployer] = useState<Employer | null>(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [fromJobs, setFromJobs] = useState(false);

  useEffect(() => {
    setFromJobs(
      new URLSearchParams(window.location.search).get("from") === "jobs",
    );
    if (!sb) return;
    (async () => {
      const {
        data: { user },
      } = await sb.auth.getUser();
      if (user) {
        const { data } = await sb
          .from("employers")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();
        setEmployer(data as Employer | null);
      }
      setUser(user);
    })();
  }, [sb]);

  if (!sb)
    return (
      <p className="rounded-xl border border-[#FEC84B]/50 bg-[#FFFAEB] p-4 text-sm text-[#93370D]">
        {t.notConfigured}
      </p>
    );
  if (user === undefined)
    return (
      <div className="grid place-items-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-forest" />
      </div>
    );
  if (!user)
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Lock className="mx-auto h-8 w-8 text-forest" />
        <h2 className="mt-3 text-xl font-bold">{t.loginTitle}</h2>
        <p className="mt-2 text-sm text-muted">{t.loginText}</p>
        <Link
          href={`${t.href("/login")}?next=${t.href("/employers")}`}
          className="btn-primary mt-5"
        >
          {t.login}
        </Link>
      </div>
    );

  const switchAccount = async () => {
    await sb.auth.signOut();
    window.location.href = `${t.href("/login")}?next=${t.href("/employers/jobs")}`;
  };
  // Signed in, sent here from the jobs page, but not an employer at all: explain instead of showing a bare form.
  const notice =
    fromJobs && !employer ? (
      <div className="mx-auto mb-6 flex max-w-2xl gap-3 rounded-2xl border border-[#FEC84B]/60 bg-[#FFFAEB] p-5 text-sm text-[#93370D]">
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <p className="font-bold">{t.fromJobsTitle}</p>
          <p className="mt-1">{t.fromJobsText(user.email ?? "")}</p>
          <button
            type="button"
            onClick={switchAccount}
            className="btn-secondary mt-3 px-4 text-sm"
          >
            <LogOut className="h-4 w-4" /> {t.switchAccount}
          </button>
        </div>
      </div>
    ) : null;

  if (employer) {
    const s = employer.status;
    const Icon =
      s === "approved" ? ShieldCheck : s === "pending" ? Clock : XCircle;
    return (
      <div className="card mx-auto max-w-xl p-8 text-center">
        <Icon
          className={`mx-auto h-9 w-9 ${s === "rejected" ? "text-danger" : "text-forest"}`}
        />
        <p className="mt-2 text-sm font-semibold text-muted">
          {employer.company_name}
        </p>
        <h2 className="mt-1 text-xl font-bold">
          {s === "approved"
            ? t.approvedTitle
            : s === "pending"
              ? t.pendingTitle
              : t.rejectedTitle}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {s === "approved"
            ? t.approvedText
            : s === "pending"
              ? t.pendingText
              : t.rejectedText}
        </p>
        {s === "approved" && (
          <Link href={t.href("/employers/jobs")} className="btn-primary mt-5">
            {t.browse} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        {s === "rejected" && (
          <Link href={t.href("/contact")} className="btn-secondary mt-5">
            {t.contact}
          </Link>
        )}
      </div>
    );
  }

  const set =
    (k: keyof typeof empty) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.company_name.trim().length < 2 || form.rc_number.trim().length < 4)
      return toast.error(t.required);
    setBusy(true);
    // Sent through the server so the site owner gets an email to verify the company.
    const res = await fetch("/api/employers/register", {
      method: "POST",
      headers: { "content-type": "application/json", "x-dzhire-lang": t.lang },
      body: JSON.stringify(form),
    }).catch(() => null);
    const data = res?.ok ? ((await res.json()) as { employer: Employer }) : null;
    setBusy(false);
    if (!data) return toast.error(t.fail);
    setEmployer(data.employer);
    toast.success(t.sent);
  };

  return (
    <>
      {notice}
      <form onSubmit={submit} className="card mx-auto max-w-2xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Building2 className="h-6 w-6 text-forest" />
          <h2 className="text-xl font-bold">{t.formTitle}</h2>
        </div>
        <p className="mt-2 text-sm text-muted">{t.formLead}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="label" htmlFor="em-company">
              {t.company}
            </label>
            <input
              id="em-company"
              className="input"
              value={form.company_name}
              onChange={set("company_name")}
              maxLength={160}
              autoComplete="organization"
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="em-rc">
              {t.rc}
            </label>
            <input
              id="em-rc"
              className="input"
              value={form.rc_number}
              onChange={set("rc_number")}
              maxLength={40}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="em-sector">
              {t.sector}
            </label>
            <input
              id="em-sector"
              className="input"
              value={form.sector}
              onChange={set("sector")}
              maxLength={80}
              placeholder={t.sectorPh}
            />
          </div>
          <div>
            <label className="label" htmlFor="em-wilaya">
              {t.wilaya}
            </label>
            <select
              id="em-wilaya"
              className="input"
              value={form.wilaya}
              onChange={set("wilaya")}
            >
              <option value="">{t.choose}</option>
              {WILAYAS.map((w) => (
                <option key={w} value={w}>
                  {wilayaLabel(w)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="em-phone">
              {t.phone}
            </label>
            <input
              id="em-phone"
              type="tel"
              className="input"
              value={form.phone}
              onChange={set("phone")}
              maxLength={30}
              autoComplete="tel"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="em-web">
              {t.website}
            </label>
            <input
              id="em-web"
              className="input"
              value={form.website}
              onChange={set("website")}
              maxLength={200}
              inputMode="url"
            />
          </div>
        </div>
        <button type="submit" className="btn-primary mt-6" disabled={busy}>
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}{" "}
          {t.submit}
        </button>
      </form>
    </>
  );
}
