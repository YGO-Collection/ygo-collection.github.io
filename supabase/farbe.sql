-- Eigene Farbe pro Deck/Ort (für alle Mitglieder sichtbar)
alter table public.locs add column if not exists color text;
