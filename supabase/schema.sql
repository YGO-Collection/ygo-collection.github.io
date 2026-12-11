-- YGO Sammlung: Datenbank-Schema für Supabase.
-- Im Supabase-Dashboard unter "SQL Editor" einfügen, in der letzten Zeile
-- DEINE-EMAIL@BEISPIEL.DE durch deine eigene Adresse ersetzen und "Run" klicken.

create table if not exists public.members (
  email text primary key check (email = lower(email)),
  role text not null check (role in ('owner','editor','viewer')),
  added_at timestamptz not null default now()
);

create table if not exists public.locs (
  id text primary key,
  name text not null,
  kind text not null default 'deck' check (kind in ('deck','binder','box','other')),
  note text not null default '',
  cards jsonb not null default '[]'::jsonb,
  upd bigint,
  updated_by text
);

create table if not exists public.hist (
  d date primary key,
  total numeric not null,
  n integer not null default 0,
  kinds jsonb,
  locs integer
);

-- Rolle der angemeldeten Person (null = nicht freigeschaltet)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.members where email = lower(auth.jwt() ->> 'email')
$$;
revoke all on function public.my_role() from public;
grant execute on function public.my_role() to authenticated;

alter table public.members enable row level security;
alter table public.locs enable row level security;
alter table public.hist enable row level security;

drop policy if exists members_read on public.members;
drop policy if exists members_owner on public.members;
create policy members_read on public.members for select to authenticated
  using (public.my_role() is not null or email = lower(auth.jwt() ->> 'email'));
create policy members_owner on public.members for all to authenticated
  using (public.my_role() = 'owner') with check (public.my_role() = 'owner');

drop policy if exists locs_read on public.locs;
drop policy if exists locs_write on public.locs;
create policy locs_read on public.locs for select to authenticated
  using (public.my_role() is not null);
create policy locs_write on public.locs for all to authenticated
  using (public.my_role() in ('owner','editor')) with check (public.my_role() in ('owner','editor'));

drop policy if exists hist_read on public.hist;
drop policy if exists hist_write on public.hist;
create policy hist_read on public.hist for select to authenticated
  using (public.my_role() is not null);
create policy hist_write on public.hist for all to authenticated
  using (public.my_role() in ('owner','editor')) with check (public.my_role() in ('owner','editor'));

-- Live-Aktualisierung zwischen Geräten
do $$ begin
  alter publication supabase_realtime add table public.locs, public.hist;
exception when duplicate_object then null; end $$;

-- Dich selbst als Besitzer eintragen:
insert into public.members (email, role) values (lower('DEINE-EMAIL@BEISPIEL.DE'), 'owner')
  on conflict (email) do update set role = 'owner';
-- Erlaubt das Erstellen eines Kontos nur für Adressen, die in "members" freigeschaltet sind.
-- Einmal im Supabase SQL Editor ausführen.
create or replace function public.only_members_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.members where email = lower(new.email)) then
    raise exception 'Diese E-Mail-Adresse ist nicht freigeschaltet.';
  end if;
  return new;
end $$;

drop trigger if exists only_members_signup on auth.users;
create trigger only_members_signup before insert on auth.users
  for each row execute function public.only_members_signup();
