-- E-ticket storage. Run once in Supabase: SQL Editor > New query > paste > Run.
-- Run supabase-setup.sql first; this uses the same group passcode. Nothing to edit here.
create table if not exists public.ticket (
  id bigint generated always as identity primary key,
  name text not null,
  mime text not null,
  data text not null   -- file contents, base64
);
alter table public.ticket enable row level security;   -- no policies: only the functions below can touch it
revoke all on public.ticket from anon, authenticated;

create or replace function public.check_code(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.trip t
                 where t.id = 1 and extensions.crypt(coalesce(p_code, ''), t.code_hash) = t.code_hash) then
    perform pg_sleep(1);
    raise exception 'bad passcode';
  end if;
end $$;

create or replace function public.list_tickets(p_code text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_code(p_code);
  return (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name, 'mime', mime) order by id), '[]')
          from public.ticket);
end $$;

create or replace function public.get_ticket(p_code text, p_id bigint)
returns text language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_code(p_code);
  return (select data from public.ticket where id = p_id);
end $$;

create or replace function public.add_ticket(p_code text, p_name text, p_mime text, p_data text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare new_id bigint;
begin
  perform public.check_code(p_code);
  if p_mime <> 'application/pdf' and p_mime not like 'image/%' then
    raise exception 'bad type';
  end if;
  if octet_length(p_data) > 4200000 or length(p_name) > 200 then
    raise exception 'too large';
  end if;
  if (select count(*) from public.ticket) >= 60 then
    raise exception 'too many';
  end if;
  insert into public.ticket (name, mime, data) values (p_name, p_mime, p_data) returning id into new_id;
  return new_id;
end $$;

create or replace function public.delete_ticket(p_code text, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_code(p_code);
  delete from public.ticket where id = p_id;
end $$;

revoke all on function public.check_code(text), public.list_tickets(text), public.get_ticket(text, bigint),
  public.add_ticket(text, text, text, text), public.delete_ticket(text, bigint) from public, anon, authenticated;
grant execute on function public.list_tickets(text), public.get_ticket(text, bigint),
  public.add_ticket(text, text, text, text), public.delete_ticket(text, bigint) to anon;
