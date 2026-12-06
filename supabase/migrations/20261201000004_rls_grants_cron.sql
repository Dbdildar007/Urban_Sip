-- 0004: Row Level Security, grants, scheduled cleanup

alter table public.app_users        enable row level security;
alter table public.user_preferences enable row level security;
alter table public.user_addresses   enable row level security;
alter table public.user_devices     enable row level security;
alter table public.auth_events      enable row level security;
alter table public.otp_send_log     enable row level security;

-- Nobody reaches these tables with the public anon key. Writes happen via the Edge Function (service_role).
revoke all on all tables    in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon, authenticated;

-- The ONLY thing the anonymous app key may call:
grant execute on function public.request_otp_slot(text) to anon, authenticated;
grant execute on function public.upsert_user_from_firebase(text, text, public.device_platform, text, text, text, text, inet, text) to service_role;
grant execute on function public.purge_old_otp_logs() to service_role;

-- ---------------------------------------------------------------------------
-- OPTIONAL phase 2: direct client access with Firebase as a Supabase third-party auth provider.
-- Requires Supabase Dashboard > Authentication > Third-party > Firebase AND a Firebase blocking function that
-- adds the custom claim role="authenticated". Policies key on the Firebase uid in the JWT "sub".
-- ---------------------------------------------------------------------------
create or replace function public.current_app_user_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.app_users where firebase_uid = (select auth.jwt() ->> 'sub')
$$;
grant execute on function public.current_app_user_id() to authenticated;

grant select on public.app_users to authenticated;
-- column-level grant: customers can edit their profile but never loyalty_points / status / vip
grant update (full_name, email, avatar_url, date_of_birth, gender, dietary_preference, allergens,
              preferred_language, marketing_opt_in) on public.app_users to authenticated;
create policy app_users_select_own on public.app_users for select to authenticated
  using (firebase_uid = (select auth.jwt() ->> 'sub'));
create policy app_users_update_own on public.app_users for update to authenticated
  using (firebase_uid = (select auth.jwt() ->> 'sub'))
  with check (firebase_uid = (select auth.jwt() ->> 'sub'));

grant select, insert, update, delete on public.user_addresses, public.user_preferences to authenticated;
create policy addresses_own on public.user_addresses for all to authenticated
  using (user_id = public.current_app_user_id()) with check (user_id = public.current_app_user_id());
create policy preferences_own on public.user_preferences for all to authenticated
  using (user_id = public.current_app_user_id()) with check (user_id = public.current_app_user_id());

grant select, insert, update, delete on public.user_devices to authenticated;
create policy devices_own on public.user_devices for all to authenticated
  using (user_id = public.current_app_user_id()) with check (user_id = public.current_app_user_id());
-- auth_events and otp_send_log: no policies = no client access.

-- Daily cleanup (pg_cron is available on Supabase; skipped silently elsewhere)
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('purge-otp-logs', '30 3 * * *', 'select public.purge_old_otp_logs()');
exception when others then
  raise notice 'pg_cron not available; schedule purge_old_otp_logs() manually';
end $$;
