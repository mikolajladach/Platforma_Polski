# Polski z Klasą — Platforma korepetycji z języka polskiego (Szkoła Średnia)

Gotowa do darmowej publikacji online aplikacja webowa dla korepetycji z języka polskiego dla **szkoły średniej (Liceum i Technikum — matura podstawowa i rozszerzona)**.

> **Uwaga:** Projekt działa domyślnie w trybie poglądowym (`VITE_DATA_MODE=demo`) na danych testowych w `localStorage` (klucz `platforma_polski_demo_v2`).

---

## Zespół i role demo

- **Gość** — widzi stronę wejściową i kontakt; **nie ma dostępu** do katalogu, materiałów ani fiszek (wymagane logowanie).
- **Korepetytorzy:** **Oliwia**, **Martyna**, **Monika** — każda widzi przypisanych swoich uczniów (`Moi uczniowie`) oraz opcjonalnie wszystkich, może dodawać nowych uczniów, wybierać aktualnego ucznia i nadawać/odbierać mu dostęp zarówno do **materiałów (plików)**, jak i do **fiszek / powtórek (styl Duolingo)**. Korepetytor nie ma panelu administratora.
- **Administrator:** **Mikołaj** — ukryta sekcja techniczna (`#/admin`): lista użytkowników z przypisanymi korepetytorami, zmiana ról, logi zdarzeń demo oraz status integracji Supabase.
- **Uczniowie LO:** m.in. `Zuzanna Kowalska (Uczeń A)` (Oliwia), `Kacper Zieliński` (Oliwia), `Maja Wiśniewska` (Oliwia), `Jakub Nowak (Uczeń B)` (Martyna), `Amelia Kaczmarek` (Martyna), `Filip Mazur` (Monika), `Wiktoria Szymańska` (Monika).

---

## Uruchomienie lokalne

W Windows PowerShell używaj `npm.cmd` oraz `npx.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

Build produkcyjny do folderu `dist/`:

```powershell
npx.cmd tsc --noEmit
npm.cmd run build
```

---

## Struktura danych i backend (Supabase)

- `src/data/` — 11 epok literackich LO, lektury podstawowe i rozszerzone, 4 działy gramatyki i kultury języka, bank fiszek/quizów (wybór, luki, poprawa błędu) oraz seed zespołu Oliwia/Martyna/Monika/Mikołaj.
- `src/services/` — warstwa repozytorium oddzielona od UI (`contracts.ts`, `demoRepository.ts`, `supabaseClient.ts`, `supabaseRepository.ts`).
- `supabase/schema.sql` — schemat PostgreSQL z RLS obejmującym tabele `profiles` (z `assigned_tutor_id`), `materials`, `material_access`, **`quiz_access`** (blokada fiszek po stronie serwera), `access_requests`, `quiz_progress` i `audit_logs`.

---

## Publikacja online (GitHub Pages)

Projekt działa pod adresem: **https://mikolajladach.github.io/Platforma_Polski/**
(gałąź `main` — kod źródłowy, gałąź `gh-pages` — gotowy build `dist/` + `.nojekyll`).
