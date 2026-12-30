# Deploying DZHire

> **Status:** the app has been built and tested locally only. It is **not deployed, not on a domain and not indexed by Google** yet. Follow the steps below to put it online.

Target setup: **Vercel** (hosting, HTTPS) + **Supabase** (auth, database) + **Anthropic** (AI) + your domain.

---

## 1. Put the code in a Git repository

Vercel deploys from GitHub, GitLab or Bitbucket.

```powershell
cd C:\Users\USER\Documents\DZHire
git init
git add .
git commit -m "DZHire initial version"
```

Create an empty **private** repository on GitHub, then push (replace the URL):

```powershell
git remote add origin https://github.com/<you>/dzhire.git
git push -u origin main
```

`.env.local` is in `.gitignore` — never commit keys.

---

## 2. Supabase (accounts, dashboard, contact form)

1. Create a project at <https://supabase.com/dashboard> (pick the region closest to your users, e.g. Frankfurt `eu-central-1` for Algeria/Europe).
2. **SQL Editor → New query** → paste the whole content of `supabase/schema.sql` → **Run**. This creates `saved_cvs`, `analyses`, `contact_messages` with row-level security so each user only sees their own rows.
3. **Project Settings → API** — copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret key → `SUPABASE_SERVICE_ROLE_KEY` (server only — never put it in a `NEXT_PUBLIC_` variable)
4. **Authentication → URL Configuration**:
   - Site URL: `https://your-domain.com`
   - Redirect URLs: add `https://your-domain.com/auth/callback` (sign-up confirmation and password-reset links both go through it), plus `http://localhost:3000/auth/callback` for local testing and `https://*.vercel.app/auth/callback` while testing previews.
