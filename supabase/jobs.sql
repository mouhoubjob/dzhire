-- DZHire jobs & applications (run AFTER talent.sql and cv.sql).
-- Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.
-- It only adds things: the site version without jobs keeps working.
--
-- Model:
--   * An APPROVED company publishes jobs. Everyone, even signed out, can read open jobs.
--   * A candidate with a video and a CV applies to a job. Only the company that posted that job
--     can then see their profile, video, CV, email and phone. Withdrawing the application ends that access.

-- ---------- Tables ----------

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers (user_id) on delete cascade,
  company_name text not null,                                   -- copied from employers by the trigger below
  title text not null check (char_length(title) between 3 and 120),
  wilaya text not null check (char_length(wilaya) between 1 and 60),
  contract text not null check (contract in ('cdi', 'cdd', 'part_time', 'internship', 'freelance', 'other')),
  salary text check (char_length(salary) <= 80),
  description text not null check (char_length(description) between 30 and 4000),
  status text not null default 'open' check (status in ('open', 'closed')),
  hidden boolean not null default false,                        -- set by the site owner only
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists jobs_open_idx on public.jobs (status, hidden, created_at desc);
create index if not exists jobs_employer_idx on public.jobs (employer_id, created_at desc);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  employer_id uuid not null references auth.users (id) on delete cascade, -- copied from the job by the trigger below
  candidate_id uuid not null references auth.users (id) on delete cascade,
  message text check (char_length(message) <= 600),
  status text not null default 'sent' check (status in ('sent', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  answered_at timestamptz,
  unique (job_id, candidate_id)
);
create index if not exists applications_employer_idx on public.applications (employer_id, candidate_id);
create index if not exists applications_candidate_idx on public.applications (candidate_id, created_at desc);

-- ---------- Helpers ----------

-- Like is_approved_employer, but signed-out visitors may call it (needed to read public jobs).
create or replace function public.employer_is_live(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.employers e where e.user_id = uid and e.status = 'approved');
$$;
revoke all on function public.employer_is_live(uuid) from public;
grant execute on function public.employer_is_live(uuid) to anon, authenticated, service_role;

-- Email and phone of everyone who applied to one of the caller's own jobs.
create or replace function public.get_job_contacts(job uuid)
returns table (candidate_id uuid, email text, phone text)
language sql stable security definer set search_path = '' as $$
  select a.candidate_id, u.email::text, c.phone
  from public.applications a
  join auth.users u on u.id = a.candidate_id
  left join public.candidate_contacts c on c.user_id = a.candidate_id
  where a.job_id = job and a.employer_id = auth.uid() and public.is_approved_employer(auth.uid());
$$;
revoke all on function public.get_job_contacts(uuid) from public, anon;
grant execute on function public.get_job_contacts(uuid) to authenticated;

-- The company name shown on a job always comes from the verified company; only the site owner can hide a job.
create or replace function public.jobs_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.hidden := false;
      new.created_at := now();
    else
      new.id := old.id;
      new.employer_id := old.employer_id;
      new.hidden := old.hidden;
      new.created_at := old.created_at;
    end if;
  end if;
  select e.company_name into new.company_name from public.employers e where e.user_id = new.employer_id;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists jobs_guard on public.jobs;
create trigger jobs_guard before insert or update on public.jobs for each row execute function public.jobs_guard();

-- The employer of an application always comes from its job; afterwards only the answer can change.
create or replace function public.applications_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    select j.employer_id into new.employer_id from public.jobs j where j.id = new.job_id;
    if auth.uid() is not null then
      new.status := 'sent';
      new.created_at := now();
      new.answered_at := null;
    end if;
  elsif auth.uid() is not null then
    if new.status not in ('accepted', 'declined') then
      raise exception 'invalid status';
    end if;
    new.id := old.id;
    new.job_id := old.job_id;
    new.employer_id := old.employer_id;
    new.candidate_id := old.candidate_id;
    new.message := old.message;
    new.created_at := old.created_at;
    new.answered_at := now();
  end if;
  return new;
end $$;
drop trigger if exists applications_guard on public.applications;
create trigger applications_guard before insert or update on public.applications for each row execute function public.applications_guard();

-- Company names are now public: a verified company that changes its name or RC number must be verified again.
create or replace function public.employers_guard() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      new.status := 'pending';
      new.reviewed_at := null;
    else
      new.user_id := old.user_id;
      if new.company_name is distinct from old.company_name or new.rc_number is distinct from old.rc_number then
        new.status := 'pending';
        new.reviewed_at := null;
      else
        new.status := old.status;
        new.reviewed_at := old.reviewed_at;
      end if;
    end if;
  end if;
  return new;
end $$;

-- ---------- Row Level Security ----------

alter table public.jobs enable row level security;
alter table public.applications enable row level security;

drop policy if exists "jobs public read" on public.jobs;
drop policy if exists "jobs employer read" on public.jobs;
drop policy if exists "jobs applicant read" on public.jobs;
drop policy if exists "jobs employer insert" on public.jobs;
drop policy if exists "jobs employer update" on public.jobs;
create policy "jobs public read" on public.jobs for select to anon, authenticated
  using (status = 'open' and not hidden and public.employer_is_live(employer_id));
create policy "jobs employer read" on public.jobs for select to authenticated using (auth.uid() = employer_id);
-- Candidates keep seeing the title of a job they applied to after it closes.
create policy "jobs applicant read" on public.jobs for select to authenticated
  using (exists (select 1 from public.applications a where a.job_id = jobs.id and a.candidate_id = auth.uid()));
create policy "jobs employer insert" on public.jobs for insert to authenticated
  with check (auth.uid() = employer_id and public.is_approved_employer(auth.uid()));
create policy "jobs employer update" on public.jobs for update to authenticated
  using (auth.uid() = employer_id and public.is_approved_employer(auth.uid()))
  with check (auth.uid() = employer_id);

drop policy if exists "applications candidate read" on public.applications;
drop policy if exists "applications candidate insert" on public.applications;
drop policy if exists "applications candidate delete" on public.applications;
drop policy if exists "applications employer read" on public.applications;
drop policy if exists "applications employer answer" on public.applications;
create policy "applications candidate read" on public.applications for select to authenticated using (auth.uid() = candidate_id);
create policy "applications candidate insert" on public.applications for insert to authenticated
  with check (
    auth.uid() = candidate_id and auth.uid() <> employer_id
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.status = 'open' and not j.hidden and public.employer_is_live(j.employer_id)
    )
    and exists (
      select 1 from public.candidate_profiles p
      where p.user_id = auth.uid() and p.video_path is not null and p.cv_path is not null
    )
  );
