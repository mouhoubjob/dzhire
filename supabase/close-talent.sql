-- DZHire: closes the old "every approved company sees every visible candidate" access.
-- Run it right after deploying the jobs version of the site (needs jobs.sql). Safe to run again.
-- If you ever run talent.sql or cv.sql again, run this file again afterwards: they recreate the old access.
-- It deletes no data. From now on a company sees only the candidates who applied to its own jobs.

drop policy if exists "profiles employers read" on public.candidate_profiles;
drop policy if exists "videos employers read" on storage.objects;
drop policy if exists "cvs employers read" on storage.objects;
drop policy if exists "requests employer insert" on public.contact_requests;
revoke execute on function public.get_candidate_contact(uuid) from authenticated;
