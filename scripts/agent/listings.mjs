/**
 * The only door between the research agent and the site's database. Run from the project folder:
 *   node scripts/agent/listings.mjs list                       everything saved + recently rejected links
 *   node scripts/agent/listings.mjs add <file.json>            {"table": "gulf_jobs" | "scholarships", "values": {...}}
 *   node scripts/agent/listings.mjs reject <url> <reason>      remember a link that was turned down
 *   node scripts/agent/listings.mjs checked <table> <id>       seen open on its official page today
 *   node scripts/agent/listings.mjs hide <table> <id> <reason> closed or wrong (can be shown again by the owner)
 * It can't delete, edit texts or touch any other table. In "review" mode (config.json) everything it adds stays
 * hidden until the owner shows it. In "auto" mode only links on approvedHosts go online directly.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
createRequire(import.meta.url)("@next/env").loadEnvConfig(ROOT, false, { info() {}, error() {} });
const config = JSON.parse(readFileSync(process.env.AGENT_CONFIG || join(ROOT, "scripts/agent/config.json"), "utf8"));
const LOG = process.env.AGENT_LOG || join(ROOT, ".claude/agent/log.jsonl");

const stop = (message) => {
  console.error(`REFUSED: ${message}`);
  process.exit(1);
};
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Algiers" }).format(new Date());
const readLog = () => (existsSync(LOG) ? readFileSync(LOG, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);
const log = (entry) => {
  mkdirSync(dirname(LOG), { recursive: true });
  appendFileSync(LOG, `${JSON.stringify({ day: today, ...entry })}\n`);
};

// Same limits as src/app/api/admin/listings/route.ts
const text = (min, max) => z.string().trim().min(min).max(max);
const optional = (max) => z.string().trim().max(max).nullish().transform((v) => v || null);
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !Number.isNaN(Date.parse(v)) && v >= today, "must be a real date, today or later");
const link = z.string().trim().max(1000).url().refine((v) => v.startsWith("https://"), "must start with https://");
const SCHEMA = {
  gulf_jobs: z.strictObject({
    country: z.enum(["ae", "qa", "sa"]),
    title: text(3, 140),
    company: text(2, 120),
    city: optional(80),
    salary: optional(100),
    description: text(30, 5000),
    requirements: text(5, 4000),
    apply_url: link,
    deadline: date.nullable(),
    from_abroad: z.boolean(),
  }),
  scholarships: z.strictObject({
    title: text(3, 160),
    provider: text(2, 140),
    country: text(2, 60),
    levels: z.array(z.enum(["bachelor", "master", "phd", "training"])).min(1),
    funding: z.enum(["full", "partial"]),
    covers: optional(400),
    description: text(30, 5000),
    requirements: text(5, 4000),
    apply_url: link,
    deadline: date,
  }),
};

/** Not official pages: social networks, short links, job boards and scholarship blogs. */
const BLOCKED =
  /(^|\.)(facebook|instagram|tiktok|x|twitter|linkedin|telegram|t|wa|whatsapp|bit|tinyurl|goo|forms|indeed|bayt|naukrigulf|gulftalent|glassdoor|monster|jooble|laimoon|dubizzle|drjobpro|scholarshiptab|scholarshipset|scholarshipsads|scholars4dev|opportunitiesforafricans|opportunitydesk|afterschoolafrica|youthop|mina7|for9a|marj3)\.(com|me|ly|gl|gle|net|org|ae|io)$/i;
const SCAM = /(registration|processing|visa|application|recruitment|medical) fees?( must| to) (be )?pa(id|y)|send (money|payment)|western union|whats\s?app|@(gmail|yahoo|hotmail|outlook)\./i;

/** The owner's decision: no medical or specialised health jobs. Hospital office jobs and HSE jobs are fine. */
const MEDICAL =
  /\b(nurs(e|es|ing)|midwi(fe|ves|fery)|doctors?|physicians?|surgeons?|surgical|dent(al|ists?)|orthodont\w*|pharmac(y|ists?)|\w*therapists?|paramedics?|radiolog\w*|radiograph\w*|sonograph\w*|an(a)?esthe\w*|p(a)?ediatric\w*|cardiolog\w*|oncolog\w*|dermatolog\w*|psychiatr\w*|psychologists?|optometr\w*|dieti(t|c)ians?|phlebotom\w*|clinical|caregivers?|infirmi(er|ère)s?|médecins?|medical (officer|director|consultant|technologist|technician|laborator\w*|lab|imaging|resident|specialist)|general practitioners?|emergency medical)\b/i;

