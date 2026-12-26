-- Read-only audit. Does not expose exam rows, user IDs, secrets or override values.
begin read only;

select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_catalog.pg_policies
where (schemaname = 'public' and tablename in ('exam_history', 'user_stats'))
   or (schemaname = 'storage' and tablename = 'objects' and (qual ilike '%profile-images%' or with_check ilike '%profile-images%'));

select indexname, indexdef from pg_catalog.pg_indexes where schemaname = 'public' and tablename = 'exam_history';

select p.oid::regprocedure as rpc, p.prosecdef as security_definer, p.proconfig,
       pg_catalog.has_function_privilege('anon', p.oid, 'execute') as anon_execute,
       pg_catalog.has_function_privilege('authenticated', p.oid, 'execute') as authenticated_execute,
       pg_catalog.pg_get_functiondef(p.oid) ilike '%exam_history%' as references_history
from pg_catalog.pg_proc p join pg_catalog.pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname in ('get_my_user_stats', 'get_global_leaderboard');

select pg_catalog.has_schema_privilege('anon', 'study_private', 'usage') as anon_private_schema,
       pg_catalog.has_schema_privilege('authenticated', 'study_private', 'usage') as authenticated_private_schema;

-- Generic plan shape. Substitute a synthetic UUID in staging for EXPLAIN ANALYZE with real cardinality.
explain (costs off)
select id, attempt_id, exam_id, created_at
from public.exam_history
where user_id = '00000000-0000-0000-0000-000000000001'::uuid
order by created_at desc, id desc limit 26;

rollback;
