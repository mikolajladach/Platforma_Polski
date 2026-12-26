import type {
  AccessGrant,
  AccessRequest,
  AuditLogEntry,
  Material,
  QuizProgress,
  UserProfile,
} from '../types/domain';

export const GUEST_USER: UserProfile = {
  id: 'guest',
  name: 'Gość',
  email: '',
  role: 'guest',
  authProvider: 'none',
  avatarInitials: 'G',
  createdAt: '2026-09-01T08:00:00Z',
};

export const SEED_USERS: UserProfile[] = [
  GUEST_USER,
  {
    id: 'student-a',
    name: 'Zuzanna Kowalska (Uczeń A)',
    email: 'zuzanna.kowalska@example.com',
    role: 'student',
    authProvider: 'google',
    schoolLevel: 'lo',
    classLabel: '3 LO — klasa humanistyczna',
    avatarInitials: 'ZK',
    createdAt: '2026-09-02T10:15:00Z',
  },
  {
    id: 'student-b',
    name: 'Jakub Nowak (Uczeń B)',
    email: 'jakub.nowak@example.com',
    role: 'student',
    authProvider: 'site',
    schoolLevel: 'sp',
    classLabel: '8 SP — przygotowanie do E8',
    avatarInitials: 'JN',
    createdAt: '2026-09-04T14:20:00Z',
  },
  {
    id: 'tutor-1',
    name: 'mgr Anna Wiśniewska (Korepetytor)',
    email: 'anna.wisniewska@polskizklasa.demo',
    role: 'tutor',
    authProvider: 'google',
    avatarInitials: 'AW',
    createdAt: '2026-08-20T09:00:00Z',
  },
  {
    id: 'admin-1',
    name: 'Mikołaj Admin (Administrator)',
    email: 'admin@polskizklasa.demo',
    role: 'admin',
    authProvider: 'site',
    avatarInitials: 'MA',
    createdAt: '2026-08-15T08:00:00Z',
  },
];

