-- Run once in Supabase: SQL Editor > New query > paste > set the passcode below > Run.
-- To change the passcode later, edit it and run the whole script again.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.trip (
  id int primary key check (id = 1),
  data jsonb not null default '{}',
  version int not null default 0,
  code_hash text not null
);
alter table public.trip enable row level security;   -- no policies: only the functions below can touch it
revoke all on public.trip from anon, authenticated;

do $$
declare
  passcode text := 'CHANGE-ME';   -- <<< your group passcode, at least 8 characters
begin
  if passcode = 'CHANGE-ME' or length(passcode) < 8 then
    raise exception 'Set a passcode of at least 8 characters first';
  end if;
  insert into public.trip (id, code_hash)
  values (1, extensions.crypt(passcode, extensions.gen_salt('bf')))
  on conflict (id) do update set code_hash = excluded.code_hash;
end $$;

-- Without the passcode, the transport section (driver, hotels, flight) is left out.
create or replace function public.get_trip(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r public.trip;
begin
  select * into r from public.trip where id = 1;
  if coalesce(p_code, '') = '' then
    return jsonb_build_object('version', r.version, 'data', r.data - 'transport');
  end if;
  if extensions.crypt(p_code, r.code_hash) <> r.code_hash then
    perform pg_sleep(1);
    raise exception 'bad passcode';
  end if;
  return jsonb_build_object('version', r.version, 'data', r.data);
end $$;

create or replace function public.save_trip(p_code text, p_data jsonb, p_version int)
returns int language plpgsql security definer set search_path = '' as $$
declare r public.trip;
begin
  select * into r from public.trip where id = 1 for update;
  if extensions.crypt(coalesce(p_code, ''), r.code_hash) <> r.code_hash then
    perform pg_sleep(1);
    raise exception 'bad passcode';
  end if;
  if r.version <> p_version then
    raise exception 'version conflict';
  end if;
  if octet_length(p_data::text) > 200000 then
    raise exception 'too large';
  end if;
  update public.trip set data = p_data, version = version + 1 where id = 1;
  return r.version + 1;
end $$;

revoke all on function public.get_trip(text), public.save_trip(text, jsonb, int) from public;
grant execute on function public.get_trip(text), public.save_trip(text, jsonb, int) to anon;
