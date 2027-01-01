import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isAdminEmail } from "@/lib/admin";
import { json } from "@/lib/http";
import { flagCode } from "@/lib/listings/flags";
import { COUNTRIES, LEVELS, today } from "@/lib/listings/types";
import { getSupabaseAdmin, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const optional = (max: number) => z.string().trim().max(max).transform((v) => v || null);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !Number.isNaN(Date.parse(v)));
const link = z.string().trim().max(1000).url().refine((v) => v.startsWith("https://"));

const Job = z.object({
  country: z.enum(COUNTRIES),
  title: text(3, 140),
  company: text(2, 120),
  city: optional(80),
  salary: optional(100),
  description: text(30, 5000),
  requirements: text(5, 4000),
  apply_url: link,
  deadline: z.union([date, z.literal("").transform(() => null)]),
  from_abroad: z.boolean(),
});
const Scholarship = z.object({
  title: text(3, 160),
  provider: text(2, 140),
  country: text(2, 60),
  levels: z.array(z.enum(LEVELS)).min(1),
  funding: z.enum(["full", "partial"]),
  covers: optional(400),
  description: text(30, 5000),
  requirements: text(5, 4000),
  apply_url: link,
  deadline: date,
});
const SCHEMA = { gulf_jobs: Job, scholarships: Scholarship };

const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), table: z.enum(["gulf_jobs", "scholarships"]), id: z.string().uuid().nullable(), values: z.unknown() }),
  z.object({ action: z.enum(["hide", "show", "checked", "delete"]), table: z.enum(["gulf_jobs", "scholarships"]), id: z.string().uuid() }),
]);

/** Adds, edits, hides or deletes a job or a scholarship. Only emails listed in ADMIN_EMAILS may call it. */
export async function POST(req: Request) {
  const sb = await getSupabaseServer();
  const admin = getSupabaseAdmin();
  if (!sb || !admin) return json({ error: "Not configured" }, 503);
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user || !isAdminEmail(user.email)) return json({ error: "Forbidden" }, 403);

  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return json({ error: "Invalid request" }, 400);
  const b = body.data;
  const table = admin.from(b.table);

  let result;
  if (b.action === "save") {
    const values = SCHEMA[b.table].safeParse(b.values);
    if (!values.success) return json({ error: "Invalid fields", fields: [...new Set(values.error.issues.map((i) => String(i.path[0])))] }, 400);
    // Saving means the owner has just read the ad.
    const row: Record<string, unknown> = { ...values.data, checked_on: today() };
    result = b.id ? await table.update(row).eq("id", b.id).select().maybeSingle() : await table.insert(row).select().single();
  } else if (b.action === "delete") {
    result = await table.delete().eq("id", b.id).select().maybeSingle();
  } else {
    result = await table.update(b.action === "checked" ? { checked_on: today() } : { hidden: b.action === "hide" }).eq("id", b.id).select().maybeSingle();
  }
  if (result.error || !result.data) return json({ error: "Update failed" }, 500);
  revalidatePath("/[lang]", "page"); // the cached home page shows the newest ones
  return json({ row: b.table === "scholarships" ? { ...result.data, flag: flagCode(result.data.country) } : result.data });
}
