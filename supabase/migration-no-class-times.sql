-- Dla już działającej bazy: usuwa godziny zajęć (kolumny start_time i end_time) razem z ich danymi.
-- Uruchom w SQL Editor PO wgraniu nowej wersji strony (stara wersja sortuje po start_time).
alter table public.classes
  drop column if exists start_time,
  drop column if exists end_time;
