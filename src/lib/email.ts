import "server-only";

/**
 * Transactional email through Resend's HTTP API (server only).
 * Needs RESEND_API_KEY; without it, emails are skipped and the app keeps working.
 */
const FROM = process.env.EMAIL_FROM || "DZHire <noreply@dzhire.pro>";

export const isEmailConfigured = () => Boolean(process.env.RESEND_API_KEY);

export async function sendEmail(to: string, subject: string, html: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[email] RESEND_API_KEY is not set: email skipped:", subject);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, html, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[email] Resend error", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) {
    console.error("[email] send failed", e);
    return false;
  }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** One block of the email, in one language. */
type Block = { dir: "ltr" | "rtl"; lang: string; title: string; lines: string[]; quote?: string; button: string };

function layout(blocks: Block[], url: string, footer: string): string {
  const body = blocks
    .map(
      (b) => `
      <div dir="${b.dir}" lang="${b.lang}" style="text-align:${b.dir === "rtl" ? "right" : "left"};padding:24px 28px;border-top:1px solid #e2e8e4">
        <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#182a24">${esc(b.title)}</h1>
        ${b.lines.map((l) => `<p style="margin:0 0 10px;font-size:15px;line-height:1.6;color:#3d4b45">${esc(l)}</p>`).join("")}
        ${b.quote ? `<blockquote style="margin:14px 0;padding:12px 16px;background:#f0f9f4;border-${b.dir === "rtl" ? "right" : "left"}:3px solid #54b889;border-radius:8px;font-size:15px;line-height:1.6;color:#182a24;white-space:pre-line">${esc(b.quote)}</blockquote>` : ""}
        <a href="${esc(url)}" style="display:inline-block;margin-top:8px;padding:12px 22px;background:#145a45;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:15px">${esc(b.button)}</a>
      </div>`,
    )
    .join("");
  return `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#f7f9f7;font-family:Arial,Helvetica,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8e4">
    <div style="padding:20px 28px;font-size:20px;font-weight:800;color:#145a45">DZ<span style="color:#54b889">Hire</span></div>
    ${body}
    <div style="padding:16px 28px;background:#f7f9f7;font-size:12px;line-height:1.5;color:#84918b">${esc(footer)}</div>
  </div></body></html>`;
}

const textOf = (blocks: Block[], url: string) =>
  blocks.map((b) => [b.title, ...b.lines, b.quote ? `« ${b.quote} »` : "", `${b.button}: ${url}`].filter(Boolean).join("\n")).join("\n\n———\n\n");

