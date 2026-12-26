-- 03, optional. Apply separately after deploying the compatible client.
-- Protects column ranges at the DB boundary and enables own-avatar upsert.
-- Existing rows are not scanned or changed. This does not authenticate scores.
begin;
set local lock_timeout = '3s';

do $$
begin
  if not exists (
    select from pg_catalog.pg_constraint
    where conrelid = 'public.exam_history'::regclass and conname = 'study_attempt_payload_bounds'
  ) then
    alter table public.exam_history add constraint study_attempt_payload_bounds check (
      attempt_id is not null
      and exam_id is not null and pg_catalog.char_length(exam_id::text) between 1 and 256
      and exam_name is not null and pg_catalog.char_length(exam_name::text) between 1 and 512
      and total is not null and total between 1 and 10000
      and (correct is null or correct between 0 and total)
      and ((score is null and correct is null) or (score is not null and score between 0 and 10 and correct is not null))
      and duration_seconds is not null and duration_seconds between 0 and 2678400
    ) not valid;
  end if;
end
$$;

drop policy if exists "Study 03 select own profile image for upsert" on storage.objects;
create policy "Study 03 select own profile image for upsert"
on storage.objects for select to authenticated
using (
  bucket_id = 'profile-images'
  and name in (
    (select auth.uid())::text || '/avatar.webp',
    (select auth.uid())::text || '/cover.webp',
    (select auth.uid())::text || '/background.webp'
  )
);

commit;
