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

/** To the candidate: a verified company wants to contact them. French + Arabic. */
export function newRequestEmail(p: { company: string; details: string; message: string; url: string }) {
  const blocks: Block[] = [
    {
      dir: "ltr",
      lang: "fr",
      title: `${p.company} souhaite vous contacter`,
      lines: [
        `Une entreprise vérifiée par DZHire a vu votre CV vidéo et vous a envoyé une demande de contact.${p.details ? ` (${p.details})` : ""}`,
        "Si vous acceptez, elle verra votre e-mail, votre téléphone et votre CV (si vous en avez ajouté un).",
      ],
      quote: p.message,
      button: "Voir la demande",
    },
    {
      dir: "rtl",
      lang: "ar",
      title: `شركة ${p.company} تريد التواصل معك`,
      lines: [
        `شركة موثّقة من طرف DZHire شاهدت فيديو التعريف الخاص بك وأرسلت لك طلب تواصل.${p.details ? ` (${p.details})` : ""}`,
        "إذا قبلت الطلب، سترى الشركة بريدك وهاتفك وسيرتك الذاتية (إن أضفتها).",
      ],
      button: "عرض الطلب",
    },
  ];
  const footer =
    "Vous recevez cet e-mail car votre profil vidéo est visible sur DZHire. Vous pouvez le masquer à tout moment. · وصلتك هذه الرسالة لأن ملفك المرئي ظاهر على DZHire، ويمكنك إخفاؤه في أي وقت.";
  return {
    subject: `${p.company} souhaite vous contacter · شركة تريد التواصل معك`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}

/** To the employer: the candidate accepted, contact details are now visible. French + Arabic. */
export function acceptedEmail(p: { candidate: string; headline: string; url: string }) {
  const blocks: Block[] = [
    {
      dir: "ltr",
      lang: "fr",
      title: `${p.candidate} a accepté votre demande`,
      lines: [
        `${p.candidate}${p.headline ? ` (${p.headline})` : ""} a accepté de partager ses coordonnées avec votre entreprise.`,
        "Ouvrez DZHire pour voir son e-mail, son téléphone et son CV (s'il en a ajouté un), puis contactez-le pour un entretien.",
      ],
      button: "Voir les coordonnées",
    },
    {
      dir: "rtl",
      lang: "ar",
      title: `${p.candidate} قبل طلبك`,
      lines: [
        `وافق ${p.candidate}${p.headline ? ` (${p.headline})` : ""} على مشاركة معلومات الاتصال مع شركتك.`,
        "افتح DZHire لرؤية بريده وهاتفه وسيرته الذاتية (إن أضافها)، ثم تواصل معه لتحديد موعد مقابلة.",
      ],
      button: "عرض معلومات الاتصال",
    },
  ];
  const footer = "DZHire · Recrutement par CV vidéo en Algérie · التوظيف عبر الفيديو في الجزائر";
  return {
    subject: `${p.candidate} a accepté votre demande · قبل المترشح طلبك`,
    html: layout(blocks, p.url, footer),
    text: textOf(blocks, p.url) + `\n\n${footer}`,
  };
}
