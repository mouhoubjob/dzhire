-- DZHire video profiles & employer access (run AFTER schema.sql).
-- Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.
-- After running it again, also run cv.sql, jobs.sql and close-talent.sql: companies must only see their own applicants.
--
-- Model:
--   * A job seeker records a 60-second video introduction and fills a short profile (candidate_profiles).
--     The profile is hidden until the candidate turns "visible" on.
--   * A company registers (employers) and starts as 'pending'. Only the site owner can approve it
--     (service-role key, via /admin/employers). Only APPROVED employers can browse visible candidates.
--   * Contact details (email, phone) are never listed: an employer sends a contact request, and only
--     after the candidate accepts can that employer read them (get_candidate_contact).
--   * Videos live in a PRIVATE storage bucket and are played through short-lived signed URLs.

create extension if not exists "pgcrypto";

-- ---------- Tables ----------

create table if not exists public.candidate_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  headline text not null check (char_length(headline) between 1 and 120),      -- job title / trade wanted
  wilaya text check (char_length(wilaya) <= 60),
  experience_years integer not null default 0 check (experience_years between 0 and 60),
  skills text[] not null default '{}' check (cardinality(skills) <= 20),
  languages text[] not null default '{}' check (cardinality(languages) <= 8),
  about text check (char_length(about) <= 600),
  video_path text,
  video_seconds integer check (video_seconds between 1 and 65),
  visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists candidate_profiles_visible_idx on public.candidate_profiles (visible, updated_at desc);

-- Private contact details, readable only by the candidate (and by employers through get_candidate_contact).
create table if not exists public.candidate_contacts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  phone text check (char_length(phone) <= 30),
  updated_at timestamptz not null default now()
);

create table if not exists public.employers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  company_name text not null check (char_length(company_name) between 2 and 160),
  rc_number text not null check (char_length(rc_number) between 4 and 40),      -- registre de commerce / NIF
  sector text check (char_length(sector) <= 80),
  wilaya text check (char_length(wilaya) <= 60),
  phone text check (char_length(phone) <= 30),
  website text check (char_length(website) <= 200),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.shortlists (
  employer_id uuid not null references auth.users (id) on delete cascade,
  candidate_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (employer_id, candidate_id)
);

create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references auth.users (id) on delete cascade,
  candidate_id uuid not null references auth.users (id) on delete cascade,
  message text not null check (char_length(message) between 1 and 600),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  unique (employer_id, candidate_id)
);
create index if not exists contact_requests_candidate_idx on public.contact_requests (candidate_id, created_at desc);

-- ---------- Helpers ----------

create or replace function public.is_approved_employer(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.employers e where e.user_id = uid and e.status = 'approved');
$$;

-- Contact details of a candidate, only for an employer whose request that candidate accepted.
create or replace function public.get_candidate_contact(candidate uuid)
returns table (email text, phone text)
language sql stable security definer set search_path = '' as $$
  select u.email::text, c.phone
  from auth.users u
  left join public.candidate_contacts c on c.user_id = u.id
  where u.id = candidate
    and exists (
      select 1 from public.contact_requests r
      where r.candidate_id = candidate and r.employer_id = auth.uid() and r.status = 'accepted'
    );
$$;
revoke all on function public.get_candidate_contact(uuid) from public, anon;
grant execute on function public.get_candidate_contact(uuid) to authenticated;
revoke all on function public.is_approved_employer(uuid) from public, anon;
grant execute on function public.is_approved_employer(uuid) to authenticated;

-- Users can't approve themselves: a signed-in user's writes always keep status 'pending' (insert)
-- or the old status (update). Only the service-role key (no auth.uid()) can change it.
create or replace function public.employers_guard() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.reviewed_at := null;
    else
      new.status := old.status;
      new.reviewed_at := old.reviewed_at;
      new.user_id := old.user_id;
    end if;
  end if;
  return new;
end $$;
drop trigger if exists employers_guard on public.employers;
create trigger employers_guard before insert or update on public.employers for each row execute function public.employers_guard();

-- A candidate may only answer a request (accepted/declined); nothing else in the row can change.
create or replace function public.contact_requests_guard() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if new.status not in ('accepted', 'declined') then
      raise exception 'invalid status';
    end if;
    new.employer_id := old.employer_id;
    new.candidate_id := old.candidate_id;
    new.message := old.message;
    new.created_at := old.created_at;
    new.answered_at := now();
  end if;
  return new;
end $$;
drop trigger if exists contact_requests_guard on public.contact_requests;
create trigger contact_requests_guard before update on public.contact_requests for each row execute function public.contact_requests_guard();

