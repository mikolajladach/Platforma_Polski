# Polski z Klasą — Platforma korepetycji z języka polskiego (Demo)

Gotowa do darmowej publikacji online aplikacja webowa dla korepetycji z języka polskiego (szkoła średnia — zakres podstawowy i rozszerzony, oraz szkoła podstawowa / E8).

> **Uwaga:** Projekt działa domyślnie w trybie poglądowym (`VITE_DATA_MODE=demo`) na danych testowych w `localStorage`. Nie zawiera płatnych usług ani nie wymaga uruchomionego backendu na start.

---

## 1. Uruchomienie lokalne

W systemie Windows PowerShell (gdy zablokowane są skrypty `.ps1`) używaj `npm.cmd` oraz `npx.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Zbudowanie gotowej wersji statycznej do folderu `dist/`:

```powershell
npx.cmd tsc --noEmit
npm.cmd run build
```

---

## 2. Jak opublikować aplikację ONLINE za darmo (krok po kroku)

Projekt używa `HashRouter` oraz ścieżek względnych (`base: './'` w `vite.config.ts`), dlatego działa bez błędów 404 na każdym darmowym hostingu statycznym.

### Opcja A — Najszybsza: Netlify Drop (bez GitHuba, ~2 minuty)
1. Uruchom `npm.cmd run build` — pojawi się folder `dist/`.
2. Wejdź na [https://app.netlify.com/drop](https://app.netlify.com/drop) i zaloguj się darmowym kontem.
3. Przeciągnij cały folder `dist/` w pole przeglądarki.
4. Po kilku sekundach otrzymasz gotowy publiczny link `https://...netlify.app`, który możesz wysłać do przetestowania.

