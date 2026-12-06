-- Ops & analytics (run in SQL Editor as postgres/service_role)

-- New customers per day (last 30 days)
select date_trunc('day', created_at)::date as day, count(*) as new_users
from app_users where created_at > now() - interval '30 days' group by 1 order by 1 desc;

-- DAU / MAU
select count(*) filter (where last_login_at > now() - interval '1 day')  as dau,
       count(*) filter (where last_login_at > now() - interval '30 days') as mau,
       count(*) as total_users from app_users where status = 'active';

-- Login funnel
select event_type, success, count(*) from auth_events
where created_at > now() - interval '7 days' group by 1, 2 order by 3 desc;

-- Rate-limit pressure (who is hitting the 3/hour cap)
select phone_hash, count(*) as sends_last_hour, max(requested_at) as last_send
from otp_send_log where requested_at > now() - interval '1 hour'
group by 1 having count(*) >= 3 order by 2 desc;

-- Suspicious IPs
select ip, count(*) from otp_send_log where requested_at > now() - interval '1 hour' and ip is not null
group by 1 order by 2 desc limit 20;

-- Platform / version mix
select platform, app_version, count(*) from user_devices group by 1, 2 order by 3 desc;

-- Manual cleanup
select public.purge_old_otp_logs();
