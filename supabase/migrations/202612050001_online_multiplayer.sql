create extension if not exists pgcrypto;

create table if not exists public.multiplayer_rooms (
  id uuid primary key default gen_random_uuid(),
  room_code text not null unique check (room_code ~ '^[A-HJ-NP-Z2-9]{8}$'),
  host_name text not null check (char_length(host_name) between 1 and 24),
  guest_name text check (guest_name is null or char_length(guest_name) between 1 and 24),
  host_token_hash text not null,
  guest_token_hash text,
  game_state jsonb not null,
  version integer not null default 0 check (version >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

create index if not exists multiplayer_rooms_expires_at_idx
  on public.multiplayer_rooms (expires_at);

alter table public.multiplayer_rooms enable row level security;

-- No client-facing table policies are intentionally created. Only the Edge
-- Function service-role client may read or mutate room rows.
revoke all on public.multiplayer_rooms from anon, authenticated;
grant all on public.multiplayer_rooms to service_role;

create or replace function public.cleanup_expired_multiplayer_rooms()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  removed integer;
begin
  delete from public.multiplayer_rooms where expires_at < now();
  get diagnostics removed = row_count;
  return removed;
end;
$$;

revoke all on function public.cleanup_expired_multiplayer_rooms() from public, anon, authenticated;
grant execute on function public.cleanup_expired_multiplayer_rooms() to service_role;
