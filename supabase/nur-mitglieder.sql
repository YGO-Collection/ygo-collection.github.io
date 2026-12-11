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
