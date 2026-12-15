-- A-PRO Web Push subscriptions. Does not alter booking/order tables.
create table if not exists public.apro_web_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth_key text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

alter table public.apro_web_push_subscriptions enable row level security;
revoke all on table public.apro_web_push_subscriptions from anon, authenticated;

create or replace function public.apro_save_web_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth_key text
) returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://' then
    raise exception 'Endpoint push tidak valid';
  end if;
  if coalesce(length(p_p256dh), 0) < 20 or coalesce(length(p_auth_key), 0) < 8 then
    raise exception 'Kunci langganan push tidak valid';
  end if;

  insert into public.apro_web_push_subscriptions(endpoint, p256dh, auth_key, enabled, updated_at, last_seen_at)
  values (p_endpoint, p_p256dh, p_auth_key, true, now(), now())
  on conflict (endpoint) do update set
    p256dh = excluded.p256dh,
    auth_key = excluded.auth_key,
    enabled = true,
    updated_at = now(),
    last_seen_at = now();
end;
$$;

create or replace function public.apro_delete_web_push_subscription(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.apro_web_push_subscriptions where endpoint = p_endpoint;
$$;

revoke all on function public.apro_save_web_push_subscription(text, text, text) from public;
revoke all on function public.apro_delete_web_push_subscription(text) from public;
grant execute on function public.apro_save_web_push_subscription(text, text, text) to anon, authenticated;
grant execute on function public.apro_delete_web_push_subscription(text) to anon, authenticated;
