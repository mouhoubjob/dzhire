# DZHire — Jobs and recruitment in Algeria, with free CV tools

DZHire is a Next.js 15 web app that helps job seekers:

- **Build** an ATS-friendly CV with a live preview (`/cv-builder`) and download it as Word (.docx) or PDF.
- **Check** a CV's ATS compatibility (`/ats-checker`): a transparent 0–100 score over 6 weighted categories.
- **Optimize** a CV for a specific job description (`/cv-optimizer`): job-match report, keyword gap and — with an Anthropic API key — an AI rewrite that never invents experience.
- **Save** CVs and analysis history in an account dashboard (`/dashboard`, needs Supabase).
- **Video CV** (`/video-profile`): record a 60-second introduction in the browser (or upload one). A PDF CV (uploaded or from the CV Builder) goes with it. Both are private: only companies the candidate applies to can see them.
- **Jobs** (`/jobs`, `/employers`, `/employers/jobs`): companies register with their RC / NIF, are verified by the site owner (`/admin/employers`), then post jobs. Candidates apply with their video and CV; only the company that posted the job sees the application and contact details. Needs Supabase and `talent.sql`, `cv.sql`, `jobs.sql`, `close-talent.sql`.

A free ATS CV template is served at `/templates/DZHire-ATS-CV-Template.docx` (regenerated on every build).

## Stack

| Area | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, Framer Motion, lucide-react icons |
| AI | Anthropic Claude via `@anthropic-ai/sdk` (optional, server-side only) |
| Auth / DB | Supabase (`@supabase/ssr`), row-level security |
| Documents | `unpdf` (PDF text), `mammoth` (DOCX text), `docx` (Word export), `jspdf` (PDF export) |

## Run locally

Requirements: Node.js 20+ (tested with Node 22).

```powershell
npm install
copy .env.example .env.local   # then fill in the values you have
npm run dev                    # http://localhost:3000
```

Production build:

```powershell
npm run build
npm start
```

Other scripts: `npm run typecheck`, `npm run template` (regenerates the Word template).

## What works with no credentials

| Feature | No keys | + `ANTHROPIC_API_KEY` | + Supabase keys |
|---|---|---|---|
| CV builder, Word/PDF export, template | ✅ (saved in the browser) | | ✅ also saved to account |
| ATS score (rule-based, 6 categories) | ✅ | ✅ + AI written feedback | |
| Job match report & keyword gap | ✅ | ✅ + AI-assessed experience alignment | |
| AI CV rewrite (side-by-side, downloads) | — | ✅ | |
| Login / register / reset password | — | | ✅ |
| Dashboard, history, delete account | — | | ✅ |
| Contact form | — (shows a clear message) | | ✅ |

## How the ATS score works

`src/lib/ats/engine.ts` scores six categories with fixed weights: Experience Quality 25, Skills & Keywords 20, CV Structure 20, Formatting 15, Professional Summary 10, Content Quality 10. Every point deduction comes from a visible check (sections found, bullets, metrics, action verbs, contact details, length, date consistency, keyword coverage…). The same CV always gets the same score. It is DZHire's own assessment, **not** a score from any real ATS — the UI says so.

## AI safety rules

`src/lib/ai.ts` instructs the model to use only facts present in the CV, never adding employers, titles, dates, degrees, certifications, skills or metrics. Job requirements missing from the CV are returned as `missingSkills` and shown to the user instead of being written into the CV. CV and job-description text are wrapped in tags and treated as data, not instructions. Uploaded files are parsed in memory and never stored; they are not used to train models.

## Project layout

```
src/app/            pages, API routes (parse, analyze, optimize, contact, account/delete, status), sitemap, robots, OG image
src/components/     layout, home, builder, tools (ATS/optimizer), auth, dashboard, ui
src/lib/ats/        rule-based scoring engine + lexicons (EN/FR)
src/lib/cv/         CV data model, Word/PDF generators, formatting
src/lib/supabase/   browser/server/admin clients
supabase/schema.sql database tables + RLS policies
supabase/talent.sql video profiles, employers, contact requests + private video bucket
supabase/cv.sql     candidate PDF CVs + private CV bucket
supabase/jobs.sql   jobs and applications
supabase/close-talent.sql  removes the old access where companies saw every candidate
scripts/            template generator and test scripts
```

Deployment: see **[DEPLOYMENT.md](DEPLOYMENT.md)**.