drop trigger if exists candidate_profiles_touch on public.candidate_profiles;
create trigger candidate_profiles_touch before update on public.candidate_profiles for each row execute function public.touch_updated_at();
drop trigger if exists candidate_contacts_touch on public.candidate_contacts;
create trigger candidate_contacts_touch before update on public.candidate_contacts for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------

alter table public.candidate_profiles enable row level security;
alter table public.candidate_contacts enable row level security;
alter table public.employers enable row level security;
alter table public.shortlists enable row level security;
alter table public.contact_requests enable row level security;

-- candidate_profiles: the owner does everything; approved employers read visible profiles that have a video.
drop policy if exists "profiles owner all" on public.candidate_profiles;
drop policy if exists "profiles employers read" on public.candidate_profiles;
create policy "profiles owner all" on public.candidate_profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles employers read" on public.candidate_profiles for select
  using (visible and video_path is not null and public.is_approved_employer(auth.uid()));

-- candidate_contacts: owner only.
drop policy if exists "contacts owner all" on public.candidate_contacts;
create policy "contacts owner all" on public.candidate_contacts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- employers: the owner reads/creates/edits their own company (status is guarded by the trigger);
-- a candidate can see the company behind a request they received.
drop policy if exists "employers owner select" on public.employers;
drop policy if exists "employers owner insert" on public.employers;
drop policy if exists "employers owner update" on public.employers;
drop policy if exists "employers seen by contacted candidates" on public.employers;
create policy "employers owner select" on public.employers for select using (auth.uid() = user_id);
create policy "employers owner insert" on public.employers for insert with check (auth.uid() = user_id);
create policy "employers owner update" on public.employers for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "employers seen by contacted candidates" on public.employers for select
  using (exists (select 1 from public.contact_requests r where r.employer_id = employers.user_id and r.candidate_id = auth.uid()));

-- shortlists: private to the approved employer.
drop policy if exists "shortlists employer all" on public.shortlists;
create policy "shortlists employer all" on public.shortlists for all
  using (auth.uid() = employer_id)
  with check (auth.uid() = employer_id and public.is_approved_employer(auth.uid()));

-- contact_requests: approved employers create and read their own; candidates read and answer theirs.
drop policy if exists "requests employer insert" on public.contact_requests;
drop policy if exists "requests employer select" on public.contact_requests;
drop policy if exists "requests employer delete" on public.contact_requests;
drop policy if exists "requests candidate select" on public.contact_requests;
drop policy if exists "requests candidate update" on public.contact_requests;
create policy "requests employer insert" on public.contact_requests for insert
  with check (
    auth.uid() = employer_id and status = 'pending' and public.is_approved_employer(auth.uid())
    and exists (select 1 from public.candidate_profiles p where p.user_id = candidate_id and p.visible and p.video_path is not null)
  );
create policy "requests employer select" on public.contact_requests for select using (auth.uid() = employer_id);
create policy "requests employer delete" on public.contact_requests for delete using (auth.uid() = employer_id);
create policy "requests candidate select" on public.contact_requests for select using (auth.uid() = candidate_id);
create policy "requests candidate update" on public.contact_requests for update using (auth.uid() = candidate_id) with check (auth.uid() = candidate_id);

-- ---------- Table privileges ----------
-- Newer Supabase projects don't grant table access to the API roles automatically.
-- RLS policies above still decide WHICH rows each user sees; these grants only allow the access at all.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on public.candidate_profiles, public.candidate_contacts, public.employers,
  public.shortlists, public.contact_requests to authenticated;
grant all on public.candidate_profiles, public.candidate_contacts, public.employers,
  public.shortlists, public.contact_requests to service_role;

-- ---------- Private video bucket ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('candidate-videos', 'candidate-videos', false, 52428800, array['video/webm', 'video/mp4', 'video/quicktime'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Files are stored as <user id>/<file name>. The owner manages their own folder;
-- approved employers can read (sign) only the current video of a visible profile.
drop policy if exists "videos owner select" on storage.objects;
drop policy if exists "videos owner insert" on storage.objects;
drop policy if exists "videos owner update" on storage.objects;
drop policy if exists "videos owner delete" on storage.objects;
drop policy if exists "videos employers read" on storage.objects;
create policy "videos owner select" on storage.objects for select
  using (bucket_id = 'candidate-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos owner insert" on storage.objects for insert
  with check (bucket_id = 'candidate-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos owner update" on storage.objects for update
  using (bucket_id = 'candidate-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos owner delete" on storage.objects for delete
  using (bucket_id = 'candidate-videos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "videos employers read" on storage.objects for select
  using (
    bucket_id = 'candidate-videos' and public.is_approved_employer(auth.uid())
    and exists (select 1 from public.candidate_profiles p where p.video_path = storage.objects.name and p.visible)
  );