const hostOf = (u) => new URL(u).hostname.toLowerCase().replace(/^www\./, "");
/** Two links to the same ad: tracking parameters, "www." and the last slash don't count. */
const same = (u) => {
  const x = new URL(u);
  for (const k of [...x.searchParams.keys()]) if (/^(utm_|fbclid|gclid|src$|source$|ref$)/i.test(k)) x.searchParams.delete(k);
  return `${hostOf(u)}${x.pathname.replace(/\/+$/, "")}${x.search}`.toLowerCase();
};
const plain = (s) => s.normalize("NFD").replace(/[^\p{L}\p{N}]+/gu, " ").trim().toLowerCase();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) stop("the database isn't configured in .env.local");
const db = createClient(url, key, { auth: { persistSession: false } });
const must = ({ data, error }) => (error ? stop(`database: ${error.message}`) : data);

const [cmd, a, b, ...rest] = process.argv.slice(2);
const checkTable = (t) => (t in SCHEMA ? t : stop(`unknown table "${t}"`));
const checkId = (id) => (/^[0-9a-f-]{36}$/i.test(id ?? "") ? id : stop("bad id"));
const all = async (t) => must(await db.from(t).select("*").order("created_at", { ascending: false }).limit(1000));

if (cmd === "list") {
  for (const t of Object.keys(SCHEMA)) {
    console.log(`\n## ${t}`);
    for (const r of await all(t))
      console.log(JSON.stringify({ id: r.id, title: r.title, by: r.company ?? r.provider, country: r.country, deadline: r.deadline, checked_on: r.checked_on, hidden: r.hidden, apply_url: r.apply_url }));
  }
  console.log("\n## rejected before (don't study these again)");
  for (const e of readLog().filter((e) => e.action === "reject").slice(-200)) console.log(`${e.url} — ${e.reason}`);
  console.log(`\nToday: ${today}. Mode: ${config.mode}. Limits a day: ${JSON.stringify(config.maxPerDay)}`);
} else if (cmd === "add") {
  const input = JSON.parse(readFileSync(a ?? stop("no file given"), "utf8"));
  const table = checkTable(input.table);
  const parsed = SCHEMA[table].safeParse(input.values);
  if (!parsed.success) stop(parsed.error.issues.map((i) => `${i.path.join(".") || "values"}: ${i.message}`).join("; "));
  const v = parsed.data;
  const host = hostOf(v.apply_url);
  if (BLOCKED.test(host)) stop(`${host} isn't an official page: find the ad on the employer's or institution's own site`);
  if (new URL(v.apply_url).pathname.length <= 1 && !new URL(v.apply_url).search) stop("the link is a home page: give the page of this exact ad");
  if (SCAM.test(`${v.description} ${v.requirements} ${v.covers ?? ""}`)) stop("the text mentions fees or a private contact: possible scam");
  if (table === "gulf_jobs" && MEDICAL.test(v.title)) stop("medical and specialised health jobs are excluded by the owner");
  const added = readLog().filter((e) => e.action === "add" && e.table === table && e.day === today).length;
  if (added >= config.maxPerDay[table]) stop(`today's limit for ${table} is reached (${config.maxPerDay[table]})`);
  const who = v.company ?? v.provider;
  for (const r of await all(table))
    if (same(r.apply_url) === same(v.apply_url) || (plain(r.title) === plain(v.title) && plain(r.company ?? r.provider) === plain(who) && r.country === v.country)) stop(`already saved: ${r.title} (${r.id})`);
  let page = 0;
  try {
    page = (await fetch(v.apply_url, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" } })).status;
  } catch {}
  if (page === 404 || page === 410) stop(`the link doesn't work (${page})`);
  const hidden = !(config.mode === "auto" && page >= 200 && page < 300 && config.approvedHosts.some((h) => host === h || host.endsWith(`.${h}`)));
  const row = must(await db.from(table).insert({ ...v, hidden, checked_on: today }).select().single());
  log({ action: "add", table, id: row.id, title: v.title, url: v.apply_url, hidden, page });
  console.log(`SAVED ${hidden ? "hidden, waiting for the owner" : "ONLINE"}: ${row.title} (${row.id}). Link answered ${page || "nothing"}${page >= 200 && page < 300 ? "" : ": tell the owner to open it"}.`);
} else if (cmd === "reject") {
  if (!a || !b) stop("give the link and the reason");
  log({ action: "reject", url: same(a), reason: [b, ...rest].join(" ").slice(0, 300) });
  console.log("noted");
} else if (cmd === "checked" || cmd === "hide") {
  const table = checkTable(a);
  const id = checkId(b);
  const reason = rest.join(" ").trim();
  if (cmd === "hide" && !reason) stop("give the reason");
  const row = must(await db.from(table).update(cmd === "hide" ? { hidden: true } : { checked_on: today }).eq("id", id).select("id,title").maybeSingle());
  if (!row) stop("not found");
  log({ action: cmd, table, id, title: row.title, ...(reason && { reason }) });
  console.log(`${cmd === "hide" ? "HIDDEN" : "CHECKED"}: ${row.title}`);
} else stop("use list, add, reject, checked or hide");
