-- Reusable customer queries (SQL Editor, or copy into server code). Replace the :params.

-- Profile by phone
select id, phone_e164, full_name, email, loyalty_points, loyalty_tier, status, last_login_at
from app_users where phone_e164 = '+919876543210';

-- Full customer card (profile + default address + devices)
select u.*, a.line1, a.city, a.pincode,
       (select jsonb_agg(jsonb_build_object('platform', d.platform, 'app', d.app_version, 'seen', d.last_seen_at))
          from user_devices d where d.user_id = u.id) as devices
from app_users u
left join user_addresses a on a.user_id = u.id and a.is_default and a.deleted_at is null
where u.id = '00000000-0000-0000-0000-000000000000';

-- Update profile
update app_users set full_name = 'Asha Rao', email = 'asha@example.com', dietary_preference = 'veg',
       allergens = array['peanuts'], marketing_opt_in = true
where id = '00000000-0000-0000-0000-000000000000';

-- Add an address and make it the default (single transaction keeps the unique-default index happy)
begin;
  update user_addresses set is_default = false
   where user_id = '00000000-0000-0000-0000-000000000000' and is_default;
  insert into user_addresses (user_id, label, line1, city, state, pincode, latitude, longitude, is_default)
  values ('00000000-0000-0000-0000-000000000000', 'home', '12 MG Road', 'Patna', 'Bihar', '800001', 25.5941, 85.1376, true);
commit;

-- Soft-delete an address
update user_addresses set deleted_at = now(), is_default = false where id = '00000000-0000-0000-0000-000000000000';

-- Save / refresh a push token
insert into user_devices (user_id, device_id, platform, fcm_token)
values ('00000000-0000-0000-0000-000000000000', 'device-1', 'android', 'fcm-token')
on conflict (user_id, device_id) do update set fcm_token = excluded.fcm_token, last_seen_at = now();

-- Preferences
update user_preferences set notify_offers = false, default_payment_method = 'upi', default_spice_level = 2
where user_id = '00000000-0000-0000-0000-000000000000';

-- Loyalty adjustment (server-side only; never from the client)
update app_users set loyalty_points = loyalty_points + 50 where id = '00000000-0000-0000-0000-000000000000';

-- Block / unblock a customer (blocked users are refused at login)
update app_users set status = 'blocked' where phone_e164 = '+919876543210';
update app_users set status = 'active'  where phone_e164 = '+919876543210';
