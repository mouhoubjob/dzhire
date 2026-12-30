import { z } from "zod";
import { adminEmails } from "@/lib/admin";
import { newCompanyEmail, sendEmail } from "@/lib/email";
import { json, rateLimit } from "@/lib/http";
import { msg } from "@/lib/api-messages";
import { getSupabaseServer } from "@/lib/supabase/server";
import type { Employer } from "@/lib/talent/types";

export const runtime = "nodejs";

const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const Body = z.object({
  company_name: z.string().trim().min(2).max(160),
  rc_number: z.string().trim().min(4).max(40),
  sector: optional(80),
  wilaya: optional(60),
  phone: optional(30),
  website: optional(200),
});

/**
 * Registers a company as "pending", then emails the site owner (ADMIN_EMAILS) to verify it.
 * The insert runs with the user's own session: Row Level Security and the database trigger still apply,
 * and an account can register only one company, so the owner gets one email per company.
 */
export async function POST(req: Request) {
  if (!rateLimit(req, "employer-register", 10, 60_000)) return json({ error: msg(req, "tooMany") }, 429);
  const sb = await getSupabaseServer();
  if (!sb) return json({ error: msg(req, "accountsOff") }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return json({ error: msg(req, "notSignedIn") }, 401);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Invalid request" }, 400);

  const { data, error } = await sb.from("employers").insert({ ...parsed.data, user_id: user.id }).select("*").single();
  if (error || !data) return json({ error: "Could not save" }, error?.code === "23505" ? 409 : 500);
  const employer = data as Employer;

  // Failure here never undoes the registration: the company is still listed in /admin/employers.
  const mail = newCompanyEmail({
    company: employer.company_name,
    rc: employer.rc_number,
    details: [employer.sector, employer.wilaya].filter(Boolean).join(" · "),
    phone: employer.phone,
    website: employer.website,
    email: user.email ?? null,
    url: `${new URL(req.url).origin}/fr/admin/employers`,
  });
  await Promise.all(adminEmails().map((to) => sendEmail(to, mail.subject, mail.html, mail.text)));
  return json({ employer });
}
