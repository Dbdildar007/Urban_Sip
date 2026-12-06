-- 0001: extensions + enum types
create extension if not exists pgcrypto with schema extensions;

do $$ begin
  create type public.user_status as enum ('active', 'blocked', 'deleted');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.dietary_preference as enum ('veg', 'non_veg', 'vegan', 'eggetarian', 'jain');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.address_label as enum ('home', 'work', 'other');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.device_platform as enum ('ios', 'android');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.loyalty_tier as enum ('bronze', 'silver', 'gold', 'platinum');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.auth_event_type as enum
    ('otp_requested', 'otp_rate_limited', 'login_success', 'login_blocked', 'profile_sync', 'logout');
exception when duplicate_object then null; end $$;

-- shared trigger function
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;
