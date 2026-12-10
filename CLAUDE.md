# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Przegląd

Kalendarz frekwencji na zajęciach dla studentów („Frekwencja na zajęciach”). Zwykła strona statyczna: `index.html` + moduły ES w czystym JS w `js/` + `css/styles.css`, z backendem w Supabase (logowanie + Postgres). Projekt prowadzony jest **po polsku**: teksty w interfejsie, komentarze w kodzie, commity i rozmowa z użytkownikiem — wszystko po polsku.

## Uruchamianie

Brak kroku budowania, brak `package.json`, brak testów i lintera. Klient Supabase jest importowany bezpośrednio z jsDelivr w `js/api.js`.

Moduły ES nie ładują się z `file://`, więc folder trzeba serwować przez HTTP, np.:

```
python -m http.server 8000
```

i otworzyć http://localhost:8000. `js/config.js` zawiera URL Supabase i klucz publiczny (anon) — tylko ten klucz może trafić do przeglądarki, nigdy `service_role`.

## Architektura

Przepływ jednokierunkowy: **zdarzenie w UI → zmiana w `store` → wywołanie `api` → `notify()` → `main.render()` odświeża całość.**

- `js/api.js` — jedyny moduł, który rozmawia z Supabase. Obsługuje tabele `subjects`, `classes`, `profiles` oraz logowanie. `normalizeClass` przycina czas z Postgresa (`"10:30:00"` → `"10:30"`); reszta aplikacji zakłada format `HH:MM`.
- `js/store.js` — jeden mutowalny obiekt `state` (`subjects`, `classes`, `month`, `visibleDays`, `monthOverrides`) z `subscribe`/`notify`. Wszystkie zmiany idą przez eksportowane funkcje; najpierw czekają na API, potem wołają `notify()` (wyjątek: `setVisibleDays` najpierw odświeża widok, a dopiero potem zapisuje). Tu liczone są też `attendanceStats` i `visibleDaysOf`.
- `js/main.js` — punkt składania aplikacji: podpina przyciski, logowanie, okno ustawień i przekazuje callbacki do rendererów. Błędy z asynchronicznych wywołań store'a pokazuje `safely()` (przez `alert`).
- `js/ui/*` — renderery bez własnego stanu (`calendar.js`, `subjects.js`), które przy każdym renderze budują DOM od nowa, oraz `dialogs.js` (jedno wspólne `#modal` w `#overlay`; okno ustawień `#settings-modal` jest w tym samym overlayu, a oba przełączają `hidden`). `refreshOpenDialog()` odświeża otwarty panel dnia po zmianie stanu. `swipe.js` obsługuje przesuwanie miesięcy palcem na telefonie.
- `js/constants.js` — statusy, kolory, szybkie godziny startu, progi frekwencji, limity długości, próg widoku mobilnego.
- `js/utils.js` — selektor `$`, klucze dat (`YYYY-MM-DD` / `YYYY-MM`), funkcje do godzin, `escapeHtml`, `mobileQuery`.

### Zasady domenowe

- `status` zajęć ∈ `planned | present | absent | cancelled | no_check`. Procent frekwencji = `present / (present + absent)`; pozostałe statusy nie wpływają na wynik.
- Numery dni tygodnia jak w JS (`0` = niedziela). Siatka kalendarza zaczyna się od poniedziałku (mapowanie trzymają `WEEKDAYS` / `WEEKDAY_JS_INDEXES`).
- Widoczne dni tygodnia: ogólne w `profiles.visible_days`, nadpisywane dla pojedynczych miesięcy przez `profiles.month_overrides` (`{"2026-10": [1,2,3]}`). Zapis „we wszystkich miesiącach” kasuje wszystkie wyjątki.
- Zajęcia cykliczne (jednorazowo / co tydzień / co miesiąc / co 2 miesiące — `REPEAT` w `constants.js`) zapisywane są jako osobne wiersze (`addClassSeries` wstawia `repeatCount + 1` wierszy), a nie jako reguła powtarzania. Daty miesięczne liczone są zawsze od pierwszej daty, a 31. dzień w krótszym miesiącu przechodzi na jego ostatni dzień (`addMonths`).
- Zajęcia nie mają godzin — tylko datę (kolumny `start_time`/`end_time` usunięte z bazy).
- Nazwy wpisane przez użytkownika wstawiamy przez `textContent` albo `escapeHtml` — trzymaj się tego przy nowym UI.
- Limit nazwy przedmiotu (150 znaków) jest pilnowany w UI (`MAX_SUBJECT_NAME_LENGTH`) i przez constraint w bazie; zmieniaj oba naraz.

## Baza danych (Supabase)

- `supabase/schema.sql` — pełna struktura dla nowego projektu, razem z politykami RLS (każdy użytkownik widzi tylko swoje wiersze; `user_id` ma domyślnie `auth.uid()`, więc przy insertach się go nie wysyła).
- `supabase/migration-*.sql` — zmiany przyrostowe dla działającej bazy, uruchamiane ręcznie w SQL Editorze Supabase **przed** wdrożeniem kodu strony, który ich wymaga.

Przy zmianie struktury bazy zaktualizuj `schema.sql` **i** dodaj nowy plik `migration-*.sql`.