/** To the company: someone applied to its job. French + Arabic. */
export function newApplicationEmail(p: { candidate: string; headline: string; job: string; message: string; url: string }) {
  const blocks: Block[] = [
    {
      dir: "ltr",
      lang: "fr",
      title: `Nouvelle candidature : ${p.job}`,
      lines: [`${p.candidate} (${p.headline}) a postulé à votre offre « ${p.job} ».`, "Ouvrez DZHire pour regarder sa vidéo, lire son CV et voir ses coordonnées."],
      quote: p.message || undefined,
      button: "Voir la candidature",
    },
    {
      dir: "rtl",
      lang: "ar",
      title: `طلب توظيف جديد: ${p.job}`,
      lines: [`تقدّم ${p.candidate} (${p.headline}) إلى عرض العمل «${p.job}».`, "افتح DZHire لمشاهدة الفيديو وقراءة السيرة الذاتية ورؤية معلومات الاتصال."],
      button: "عرض الطلب",
    },
  ];
  const footer = "Vous recevez cet e-mail car vous avez publié une offre sur DZHire. · وصلتك هذه الرسالة لأنك نشرت عرض عمل على DZHire.";
  return {
    subject: `Nouvelle candidature : ${p.job} · طلب توظيف جديد`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}

/** To the candidate: the company accepted their application. French + Arabic. */
export function applicationAcceptedEmail(p: { company: string; job: string; url: string }) {
  const blocks: Block[] = [
    {
      dir: "ltr",
      lang: "fr",
      title: `${p.company} a accepté votre candidature`,
      lines: [`Bonne nouvelle : votre candidature pour « ${p.job} » a été acceptée.`, "L'entreprise a votre e-mail et votre téléphone, et va vous contacter pour la suite."],
      button: "Voir mes candidatures",
    },
    {
      dir: "rtl",
      lang: "ar",
      title: `شركة ${p.company} قبلت طلبك`,
      lines: [`خبر سار: تم قبول طلبك لوظيفة «${p.job}».`, "لدى الشركة بريدك وهاتفك، وستتواصل معك لإكمال الخطوات."],
      button: "عرض طلباتي",
    },
  ];
  const footer = "DZHire · Ne payez jamais pour obtenir un emploi. · لا تدفع أبدًا مالًا للحصول على وظيفة.";
  return {
    subject: `${p.company} a accepté votre candidature · تم قبول طلبك`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}

/** To the site owner: a company registered and waits for verification. Arabic + French. */
export function newCompanyEmail(p: { company: string; rc: string; details: string; phone: string | null; website: string | null; email: string | null; url: string }) {
  const facts = (l: { rc: string; details: string; phone: string; email: string; site: string }) =>
    [`${l.rc}: ${p.rc}`, p.details && `${l.details}: ${p.details}`, p.phone && `${l.phone}: ${p.phone}`, p.email && `${l.email}: ${p.email}`, p.website && `${l.site}: ${p.website}`]
      .filter(Boolean)
      .join("\n");
  const blocks: Block[] = [
    {
      dir: "rtl",
      lang: "ar",
      title: `شركة جديدة تنتظر موافقتك: ${p.company}`,
      lines: ["تحقق من رقم السجل التجاري أو NIF واتصل بالشركة قبل قبولها. لا تستطيع نشر أي وظيفة قبل موافقتك."],
      quote: facts({ rc: "RC / NIF", details: "النشاط والولاية", phone: "الهاتف", email: "الإيميل", site: "الموقع" }),
      button: "فتح صفحة القبول",
    },
    {
      dir: "ltr",
      lang: "fr",
      title: `Nouvelle entreprise à vérifier : ${p.company}`,
      lines: ["Vérifiez le numéro RC ou NIF et appelez l'entreprise avant de l'approuver. Elle ne peut rien publier avant votre accord."],
      quote: facts({ rc: "RC / NIF", details: "Secteur et wilaya", phone: "Téléphone", email: "E-mail", site: "Site" }),
      button: "Ouvrir la page de vérification",
    },
  ];
  const footer = "DZHire · Vous recevez cet e-mail en tant qu'administrateur du site. · وصلتك هذه الرسالة لأنك مدير الموقع.";
  return {
    subject: `شركة جديدة تنتظر موافقتك · ${p.company}`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}

/** To the company: the site owner approved it. French + Arabic. */
export function companyApprovedEmail(p: { company: string; url: string }) {
  const blocks: Block[] = [
    {
      dir: "ltr",
      lang: "fr",
      title: `${p.company} est vérifiée`,
      lines: ["Bonne nouvelle : votre entreprise est approuvée sur DZHire.", "Publiez votre première offre : les candidats postulent avec un CV et une vidéo de 60 secondes, et vous seul voyez leurs candidatures."],
      button: "Publier une offre",
    },
    {
      dir: "rtl",
      lang: "ar",
      title: `تم قبول شركة ${p.company}`,
      lines: ["خبر سار: شركتكم مقبولة الآن على DZHire.", "انشروا أول عرض عمل. يتقدّم المترشحون بسيرة ذاتية وفيديو من 60 ثانية، ولا يرى طلباتهم أحد غيركم."],
      button: "نشر عرض عمل",
    },
  ];
  const footer = "Connectez-vous avec le compte qui a inscrit l'entreprise. · سجّلوا الدخول بنفس الحساب الذي سجّل الشركة.";
  return {
    subject: `${p.company} est vérifiée sur DZHire · تم قبول شركتكم`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}