### Opcja B — Vercel (automatyczne aktualizacje po `git push`)
1. Wrzuć folder `Platforma_Polski` do repozytorium na GitHubie.
2. Wejdź na [https://vercel.com](https://vercel.com) → **Add New Project** → wybierz repozytorium.
3. Vercel automatycznie wykryje Vite (`Build Command: npm run build`, `Output Directory: dist`). Plik `vercel.json` jest już gotowy.
4. Kliknij **Deploy**.

### Opcja C — GitHub Pages (całkowicie za darmo w ramach repozytorium)
1. Wrzuć projekt na GitHuba.
2. W Ustawieniach repozytorium → **Pages** wybierz źródło **GitHub Actions** (workflow budujący `npm run build` i publikujący folder `dist/`).
3. Dzięki `base: './'` i `HashRouter` aplikacja zadziała poprawnie nawet pod podścieżką `https://twoj-nick.github.io/Platforma_Polski/`.

---

## 3. Jak przetestować wszystkie role w wersji poglądowej

Na samej górze aplikacji znajduje się bursztynowy pasek: **„Wersja poglądowa — dane testowe, brak pełnego bezpieczeństwa produkcyjnego”** z przyciskami szybkiego przełączania kont oraz przyciskiem **Resetuj demo**:

1. **Gość** — zobaczysz landing page z opisem platformy, zakresem SP / LO oraz formularzem kontaktowym. W katalogu pliki mają status *Wymagane logowanie*.
2. **Uczeń A (LO)** — przejdź do `Katalog materiałów` → wybierz `Szkoła średnia` → przełączaj filtr `Podstawowy` / `Rozszerzony` oraz `Epoki literackie` / `Gramatyka i kultura języka`.
   - Rozwiń krótkie streszczenie (`<details>`) przy wybranej lekturze, następnie kliknij **Otwórz podstronę lektury**.
   - Część plików (np. przy *Antygonie*) jest odblokowana — możesz otworzyć podgląd notatki i pobrać plik.
   - Pozostałe pliki (np. przy *Lalce*) są zablokowane — kliknij **Poproś o dostęp** i wyślij wiadomość do korepetytora.
   - Uruchom **Moduł powtórek (styl Duolingo)** na dole strony: celowo zaznacz jedną błędną odpowiedź i sprawdź natychmiastowe wyjaśnienie oraz rundę powtórki błędów na końcu sesji.
3. **Uczeń B (SP)** — sprawdź inne uprawnienia niż Uczeń A (odblokowana karta ortografii E8, zablokowane materiały z innych działów).
4. **Korepetytor** — w menu pojawi się **Panel Korepetytora** (link **Panel Admina** jest całkowicie ukryty!):
   - Zaakceptuj lub odrzuć oczekującą prośbę Ucznia A.
   - W tabeli materiałów klikaj przełączniki dostępu przy uczniach (`Ma dostęp` / `Przyznaj`).
   - Kliknij **Dodaj nowy materiał**, edytuj istniejący lub przetestuj usuwanie z oknem potwierdzenia.
   - Spróbuj ręcznie przejść pod adres `#/admin` — system zablokuje dostęp.
5. **Admin** — w menu pojawi się **Panel Admina** (sekcja techniczna):
   - W zakładce **Użytkownicy i role** zmień rolę wybranego konta.
   - W zakładce **Logi demo** zobaczysz historię wszystkich wykonanych akcji (logowania, prośby, nadania dostępów, dodane pliki, ukończone quizy).
   - W zakładce **Integracja Supabase** podejrzysz zmienne wymagane do przełączenia na produkcję.

---

## 4. Lista miejsc do podmiany na prawdziwy backend (Supabase)

Architektura oddziela UI od danych przez interfejs `PlatformRepository` (`src/services/contracts.ts`). Aby przejść z wersji demo na bezpieczną wersję produkcyjną:

1. **Utwórz darmowy projekt Supabase** na [https://supabase.com](https://supabase.com).
2. **Uruchom schemat bazy i RLS:** wklej zawartość pliku [`supabase/schema.sql`](supabase/schema.sql) w Supabase SQL Editor. Tworzy on tabele (`profiles`, `materials`, `material_access`, `access_requests`, `quiz_progress`, `audit_logs`), włącza Row Level Security (RLS) oraz chroni role przed samodzielną eskalacją.
3. **Utwórz prywatny Storage bucket:** w Supabase → **Storage** utwórz bucket `tutoring-materials` (ustaw jako **PRIVATE**, nigdy publiczny!) i odkomentuj polityki `storage.objects` na końcu `supabase/schema.sql`.
4. **Włącz logowanie Google:** w Supabase → **Authentication → Sign In / Providers → Google** podaj dane klienta OAuth z Google Cloud Console (ta sama tożsamość co profil ucznia).
5. **Ustaw zmienne środowiskowe (`.env` lub w panelu Vercel/Netlify):** skopiuj `.env.example` jako `.env` i uzupełnij:
   ```env
   VITE_DATA_MODE=supabase
   VITE_SUPABASE_URL=https://TWOJ-PROJEKT.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_TWOJ_KLUCZ
   ```
   *(Nigdy nie umieszczaj klucza `service_role` w kodzie frontendowym!)*
6. **Dokończ metody w `src/services/supabaseRepository.ts`:** miejsca oznaczone komentarzem `// [SUPABASE HOOKUP]` wskazują dokładne zapytania do tabel, upload do Storage oraz pobieranie przez `createSignedUrl`. Zmianę ról administratora przenieś do bezpiecznej Supabase Edge Function.
7. **Usuń lub ukryj `DemoBanner`** (`src/components/DemoBanner.tsx`) — baner i tak automatycznie znika po ustawieniu `mode === 'supabase'`, ale przed publicznym startem warto dodatkowo usunąć ścieżkę szybkiego przełączania kont testowych z `LoginDialog.tsx`.

---

## 5. Struktura kluczowych folderów

- `src/types/domain.ts` — typy domenowe (role, epoki, lektury, gramatyka, materiały, quizy, logi)
- `src/data/` — seed: 11 epok LO, 5 działów SP, pełny zestaw lektur, 8 działów gramatyki, bank pytań quizowych (3 typy pytań dla każdego tematu), konta i materiały demo
- `src/services/` — oddzielona warstwa repozytorium (`contracts.ts`, `demoRepository.ts`, `supabaseClient.ts`, `supabaseRepository.ts`, `index.ts`)
- `src/context/PlatformContext.tsx` — stan aplikacji i uprawnienia UI
- `src/components/` — `DemoBanner`, `Navbar`, `ModalDialog` (natywny `<dialog>`), `LoginDialog`, `MaterialCard`, `QuizModule` (styl Duolingo), `Footer`, `ToastAnnouncer`
- `src/pages/` — `LandingPage`, `CatalogPage`, `ReadingDetailPage`, `GrammarDetailPage`, `TutorPanelPage`, `AdminPanelPage`
- `supabase/schema.sql` — gotowy schemat PostgreSQL z RLS i politykami Storage
