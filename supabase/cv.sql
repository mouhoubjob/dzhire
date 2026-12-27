-- DZHire candidate CVs (run AFTER talent.sql, and BEFORE deploying the code that uses it).
-- Supabase dashboard → SQL Editor → New query → paste this whole file → Run. Safe to run again.
--
-- A candidate can attach one PDF CV to their profile. Approved employers can open it:
--   * immediately, if the candidate ticked the consent box (cv_public), or
--   * after the candidate accepts that employer's contact request.
-- In both cases the profile must be visible. The file lives in a PRIVATE bucket.

alter table public.candidate_profiles add column if not exists cv_path text;
alter table public.candidate_profiles add column if not exists cv_public boolean not null default false;

-- A profile can only point to a file in its owner's folder.
alter table public.candidate_profiles drop constraint if exists candidate_profiles_cv_path_own;
alter table public.candidate_profiles add constraint candidate_profiles_cv_path_own
  check (cv_path is null or split_part(cv_path, '/', 1) = user_id::text);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('candidate-cvs', 'candidate-cvs', false, 5242880, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Files are stored as <user id>/<file name>. The owner manages their own folder.
drop policy if exists "cvs owner select" on storage.objects;
drop policy if exists "cvs owner insert" on storage.objects;
drop policy if exists "cvs owner delete" on storage.objects;
drop policy if exists "cvs employers read" on storage.objects;
create policy "cvs owner select" on storage.objects for select
  using (bucket_id = 'candidate-cvs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "cvs owner insert" on storage.objects for insert
  with check (bucket_id = 'candidate-cvs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "cvs owner delete" on storage.objects for delete
  using (bucket_id = 'candidate-cvs' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "cvs employers read" on storage.objects for select
  using (
    bucket_id = 'candidate-cvs' and public.is_approved_employer(auth.uid())
    and exists (
      select 1 from public.candidate_profiles p
      where p.cv_path = storage.objects.name
        and p.visible
        and (
          p.cv_public
          or exists (
            select 1 from public.contact_requests r
            where r.candidate_id = p.user_id and r.employer_id = auth.uid() and r.status = 'accepted'
          )
        )
    )
  );
