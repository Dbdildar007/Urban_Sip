-- 0003: business functions

-- Server-side OTP quota: 3 sends / phone / rolling hour, 30s cooldown, 20 sends / IP / hour.
-- Called by the app BEFORE asking Firebase to send the SMS.
create or replace function public.request_otp_slot(p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  c_max_per_hour  constant int := 3;
  c_max_per_ip    constant int := 20;
  c_cooldown      constant interval := interval '30 seconds';
  c_window        constant interval := interval '1 hour';
  -- Change this salt once in production (any random string) and keep it private.
  c_salt          constant text := 'urban-sip-otp-v1';
  v_hash   text;
  v_ip     inet;
  v_count  int;
  v_oldest timestamptz;
  v_last   timestamptz;
  v_ip_count int;
begin
  if p_phone is null or p_phone !~ '^\+[1-9][0-9]{7,14}$' then
    return jsonb_build_object('allowed', false, 'reason', 'invalid_phone', 'retry_after_seconds', 0);
  end if;

  v_hash := encode(extensions.digest(c_salt || p_phone, 'sha256'), 'hex');

  -- PostgREST forwards the caller's IP in x-forwarded-for
  begin
    v_ip := nullif(split_part(coalesce(current_setting('request.headers', true)::json ->> 'x-forwarded-for', ''), ',', 1), '')::inet;
  exception when others then
    v_ip := null;
  end;

  -- serialise concurrent requests for the same phone
  perform pg_advisory_xact_lock(hashtextextended(v_hash, 0));

  select count(*), min(requested_at), max(requested_at)
    into v_count, v_oldest, v_last
    from public.otp_send_log
   where phone_hash = v_hash and requested_at > now() - c_window;

  if v_count >= c_max_per_hour then
    insert into public.auth_events(event_type, success, error_code, ip, metadata)
      values ('otp_rate_limited', false, 'phone_limit', v_ip, jsonb_build_object('phone_hash', v_hash));
    return jsonb_build_object('allowed', false, 'reason', 'limit',
      'retry_after_seconds', greatest(1, ceil(extract(epoch from (v_oldest + c_window - now())))::int));
  end if;

  if v_last is not null and now() - v_last < c_cooldown then
    return jsonb_build_object('allowed', false, 'reason', 'cooldown',
      'retry_after_seconds', greatest(1, ceil(extract(epoch from (v_last + c_cooldown - now())))::int));
  end if;

  if v_ip is not null then
    select count(*) into v_ip_count from public.otp_send_log
     where ip = v_ip and requested_at > now() - c_window;
    if v_ip_count >= c_max_per_ip then
      insert into public.auth_events(event_type, success, error_code, ip)
        values ('otp_rate_limited', false, 'ip_limit', v_ip);
      return jsonb_build_object('allowed', false, 'reason', 'ip_limit', 'retry_after_seconds', 3600);
    end if;
  end if;

  insert into public.otp_send_log(phone_hash, ip) values (v_hash, v_ip);
  insert into public.auth_events(event_type, success, ip, metadata)
    values ('otp_requested', true, v_ip, jsonb_build_object('phone_hash', v_hash));

  return jsonb_build_object('allowed', true, 'remaining', c_max_per_hour - v_count - 1);
end $$;

-- Create-or-update the customer after Firebase verified the OTP. Called ONLY by the Edge Function (service_role).
create or replace function public.upsert_user_from_firebase(
  p_firebase_uid text,
  p_phone        text,
  p_platform     public.device_platform default null,
  p_device_id    text default null,
  p_os_version   text default null,
  p_app_version  text default null,
  p_fcm_token    text default null,
  p_ip           inet default null,
  p_user_agent   text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user   public.app_users;
  v_is_new boolean := false;
begin
  select * into v_user from public.app_users where firebase_uid = p_firebase_uid for update;

  if not found then
    -- same phone, new Firebase uid (e.g. Firebase account recreated): re-link the existing customer
    select * into v_user from public.app_users where phone_e164 = p_phone for update;
    if found then
      update public.app_users set firebase_uid = p_firebase_uid where id = v_user.id;
    end if;
  end if;

  if v_user.id is not null and v_user.status = 'blocked' then
    insert into public.auth_events(user_id, event_type, success, error_code, platform, app_version, ip, user_agent)
      values (v_user.id, 'login_blocked', false, 'ACCOUNT_BLOCKED', p_platform, p_app_version, p_ip, p_user_agent);
    -- return (not raise) so the audit row above is committed; the Edge Function maps this to HTTP 403
    return jsonb_build_object('blocked', true);
  end if;

  if v_user.id is null then
    insert into public.app_users(firebase_uid, phone_e164, phone_verified_at)
      values (p_firebase_uid, p_phone, now())
      returning * into v_user;
    v_is_new := true;
    insert into public.user_preferences(user_id) values (v_user.id);
  else
    update public.app_users
       set last_login_at      = now(),
           login_count        = login_count + 1,
           phone_verified_at  = coalesce(phone_verified_at, now()),
           status             = 'active',        -- a "deleted" customer signing in again is reactivated
           deleted_at         = null
     where id = v_user.id
     returning * into v_user;
    insert into public.user_preferences(user_id) values (v_user.id) on conflict do nothing;
  end if;

  if p_device_id is not null and p_platform is not null then
    insert into public.user_devices(user_id, device_id, platform, os_version, app_version, fcm_token, last_seen_at)
      values (v_user.id, p_device_id, p_platform, p_os_version, p_app_version, p_fcm_token, now())
    on conflict (user_id, device_id) do update
      set platform = excluded.platform,
          os_version = excluded.os_version,
          app_version = excluded.app_version,
          fcm_token = coalesce(excluded.fcm_token, public.user_devices.fcm_token),
          last_seen_at = now();
  end if;

  insert into public.auth_events(user_id, event_type, success, platform, app_version, ip, user_agent)
    values (v_user.id, 'login_success', true, p_platform, p_app_version, p_ip, p_user_agent);

  return jsonb_build_object(
    'isNewUser', v_is_new,
    'profile', jsonb_build_object(
      'id', v_user.id, 'firebase_uid', v_user.firebase_uid, 'phone_e164', v_user.phone_e164,
      'full_name', v_user.full_name, 'email', v_user.email, 'loyalty_points', v_user.loyalty_points,
      'referral_code', v_user.referral_code, 'status', v_user.status));
end $$;

-- Housekeeping (run daily via pg_cron, see 0004)
create or replace function public.purge_old_otp_logs()
returns void language sql security definer set search_path = public as $$
  delete from public.otp_send_log where requested_at < now() - interval '2 days';
  delete from public.auth_events where created_at < now() - interval '180 days';
$$;