export const SEED_MATERIALS: Material[] = [
  {
    id: 'mat-lalka-arkusz',
    title: 'Lalka — mapa motywów i plan rozprawki maturalnej',
    description: 'Zestaw 5 gotowych tez + konteksty do wypracowania z motywem idealizmu, miasta i miłości.',
    fileName: 'lalka-mapa-motywow.txt',
    fileType: 'PDF',
    fileSizeLabel: '1,4 MB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-lalka',
    sampleContent: `# Lalka — mapa motywów i plan rozprawki maturalnej (Wersja Demo)

## 1. Dwa plany narracji
- Narrator trzecioosobowy (wszechwiedzący, obiektywizujący obraz Warszawy).
- Pamiętnik starego subiekta Ignacego Rzeckiego (subiektywny, liryczny, napoleoński).

## 2. Trzy pokolenia idealistów
1. Ignacy Rzecki — idealista polityczny.
2. Stanisław Wokulski — idealista miłości, nauki i pracy.
3. Julian Ochocki — idealista nauki przyszłości.

## 3. Przykładowe tematy maturalne
- Czy marzenia i ideały pomagają w życiu, czy prowadzą do rozczarowania?
- Miasto jako przestrzeń kontrastów społecznych.
`,
    updatedAt: '2026-12-10T11:30:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-lalka-cytaty',
    title: 'Lalka — bank cytatów do zapamiętania',
    description: 'Krótkie, celne cytaty z podziałem na bohaterów (Wokulski, Rzecki, Łęcka, Szuman).',
    fileName: 'lalka-cytaty.txt',
    fileType: 'NOTATKA',
    fileSizeLabel: '320 KB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-lalka',
    sampleContent: `# Bank cytatów — Lalka (Wersja Demo)

- „Gdyby nie było kobiet, nie byłoby niczego” — refleksje nad miłością Wokulskiego.
- „Ot, głupi, głupi, głupi!” — rozczarowanie ideałami.
- „Non omnis moriar” — otwarty finał w Zasławku.
`,
    updatedAt: '2026-12-12T09:15:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-antygona-notatka',
    title: 'Antygona — konflikt racji i definicje tragizmu',
    description: 'Karta powtórkowa ze schematem konfliktu Antygona vs Kreon oraz pojęciami z poetyki Arystotelesa.',
    fileName: 'antygona-konflikt-racji.txt',
    fileType: 'PDF',
    fileSizeLabel: '980 KB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-antygona',
    sampleContent: `# Antygona — karta powtórkowa (Wersja Demo)

- Prawo boskie (Antygona): obowiązek pochówku brata, wierność bogom i rodzinie.
- Prawo ludzkie (Kreon): racja stanu, ład w mieście, zakaz chowania zdrajcy.
- Definicje: hybris, fatum, katharsis, ironia tragiczna, zasada trzech jedności.
`,
    updatedAt: '2026-11-28T16:00:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-dziady3-karta',
    title: 'Dziady cz. III — Wielka Improwizacja i Salon Warszawski',
    description: 'Porównanie postaw: Konrad vs ksiądz Piotr oraz symbolika metafory lawy.',
    fileName: 'dziady-cz3-analiza.txt',
    fileType: 'PDF',
    fileSizeLabel: '1,8 MB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-dziady-3',
    sampleContent: `# Dziady cz. III — analiza kluczowych scen (Wersja Demo)

## Konrad (Wielka Improwizacja)
- Prometeizm, pycha, żądanie „rządu dusz”.

## Ksiądz Piotr (Widzenie)
- Pokora, mesjanizm („Polska Chrystusem narodów”).

## Salon warszawski
- Podział na „skorupę” (towarzystwo przy stoliku) i „lawę” (młodzież przy drzwiach).
`,
    updatedAt: '2026-12-05T13:45:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-kordian-porownanie',
    title: 'Kordian vs Dziady cz. III — tabela porównawcza',
    description: 'Zestawienie mesjanizmu i winkelriedyzmu na egzamin maturalny.',
    fileName: 'kordian-vs-dziady.txt',
    fileType: 'DOCX',
    fileSizeLabel: '640 KB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-kordian',
    sampleContent: `# Kordian vs Dziady cz. III (Wersja Demo)

- Mesjanizm (Mickiewicz): cierpienie odkupieńcze narodu.
- Winkelriedyzm (Słowacki): aktywna ofiara zbrojna w obronie wolności.
- Wielka Improwizacja (pycha wobec Boga) vs Mont Blanc (gotowość do czynu, późniejsza słabość przed sypialnią cara).
`,
    updatedAt: '2026-12-08T10:00:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-wesele-symbole',
    title: 'Wesele — słownik symboli i zjaw',
    description: 'Kompletne zestawienie: Złoty róg, czapka z pawich piór, złota podkowa, sznur i Chochoł.',
    fileName: 'wesele-symbole-zjaw.txt',
    fileType: 'PDF',
    fileSizeLabel: '1,1 MB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-wesele',
    sampleContent: `# Wesele — słownik symboli (Wersja Demo)

- Złoty róg: hasło do czynu zbrojnego (zgubiony przez Jaśka).
- Czapka z pawich piór: próżność i sprawy błahe.
- Sznur: niewola i zaprzepaszczona szansa.
- Chochoł: marazm i uśpienie, ale także ochrona żywego krzaka róży.
`,
    updatedAt: '2026-12-02T17:10:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-lo-bledy-cwiczenia',
    title: 'Kultura języka — 30 zdań do poprawy (arkusz)',
    description: 'Ćwiczenia maturalne na pleonazmy, kontaminacje frazeologiczne i błędy składniowe z kluczem.',
    fileName: 'kultura-jezyka-cwiczenia.txt',
    fileType: 'DOCX',
    fileSizeLabel: '540 KB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'grammar',
    targetId: 'lo-bledy-jezykowe',
    sampleContent: `# 30 zdań do poprawy — klucz skrócony (Wersja Demo)

1. „Cofnąć się do tyłu” -> „cofnąć się”.
2. „Odgrywać znaczenie” -> „odgrywać rolę” / „mieć znaczenie”.
3. „W dniu dzisiejszym” -> „dziś”.
4. „Dalej kontynuować” -> „kontynuować”.
`,
    updatedAt: '2026-12-14T15:00:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-lo-retoryka-arkusz',
    title: 'Retoryka i erystyka — poziom rozszerzony',
    description: 'Zestaw ćwiczeń z analizy przemówień oraz rozpoznawania chwytów manipulacyjnych.',
    fileName: 'retoryka-rozszerzony.txt',
    fileType: 'PDF',
    fileSizeLabel: '1,3 MB',
    level: 'lo',
    scope: 'rozszerzony',
    targetType: 'grammar',
    targetId: 'lo-retoryka',
    sampleContent: `# Retoryka i erystyka — poziom rozszerzony (Wersja Demo)

- Ethos: wiarygodność i autorytet nadawcy.
- Pathos: oddziaływanie na emocje odbiorców.
- Logos: argumentacja logiczna, statystyki, fakty.
- Chwyty erystyczne: ad personam, atak na chochoła, fałszywa dychotomia.
`,
    updatedAt: '2026-12-16T12:00:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-lo-nieboska',
    title: 'Nie-Boska komedia — konteksty rewolucyjne (rozsz.)',
    description: 'Komentarz do starcia obozu arystokracji z obozem Pankracego.',
    fileName: 'nie-boska-konteksty.txt',
    fileType: 'PDF',
    fileSizeLabel: '890 KB',
    level: 'lo',
    scope: 'rozszerzony',
    targetType: 'reading',
    targetId: 'lo-nie-boska',
    sampleContent: `# Nie-Boska komedia — poziom rozszerzony (Wersja Demo)

- Część I: dramat poety i rodziny (Hrabia Henryk, Maria, Orcio).
- Część II: katastroficzna wizja rewolucji społecznej.
- „Galilaee, vicisti!” jako zwycięstwo opatrzności nad przemocą.
`,
    updatedAt: '2026-12-11T18:20:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-sp-kamienie',
    title: 'Kamienie na szaniec — ściąga na rozprawkę E8',
    description: 'Gotowe argumenty z przyjaźni, odwagi i poświęcenia wraz z przykładami akcji.',
    fileName: 'kamienie-na-szaniec-e8.txt',
    fileType: 'PDF',
    fileSizeLabel: '760 KB',
    level: 'sp',
    scope: 'e8',
    targetType: 'reading',
    targetId: 'sp-kamienie',
    sampleContent: `# Kamienie na szaniec — ściąga E8 (Wersja Demo)

- Bohaterowie: Alek, Rudy, Zośka.
- Przykłady akcji: zdjęcie niemieckiej tablicy z pomnika Kopernika, akcja pod Arsenałem.
- Motywy: przyjaźń, patriotyzm, odwaga, braterstwo.
`,
    updatedAt: '2026-12-09T14:00:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-sp-maly-ksiaze',
    title: 'Mały Książę — cytaty i znaczenia symboliczne',
    description: 'Notatka graficzna o oswajaniu, Róży, Lisie i planetach dorosłych.',
    fileName: 'maly-ksiaze-symbole.txt',
    fileType: 'NOTATKA',
    fileSizeLabel: '410 KB',
    level: 'sp',
    scope: 'e8',
    targetType: 'reading',
    targetId: 'sp-maly-ksiaze',
    sampleContent: `# Mały Książę — notatka E8 (Wersja Demo)

- Róża: symbol miłości wymagającej troski.
- Lis: nauczyciel przyjaźni („oswoić”).
- Planety dorosłych: alegorie próżności, pijaństwa, żądzy władzy i pieniędzy.
`,
    updatedAt: '2026-12-13T16:40:00Z',
    createdBy: 'tutor-1',
  },
  {
    id: 'mat-sp-ortografia',
    title: 'Ortografia i przecinki E8 — karta szybkiej powtórki',
    description: 'Najważniejsze wyjątki pisowni „nie” oraz lista spójników wymagających przecinka.',
    fileName: 'ortografia-przecinki-e8.txt',
    fileType: 'PDF',
    fileSizeLabel: '520 KB',
    level: 'sp',
    scope: 'e8',
    targetType: 'grammar',
    targetId: 'sp-ortografia',
    sampleContent: `# Ortografia i przecinki E8 (Wersja Demo)

- „nie” OSOBNO: z czasownikami (nie wiem), liczebnikami (nie pierwszy).
- „nie” RAZEM: z rzeczownikami (nieprzyjaciel), przymiotnikami w stopniu równym (niemiły).
- Przecinek ZAWSZE przed: że, który, aby, żeby, ponieważ, gdy, ale.
`,
    updatedAt: '2026-12-15T10:10:00Z',
    createdBy: 'tutor-1',
  },
];