5. **Authentication → Providers → Email**: keep "Confirm email" on. For production volume, set up custom SMTP (**Project Settings → Authentication → SMTP**) — Supabase's built-in mailer is rate-limited and meant for testing.
6. Contact-form messages appear in **Table Editor → contact_messages**.
7. **Video profiles & employers:** SQL Editor → New query → paste the whole content of `supabase/talent.sql` → **Run** (after `schema.sql`). It creates the `candidate_profiles`, `candidate_contacts`, `employers`, `shortlists` and `contact_requests` tables with RLS, and the **private** storage bucket `candidate-videos` (50 MB per file, video types only). Then run `supabase/cv.sql` the same way: it adds the candidate CV columns and the **private** bucket `candidate-cvs` (PDF, 5 MB). Run it **before** deploying the code that uses it, otherwise saving a profile fails. Then run `supabase/jobs.sql` (jobs and applications), deploy, and run `supabase/close-talent.sql` last: it removes the old access where every approved company saw every candidate. Running `talent.sql` or `cv.sql` again restores that access, so run `close-talent.sql` again after them.
8. Set `ADMIN_EMAILS` (your own email, comma-separated for several) in Vercel. Signed in with that email, open **/admin/employers** to approve or reject companies. Each new registration sends an email to these addresses (needs `RESEND_API_KEY`). Until a company is approved it cannot post jobs. The same page hides an unsuitable job.
9. **Email (Resend):** Supabase's built-in mailer only sends to project team members, 2 emails per hour. Create a free account at <https://resend.com>, add and verify your domain (3 DNS records at your registrar), create an API key with *Sending access*, then in Supabase → **Authentication → Emails → SMTP Settings** enable custom SMTP: host `smtp.resend.com`, port `465`, user `resend`, password = the API key, sender `noreply@your-domain`. Set the same key as `RESEND_API_KEY` in Vercel for application notifications.
10. **Authentication → URL Configuration → Redirect URLs:** add `https://your-domain.com/**` (and `http://localhost:3000/**` for local tests). The confirmation and password-reset links carry a `?next=` parameter, which an exact `/auth/callback` entry doesn't match.
11. On the Supabase free plan, Storage is limited to 1 GB (≈ 130 one-minute videos at the recorder's ~1 Mbps). Upgrade the plan before launch.

---

## 3. Anthropic API key (AI rewrite & AI feedback)

1. Create a key at <https://console.anthropic.com/settings/keys> and add billing/credits.
2. Set `ANTHROPIC_API_KEY`. Optionally `ANTHROPIC_MODEL` (default `claude-opus-5-5`).
3. The key is only read in server code (`src/lib/ai.ts`, marked `server-only`); it is never sent to the browser.

Without a key the site still works: the ATS score and job-match report use the rule-based engine, and the optimizer explains that AI rewriting isn't enabled.

**Timeouts:** the optimize route sets `maxDuration = 300` seconds. AI rewrites usually take 30–90 s. On Vercel, make sure your plan allows functions of that length (Fluid compute, enabled by default on new projects, allows it on all plans).

---

## 4. Deploy on Vercel

1. <https://vercel.com/new> → import the repository. Framework preset: **Next.js** (auto-detected). Build command `npm run build`, output default.
2. **Settings → Environment Variables** (Production, and Preview if you want):

| Variable | Required | Value |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | yes | `https://your-domain.com` (no trailing slash) — used for canonicals, sitemap, OG tags |
| `NEXT_PUBLIC_CONTACT_EMAIL` | recommended | public contact address |
| `ANTHROPIC_API_KEY` | for AI | from step 3 |
| `ANTHROPIC_MODEL` | no | override model id |
| `NEXT_PUBLIC_SUPABASE_URL` | for accounts | from step 2 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | for accounts | from step 2 |
| `SUPABASE_SERVICE_ROLE_KEY` | for accounts | from step 2 (mark as **Sensitive**) |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | no | Search Console HTML-tag token (step 6) |
| `NEXT_PUBLIC_GA_ID` | no | GA4 id `G-…` (step 7) |

3. **Deploy.** After changing any `NEXT_PUBLIC_*` variable, redeploy — those are baked in at build time.
4. Smoke-test the `*.vercel.app` URL: home, `/cv-builder` downloads, `/ats-checker` upload, `/cv-optimizer`, `/login` signup email, `/dashboard`, `/contact`.

---

## 5. Custom domain & HTTPS

1. Vercel → Project → **Settings → Domains** → add `your-domain.com` and `www.your-domain.com` (set one to redirect to the other).
2. At your registrar, add the DNS records Vercel shows (typically an `A` record for the apex and a `CNAME` for `www` to the Vercel target). Use exactly the values on the Domains page.
3. Vercel issues the HTTPS certificate automatically once DNS resolves (minutes to a few hours). HTTP is redirected to HTTPS.
4. Make sure `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL/redirects use the final domain, then redeploy.

---

## 6. Google Search Console & sitemap

The site already ships: per-page titles/descriptions, canonical URLs, Open Graph/Twitter tags, a generated OG image, JSON-LD (Organization, WebApplication, FAQPage), `/sitemap.xml` and `/robots.txt` (which disallows `/api/`, `/dashboard`, `/reset-password`, `/auth/`).

1. Open <https://search.google.com/search-console> → **Add property**.
   - **Domain property** (recommended): verify with the DNS TXT record Google gives you, at your registrar.
   - Or **URL-prefix property** with the **HTML tag** method: copy only the `content` value into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, redeploy, then click Verify.
2. **Sitemaps** → submit `https://your-domain.com/sitemap.xml`.
3. **URL Inspection** → request indexing for `/`, `/ats-checker`, `/cv-builder`, `/cv-optimizer`.
4. Indexing usually takes days to weeks and is decided by Google. No ranking is guaranteed.

Optionally also add the site to Bing Webmaster Tools (it can import from Search Console).

---

## 7. Google Analytics (optional)

1. Create a GA4 property → Web data stream → copy the measurement ID (`G-XXXXXXXXXX`).
2. **Before enabling:** update section 6 "Cookies" of `src/app/privacy/page.tsx` to state that Google Analytics is used, and add a cookie-consent banner if you serve users in the EU/UK or other regions that require consent.
3. Set `NEXT_PUBLIC_GA_ID` and redeploy. The script only loads when the variable is set (IP anonymisation on).

---

## 8. Production checklist

- [ ] `npm run build` passes locally
- [ ] All env vars set in Vercel; redeployed after setting them
- [ ] `supabase/schema.sql` run; RLS enabled on all three tables (Table Editor shows "RLS enabled")
- [ ] Supabase Site URL + redirect URLs use the real domain
- [ ] Sign up → confirmation email → login → dashboard works
- [ ] Password reset email link opens `/reset-password` and works
- [ ] Contact form row appears in `contact_messages`
- [ ] `supabase/talent.sql` run; bucket `candidate-videos` exists and is **not** public
- [ ] `supabase/cv.sql` run; bucket `candidate-cvs` exists and is **not** public
- [ ] `supabase/jobs.sql` then `supabase/close-talent.sql` run
- [ ] Video profile: record on a phone (Android Chrome and iPhone Safari), save, reload — the video plays
- [ ] A second account registered as employer can't post a job until approved in `/admin/employers`
- [ ] `RESEND_API_KEY` set: applying emails the company; accepting an application emails the candidate
- [ ] An application is visible to the company that posted the job, not to another approved company; withdrawing it removes the access
- [ ] Custom domain shows a valid HTTPS certificate
- [ ] Search Console verified, sitemap submitted
- [ ] Privacy policy, terms and contact details reviewed (ideally by a legal professional for your jurisdiction)

## Known limits

- **Rate limiting** is in-memory per server instance (per-IP, per-endpoint). On Vercel each instance counts separately; for strict limits use a shared store (e.g. Upstash Redis or Vercel Firewall rules).
- **PDF export** uses standard PDF fonts: Latin text (English, French) renders correctly; Arabic and other non-Latin scripts are transliterated or dropped in the PDF. The Word export supports all scripts.
- **Scanned (image-only) PDFs** can't be read — the user is told to upload a text-based PDF or DOCX. There is no OCR.
- AI rewrites cost Anthropic API credits per request; monitor usage in the Anthropic Console.
- **Video profiles:** videos are stored as recorded (no server-side transcoding or compression). WebM files recorded in Chrome may not play in Safari on older iPhones; uploads are limited to MP4, WebM and MOV. Employers are approved by hand; there is no online payment for employer subscriptions yet.
