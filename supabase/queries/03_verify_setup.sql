-- Run after applying the migrations: everything below should return rows / true.

select table_name, row_security from (
  select c.relname as table_name, c.relrowsecurity as row_security
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind = 'r'
    and c.relname in ('app_users','user_addresses','user_devices','user_preferences','auth_events','otp_send_log')
) t order by 1;                                   -- row_security must be true for all 6

select proname, prosecdef from pg_proc
where proname in ('request_otp_slot','upsert_user_from_firebase','purge_old_otp_logs');   -- 3 rows, security definer

select has_function_privilege('anon', 'public.request_otp_slot(text)', 'execute') as anon_can_request_slot,   -- true
       has_table_privilege('anon', 'public.app_users', 'select')                  as anon_can_read_users;     -- false

select indexname from pg_indexes where schemaname = 'public' and tablename in ('app_users','user_addresses','otp_send_log') order by 1;
