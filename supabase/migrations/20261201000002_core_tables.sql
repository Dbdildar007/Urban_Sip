-- 0002: customer tables for a food-ordering app (Firebase = identity provider)

-- Short, unambiguous referral codes (no 0/O/1/I)
create or replace function public.generate_referral_code()
returns text language plpgsql volatile as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..8 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.app_users where referral_code = code);
  end loop;
  return code;
end $$;

create table if not exists public.app_users (
  id                  uuid primary key default gen_random_uuid(),
  firebase_uid        text not null unique,
  phone_e164          text not null unique check (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  phone_country_code  text not null default '+91',
  phone_verified_at   timestamptz,

  full_name           text check (char_length(full_name) between 1 and 120),
  email               text check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  avatar_url          text,
  date_of_birth       date check (date_of_birth <= current_date),
  gender              text check (gender in ('female', 'male', 'non_binary', 'prefer_not_to_say')),

  dietary_preference  public.dietary_preference,
  allergens           text[] not null default '{}',
  preferred_language  text not null default 'en',
  marketing_opt_in    boolean not null default false,

  referral_code       text not null unique default public.generate_referral_code(),
  referred_by         uuid references public.app_users(id) on delete set null,
  loyalty_points      integer not null default 0 check (loyalty_points >= 0),
  loyalty_tier        public.loyalty_tier not null default 'bronze',
  is_vip              boolean not null default false,

  status              public.user_status not null default 'active',
  first_login_at      timestamptz not null default now(),
  last_login_at       timestamptz not null default now(),
  login_count         integer not null default 1,

  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  deleted_at          timestamptz
);
create index if not exists idx_app_users_status on public.app_users (status) where status <> 'active';
create index if not exists idx_app_users_last_login on public.app_users (last_login_at desc);
create index if not exists idx_app_users_referred_by on public.app_users (referred_by) where referred_by is not null;
create trigger trg_app_users_updated before update on public.app_users
  for each row execute function public.set_updated_at();

create table if not exists public.user_preferences (
  user_id                 uuid primary key references public.app_users(id) on delete cascade,
  notify_order_updates    boolean not null default true,
  notify_offers           boolean not null default true,
  notify_reservations     boolean not null default true,
  whatsapp_opt_in         boolean not null default false,
  default_payment_method  text check (default_payment_method in ('upi', 'card', 'cod', 'wallet')),
  cutlery_opt_out         boolean not null default false,
  default_spice_level     smallint check (default_spice_level between 0 and 4),
  favourite_cuisines      text[] not null default '{}',
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);
create trigger trg_user_preferences_updated before update on public.user_preferences
  for each row execute function public.set_updated_at();

create table if not exists public.user_addresses (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references public.app_users(id) on delete cascade,
  label                 public.address_label not null default 'home',
  recipient_name        text,
  contact_phone         text check (contact_phone ~ '^\+[1-9][0-9]{7,14}$'),
  line1                 text not null check (char_length(line1) between 3 and 200),
  line2                 text,
  landmark              text,
  city                  text not null,
  state                 text not null,
  pincode               text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  latitude              numeric(9, 6) check (latitude between -90 and 90),
  longitude             numeric(9, 6) check (longitude between -180 and 180),
  delivery_instructions text check (char_length(delivery_instructions) <= 300),
  is_default            boolean not null default false,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  deleted_at            timestamptz
);
create index if not exists idx_user_addresses_user on public.user_addresses (user_id) where deleted_at is null;
-- at most ONE default address per user
create unique index if not exists uq_user_default_address
  on public.user_addresses (user_id) where is_default and deleted_at is null;
create trigger trg_user_addresses_updated before update on public.user_addresses
  for each row execute function public.set_updated_at();

create table if not exists public.user_devices (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references public.app_users(id) on delete cascade,
  device_id              text not null,
  platform               public.device_platform not null,
  os_version             text,
  app_version            text,
  fcm_token              text,
  notifications_enabled  boolean not null default true,
  last_seen_at           timestamptz not null default now(),
  created_at             timestamptz not null default now(),
  unique (user_id, device_id)
);
create index if not exists idx_user_devices_fcm on public.user_devices (fcm_token) where fcm_token is not null;

-- append-only audit trail
create table if not exists public.auth_events (
  id          bigint generated always as identity primary key,
  user_id     uuid references public.app_users(id) on delete set null,
  event_type  public.auth_event_type not null,
  success     boolean not null default true,
  error_code  text,
  platform    public.device_platform,
  app_version text,
  ip          inet,
  user_agent  text,
  metadata    jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists idx_auth_events_user_time on public.auth_events (user_id, created_at desc);
create index if not exists idx_auth_events_created on public.auth_events (created_at desc);

-- OTP quota ledger (phone stored only as a salted hash)
create table if not exists public.otp_send_log (
  id            bigint generated always as identity primary key,
  phone_hash    text not null,
  ip            inet,
  requested_at  timestamptz not null default now()
);
create index if not exists idx_otp_send_phone_time on public.otp_send_log (phone_hash, requested_at desc);
create index if not exists idx_otp_send_ip_time on public.otp_send_log (ip, requested_at desc) where ip is not null;