export const SEED_ACCESS_GRANTS: AccessGrant[] = [
  {
    id: 'grant-1',
    materialId: 'mat-antygona-notatka',
    studentId: 'student-a',
    grantedBy: 'tutor-1',
    grantedAt: '2026-12-10T12:00:00Z',
  },
  {
    id: 'grant-2',
    materialId: 'mat-lo-bledy-cwiczenia',
    studentId: 'student-a',
    grantedBy: 'tutor-1',
    grantedAt: '2026-12-14T16:00:00Z',
  },
  {
    id: 'grant-3',
    materialId: 'mat-sp-ortografia',
    studentId: 'student-b',
    grantedBy: 'tutor-1',
    grantedAt: '2026-12-15T11:00:00Z',
  },
];

export const SEED_ACCESS_REQUESTS: AccessRequest[] = [
  {
    id: 'req-1',
    materialId: 'mat-dziady3-karta',
    studentId: 'student-a',
    status: 'pending',
    note: 'Potrzebuję tej karty przed sprawdzianem z romantyzmu w środę.',
    createdAt: '2026-12-20T18:20:00Z',
  },
];

export const SEED_QUIZ_PROGRESS: QuizProgress[] = [
  {
    userId: 'student-a',
    topicKey: 'reading:lo-antygona',
    bestAccuracy: 100,
    xpEarned: 60,
    completedSessions: 2,
    lastCompletedAt: '2026-12-19T19:00:00Z',
  },
  {
    userId: 'student-b',
    topicKey: 'grammar:sp-ortografia',
    bestAccuracy: 75,
    xpEarned: 35,
    completedSessions: 1,
    lastCompletedAt: '2026-12-21T16:40:00Z',
  },
];

export const SEED_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-12-15T11:00:00Z',
    actorId: 'tutor-1',
    actorName: 'mgr Anna Wiśniewska (Korepetytor)',
    actorRole: 'tutor',
    action: 'Przyznano dostęp do materiału',
    details: 'Uczeń B (Jakub Nowak) uzyskał dostęp do „Ortografia i przecinki E8 — karta szybkiej powtórki”.',
    category: 'access',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-16T12:00:00Z',
    actorId: 'tutor-1',
    actorName: 'mgr Anna Wiśniewska (Korepetytor)',
    actorRole: 'tutor',
    action: 'Dodano nowy materiał',
    details: 'Opublikowano „Retoryka i erystyka — poziom rozszerzony” (LO / rozszerzony).',
    category: 'material',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-20T18:20:00Z',
    actorId: 'student-a',
    actorName: 'Zuzanna Kowalska (Uczeń A)',
    actorRole: 'student',
    action: 'Wysłano prośbę o dostęp',
    details: 'Prośba o odblokowanie „Dziady cz. III — Wielka Improwizacja i Salon Warszawski”.',
    category: 'access',
  },
];
