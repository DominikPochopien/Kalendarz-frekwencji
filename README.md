# 📅 Frekwencja na zajęciach — kalendarz obecności na studiach

Prosta aplikacja webowa dla studentów do śledzenia obecności na zajęciach. Dodajesz przedmioty, planujesz zajęcia w kalendarzu (także cyklicznie), a po każdych zajęciach jednym kliknięciem zaznaczasz, czy na nich byłeś. Aplikacja sama liczy procent frekwencji dla każdego przedmiotu i ostrzega kolorem, gdy zbliżasz się do limitu nieobecności.

🔗 **Wersja online:** <https://dominikpochopien.github.io/program/>

![Widok kalendarza z listą przedmiotów](docs/screenshots/kalendarz.png)

## ✨ Funkcje

- **Konta użytkowników** — rejestracja i logowanie e-mailem (Supabase Auth), z podpowiedziami wymagań hasła na żywo.
- **Przedmioty z kolorami** — każdy przedmiot ma swój kolor widoczny w kalendarzu; przycisk „Dodaj kolejny” pozwala szybko dodać cały plan.
- **Kalendarz miesięczny** — przełączanie miesięcy strzałkami, przycisk „Dziś”, a na telefonie przesuwanie palcem w lewo/prawo.
- **Zajęcia cykliczne** — jednorazowo, co tydzień, co miesiąc albo co 2 miesiące (do 52 powtórzeń).
- **Panel dnia** — kliknięcie w dzień pokazuje wszystkie zajęcia i pozwala ustawić status:
  - ✓ byłam/byłem, ✗ nieobecność, ⊘ zajęcia odwołane, ○ brak sprawdzania obecności.
- **Statystyki frekwencji** — procent liczony jako `obecności / (obecności + nieobecności)`; odwołane, zaplanowane i niesprawdzane zajęcia nie wpływają na wynik. Kolor paska: zielony ≥ 80%, żółty ≥ 50%, czerwony poniżej.
- **Ustawienia widoku** — wybór widocznych dni tygodnia (np. tylko Pn–Pt albo zjazdy weekendowe), osobno dla bieżącego miesiąca lub dla wszystkich; skrócone lub pełne nazwy przedmiotów.
- **Widok mobilny** — układ dopasowany do telefonu.
- **Bezpieczeństwo danych** — Row Level Security w Postgresie: każdy użytkownik widzi tylko swoje przedmioty i zajęcia.

## 📸 Zrzuty ekranu

| Panel dnia — zaznaczanie obecności | Ustawienia widoku |
|---|---|
| ![Panel dnia](docs/screenshots/panel-dnia.png) | ![Ustawienia](docs/screenshots/ustawienia.png) |

| Rejestracja / logowanie | Telefon |
|---|---|
| ![Logowanie](docs/screenshots/logowanie.png) | <img src="docs/screenshots/telefon.png" alt="Widok na telefonie" width="300"> |

> Zrzuty wykonano na przykładowych danych demonstracyjnych.

## 🛠️ Technologie

- **HTML + CSS + czysty JavaScript** (moduły ES) — bez frameworków, bez kroku budowania.
- **[Supabase](https://supabase.com)** — logowanie użytkowników i baza danych PostgreSQL z RLS.
- Klient `@supabase/supabase-js` ładowany bezpośrednio z CDN jsDelivr.

## 🚀 Uruchomienie lokalne

Moduły ES nie działają z `file://`, więc folder trzeba serwować przez HTTP:

```bash
git clone https://github.com/DominikPochopien/program.git
cd program
python -m http.server 8000
```

Następnie otwórz <http://localhost:8000>.

### Własny projekt Supabase

1. Załóż projekt na [supabase.com](https://supabase.com).
2. W **SQL Editor** uruchom zawartość pliku [`supabase/schema.sql`](supabase/schema.sql) — utworzy tabele `subjects`, `classes`, `profiles` oraz polityki RLS.
3. W `js/config.js` wpisz URL projektu i klucz **anon / publishable** (Project Settings → API).
   > ⚠️ Nigdy nie umieszczaj w kodzie strony klucza `service_role`.

Dla już działającej bazy zmiany struktury są w plikach `supabase/migration-*.sql` — uruchom je przed wdrożeniem nowszej wersji strony.

## 📁 Struktura projektu

```
├── index.html            # ekran logowania, aplikacja i okna dialogowe
├── css/styles.css        # wygląd (desktop + mobile)
├── js/
│   ├── main.js           # składanie aplikacji, podpinanie przycisków
│   ├── api.js            # jedyny moduł komunikujący się z Supabase
│   ├── store.js          # stan aplikacji, logika zajęć i statystyk
│   ├── constants.js      # statusy, kolory, progi frekwencji, limity
│   ├── config.js         # adres i publiczny klucz Supabase
│   ├── utils.js          # daty, tekst, pomocnicze funkcje DOM
│   └── ui/
│       ├── auth.js       # formularz logowania i rejestracji
│       ├── calendar.js   # siatka kalendarza
│       ├── subjects.js   # panel przedmiotów ze statystykami
│       ├── dialogs.js    # panel dnia, dodawanie zajęć i przedmiotów
│       └── swipe.js      # przesuwanie miesięcy palcem
└── supabase/
    ├── schema.sql        # pełna struktura bazy dla nowego projektu
    └── migration-*.sql   # migracje dla istniejącej bazy
```

## 🧭 Architektura

Przepływ danych jest jednokierunkowy:

```
zdarzenie w UI → funkcja w store → wywołanie api (Supabase) → notify() → ponowny render widoku
```

Renderery w `js/ui/` nie mają własnego stanu — przy każdej zmianie budują widok od nowa na podstawie `store`.
