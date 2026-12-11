-- Erweiterung (einmal im Supabase SQL-Editor ausführen): eigene Farben pro Deck/Ort und eigene Typen
alter table public.locs add column if not exists color text;
alter table public.locs drop constraint if exists locs_kind_check;

create table if not exists public.settings(key text primary key, value jsonb, upd bigint);
alter table public.settings enable row level security;
drop policy if exists settings_read on public.settings;
drop policy if exists settings_write on public.settings;
create policy settings_read on public.settings for select to authenticated using (public.my_role() is not null);
create policy settings_write on public.settings for all to authenticated
  using (public.my_role() in ('owner','editor')) with check (public.my_role() in ('owner','editor'));

do $$ begin
  alter publication supabase_realtime add table public.settings;
exception when duplicate_object then null; end $$;
