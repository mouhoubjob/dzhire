import { json, rateLimit } from "@/lib/http";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { z } from "zod";

export const runtime = "nodejs";

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().min(10).max(5000),
  website: z.string().max(0).optional(), // honeypot: must stay empty
});

export async function POST(req: Request) {
  if (!rateLimit(req, "contact", 5, 10 * 60_000)) return json({ error: "Too many messages. Please try again later." }, 429);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: "Please fill in your name, a valid email and a message of at least 10 characters." }, 400);
  const { website, ...msg } = parsed.data;
  if (website) return json({ ok: true });

  const admin = getSupabaseAdmin();
  if (!admin) return json({ error: "The contact form isn't configured yet. Please email us directly." }, 503);
  const { error } = await admin.from("contact_messages").insert(msg);
  if (error) {
    console.error("contact insert failed", error);
    return json({ error: "We couldn't send your message. Please try again." }, 500);
  }
  return json({ ok: true });
}
