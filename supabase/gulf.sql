-- DZHire Gulf jobs & scholarships, published by the site owner with a link to the official page.
-- Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.
-- It only adds two tables: nothing existing is changed or deleted.
--
-- Everyone can read what is published and still open. Only the site owner writes, through /admin/listings
-- (the server checks ADMIN_EMAILS and uses the service role), so there is no write policy here on purpose.

create table if not exists public.gulf_jobs (
  id uuid primary key default gen_random_uuid(),
  country text not null check (country in ('ae', 'qa', 'sa')),
  title text not null check (char_length(title) between 3 and 140),
  company text not null check (char_length(company) between 2 and 120),
  city text check (char_length(city) <= 80),
  salary text check (char_length(salary) <= 100),
  description text not null check (char_length(description) between 30 and 5000),
  requirements text not null check (char_length(requirements) between 5 and 4000),
  apply_url text not null check (apply_url ~ '^https://' and char_length(apply_url) <= 1000),
  deadline date,                                      -- empty when the ad gives none
  from_abroad boolean not null default false,         -- true: people outside the country can apply; false: only people already there
  visa boolean not null default false,                -- not used by the site
  housing boolean not null default false,             -- not used by the site
  checked_on date not null default ((now() at time zone 'Africa/Algiers')::date), -- last time the owner saw the ad online
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists gulf_jobs_list_idx on public.gulf_jobs (country, created_at desc);

create table if not exists public.scholarships (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 160),
  provider text not null check (char_length(provider) between 2 and 140),
  country text not null check (char_length(country) between 2 and 60),
  levels text[] not null check (cardinality(levels) >= 1 and levels <@ array['bachelor', 'master', 'phd', 'training']::text[]),
  funding text not null check (funding in ('full', 'partial')),
  covers text check (char_length(covers) <= 400),
  description text not null check (char_length(description) between 30 and 5000),
  requirements text not null check (char_length(requirements) between 5 and 4000),
  apply_url text not null check (apply_url ~ '^https://' and char_length(apply_url) <= 1000),
  deadline date not null,
  checked_on date not null default ((now() at time zone 'Africa/Algiers')::date),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists scholarships_deadline_idx on public.scholarships (deadline);

alter table public.gulf_jobs enable row level security;
alter table public.scholarships enable row level security;

-- A job without a deadline leaves the site 45 days after the owner last checked it.
drop policy if exists "gulf jobs public read" on public.gulf_jobs;
create policy "gulf jobs public read" on public.gulf_jobs for select to anon, authenticated
  using (
    not hidden
    and case
      when deadline is not null then deadline >= (now() at time zone 'Africa/Algiers')::date
      else checked_on >= (now() at time zone 'Africa/Algiers')::date - 45
    end
  );

drop policy if exists "scholarships public read" on public.scholarships;
create policy "scholarships public read" on public.scholarships for select to anon, authenticated
  using (not hidden and deadline >= (now() at time zone 'Africa/Algiers')::date);

revoke all on public.gulf_jobs, public.scholarships from anon, authenticated;
grant select on public.gulf_jobs, public.scholarships to anon, authenticated;
grant all on public.gulf_jobs, public.scholarships to service_role;
