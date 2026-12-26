-- Rollback for 03. Does not modify exam rows, stats, baselines or existing policies.
begin;
set local lock_timeout = '3s';
alter table public.exam_history drop constraint if exists study_attempt_payload_bounds;
drop policy if exists "Study 03 select own profile image for upsert" on storage.objects;
commit;