create policy "applications candidate delete" on public.applications for delete to authenticated using (auth.uid() = candidate_id);
create policy "applications employer read" on public.applications for select to authenticated
  using (auth.uid() = employer_id and public.is_approved_employer(auth.uid()));
create policy "applications employer answer" on public.applications for update to authenticated
  using (auth.uid() = employer_id and public.is_approved_employer(auth.uid()))
  with check (auth.uid() = employer_id);

-- A company reads the profile and files of the people who applied to it, and nobody else.
drop policy if exists "profiles applied employer read" on public.candidate_profiles;
create policy "profiles applied employer read" on public.candidate_profiles for select to authenticated
  using (
    public.is_approved_employer(auth.uid())
    and exists (select 1 from public.applications a where a.candidate_id = candidate_profiles.user_id and a.employer_id = auth.uid())
  );

drop policy if exists "files applied employer read" on storage.objects;
create policy "files applied employer read" on storage.objects for select to authenticated
  using (
    bucket_id in ('candidate-videos', 'candidate-cvs')
    and public.is_approved_employer(auth.uid())
    and exists (
      select 1 from public.candidate_profiles p
      join public.applications a on a.candidate_id = p.user_id and a.employer_id = auth.uid()
      where p.user_id::text = (storage.foldername(storage.objects.name))[1]
        and (
          (storage.objects.bucket_id = 'candidate-videos' and p.video_path = storage.objects.name)
          or (storage.objects.bucket_id = 'candidate-cvs' and p.cv_path = storage.objects.name)
        )
    )
  );

-- ---------- Table privileges (RLS above still decides which rows) ----------

grant usage on schema public to anon, authenticated, service_role;
grant select on public.jobs to anon;
grant select, insert, update on public.jobs to authenticated;
grant select, insert, update, delete on public.applications to authenticated;
grant all on public.jobs, public.applications to service_role;
