-- DZHire database schema for Supabase (PostgreSQL).
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- Uploaded CV files are never stored: only the user's own saved CVs and analysis results,
-- each row protected by Row Level Security so users can only see and delete their own data.

create extension if not exists "pgcrypto";

-- Saved CVs from the CV Builder (structured JSON)
create table if not exists public.saved_cvs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'My CV',
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists saved_cvs_user_idx on public.saved_cvs (user_id, updated_at desc);

-- ATS analyses and CV optimizations
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('ats', 'optimize')),
  title text not null default 'CV analysis',
  score integer check (score between 0 and 100),
  match_score integer check (match_score between 0 and 100),
  report jsonb not null,
  optimized_cv jsonb,
  created_at timestamptz not null default now()
);
create index if not exists analyses_user_idx on public.analyses (user_id, created_at desc);

-- Contact form messages (written by the server only)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  created_at timestamptz not null default now()
);

alter table public.saved_cvs enable row level security;
alter table public.analyses enable row level security;
alter table public.contact_messages enable row level security;

-- saved_cvs: owner-only
drop policy if exists "saved_cvs owner select" on public.saved_cvs;
drop policy if exists "saved_cvs owner insert" on public.saved_cvs;
drop policy if exists "saved_cvs owner update" on public.saved_cvs;
drop policy if exists "saved_cvs owner delete" on public.saved_cvs;
create policy "saved_cvs owner select" on public.saved_cvs for select using (auth.uid() = user_id);
create policy "saved_cvs owner insert" on public.saved_cvs for insert with check (auth.uid() = user_id);
create policy "saved_cvs owner update" on public.saved_cvs for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "saved_cvs owner delete" on public.saved_cvs for delete using (auth.uid() = user_id);

-- analyses: owner-only
drop policy if exists "analyses owner select" on public.analyses;
drop policy if exists "analyses owner insert" on public.analyses;
drop policy if exists "analyses owner delete" on public.analyses;
create policy "analyses owner select" on public.analyses for select using (auth.uid() = user_id);
create policy "analyses owner insert" on public.analyses for insert with check (auth.uid() = user_id);
create policy "analyses owner delete" on public.analyses for delete using (auth.uid() = user_id);

-- contact_messages: no policies → only the server's service-role key can insert or read.

-- Table privileges. Newer Supabase projects don't grant these automatically; RLS still restricts rows.
-- contact_messages is written by the server's service-role key only, so signed-in users get no access to it.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.saved_cvs, public.analyses to authenticated;
grant all on public.saved_cvs, public.analyses, public.contact_messages to service_role;

-- Keep updated_at current
create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
drop trigger if exists saved_cvs_touch on public.saved_cvs;
create trigger saved_cvs_touch before update on public.saved_cvs for each row execute function public.touch_updated_at();
