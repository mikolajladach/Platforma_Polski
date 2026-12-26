import type {
  AccessGrant,
  AccessRequest,
  AuditLogEntry,
  Material,
  QuizAccessGrant,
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
  // === Zespół korepetytorów ===
  {
    id: 'tutor-oliwia',
    name: 'Oliwia',
    email: 'oliwia@polskizklasa.demo',
    role: 'tutor',
    authProvider: 'google',
    avatarInitials: 'OL',
    createdAt: '2026-08-20T09:00:00Z',
  },
  {
    id: 'tutor-martyna',
    name: 'Martyna',
    email: 'martyna@polskizklasa.demo',
    role: 'tutor',
    authProvider: 'google',
    avatarInitials: 'MA',
    createdAt: '2026-08-21T09:00:00Z',
  },
  {
    id: 'tutor-monika',
    name: 'Monika',
    email: 'monika@polskizklasa.demo',
    role: 'tutor',
    authProvider: 'site',
    avatarInitials: 'MO',
    createdAt: '2026-08-22T09:00:00Z',
  },
  // === Administrator ===
  {
    id: 'admin-mikolaj',
    name: 'Mikołaj',
    email: 'mikolaj@polskizklasa.demo',
    role: 'admin',
    authProvider: 'site',
    avatarInitials: 'MI',
    createdAt: '2026-08-15T08:00:00Z',
  },
  // === Uczniowie LO przypisani do korepetytorek ===
  {
    id: 'student-a',
    name: 'Zuzanna Kowalska (Uczeń A)',
    email: 'zuzanna.kowalska@example.com',
    role: 'student',
    authProvider: 'google',
    schoolLevel: 'lo',
    classLabel: '3 LO — klasa humanistyczna',
    assignedTutorId: 'tutor-oliwia',
    avatarInitials: 'ZK',
    createdAt: '2026-09-02T10:15:00Z',
  },
  {
    id: 'student-c',
    name: 'Kacper Zieliński',
    email: 'kacper.zielinski@example.com',
    role: 'student',
    authProvider: 'site',
    schoolLevel: 'lo',
    classLabel: '4 LO — matura podstawowa',
    assignedTutorId: 'tutor-oliwia',
    avatarInitials: 'KZ',
    createdAt: '2026-09-05T11:30:00Z',
  },
  {
    id: 'student-d',
    name: 'Maja Wiśniewska',
    email: 'maja.wisniewska@example.com',
    role: 'student',
    authProvider: 'google',
    schoolLevel: 'lo',
    classLabel: '2 LO — profil prawny',
    assignedTutorId: 'tutor-oliwia',
    avatarInitials: 'MW',
    createdAt: '2026-09-08T15:00:00Z',
  },
  {
    id: 'student-b',
    name: 'Jakub Nowak (Uczeń B)',
    email: 'jakub.nowak@example.com',
    role: 'student',
    authProvider: 'site',
    schoolLevel: 'lo',
    classLabel: '4 LO — matura rozszerzona',
    assignedTutorId: 'tutor-martyna',
    avatarInitials: 'JN',
    createdAt: '2026-09-04T14:20:00Z',
  },
  {
    id: 'student-e',
    name: 'Amelia Kaczmarek',
    email: 'amelia.kaczmarek@example.com',
    role: 'student',
    authProvider: 'google',
    schoolLevel: 'lo',
    classLabel: '3 LO — matura podstawowa',
    assignedTutorId: 'tutor-martyna',
    avatarInitials: 'AK',
    createdAt: '2026-09-10T12:10:00Z',
  },
  {
    id: 'student-f',
    name: 'Filip Mazur',
    email: 'filip.mazur@example.com',
    role: 'student',
    authProvider: 'site',
    schoolLevel: 'lo',
    classLabel: '3 Technikum — matura podstawowa',
    assignedTutorId: 'tutor-monika',
    avatarInitials: 'FM',
    createdAt: '2026-09-11T16:45:00Z',
  },
  {
    id: 'student-g',
    name: 'Wiktoria Szymańska',
    email: 'wiktoria.szymanska@example.com',
    role: 'student',
    authProvider: 'google',
    schoolLevel: 'lo',
    classLabel: '4 LO — matura rozszerzona',
    assignedTutorId: 'tutor-monika',
    avatarInitials: 'WS',
    createdAt: '2026-09-12T17:30:00Z',
  },
];

export const SEED_MATERIALS: Material[] = [
  {
    id: 'mat-lalka-arkusz',
    title: 'Lalka — mapa motywów i plan rozprawki maturalnej',
    description:
      'Zestaw 5 gotowych tez + konteksty do wypracowania z motywem idealizmu, miasta i miłości.',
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
    createdBy: 'tutor-oliwia',
  },
  {
    id: 'mat-lalka-cytaty',
    title: 'Lalka — bank cytatów do zapamiętania',
    description:
      'Krótkie, celne cytaty z podziałem na bohaterów (Wokulski, Rzecki, Łęcka, Szuman).',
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
    createdBy: 'tutor-oliwia',
  },
  {
    id: 'mat-antygona-notatka',
    title: 'Antygona — konflikt racji i definicje tragizmu',
    description:
      'Karta powtórkowa ze schematem konfliktu Antygona vs Kreon oraz pojęciami z poetyki Arystotelesa.',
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
    createdBy: 'tutor-oliwia',
  },
  {
    id: 'mat-makbet-analiza',
    title: 'Makbet — studium żądzy władzy i dramatu szekspirowskiego',
    description:
      'Porównanie tragedii szekspirowskiej z antyczną oraz schemat przemiany Makbeta i Lady Makbet.',
    fileName: 'makbet-analiza-wladzy.txt',
    fileType: 'PDF',
    fileSizeLabel: '1,2 MB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-makbet',
    sampleContent: `# Makbet — karta powtórkowa (Wersja Demo)

- Zerwanie z zasadą trzech jedności, sceny fantastyczne, dynamika postaci.
- Makbet: od wiernego wodza do samotnego tyrana.
- Motyw krwi: nieustanne wyrzuty sumienia.
- Kontrast z Bankiem dowodzi wolnej woli i odpowiedzialności za zło.
`,
    updatedAt: '2026-12-06T14:00:00Z',
    createdBy: 'tutor-martyna',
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
    createdBy: 'tutor-oliwia',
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
    createdBy: 'tutor-martyna',
  },
  {
    id: 'mat-wesele-symbole',
    title: 'Wesele — słownik symboli i zjaw',
    description:
      'Kompletne zestawienie: Złoty róg, czapka z pawich piór, złota podkowa, sznur i Chochoł.',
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
    createdBy: 'tutor-monika',
  },
  {
    id: 'mat-rok1984-nowomowa',
    title: 'Rok 1984 — mechanizmy władzy, nowomowa i dwójmyślenie',
    description:
      'Zestaw kontekstów do tematów maturalnych o manipulacji językiem, propagandzie i wolności jednostki.',
    fileName: 'rok-1984-nowomowa.txt',
    fileType: 'NOTATKA',
    fileSizeLabel: '480 KB',
    level: 'lo',
    scope: 'podstawowy',
    targetType: 'reading',
    targetId: 'lo-rok-1984',
    sampleContent: `# Rok 1984 — mechanizmy systemu (Wersja Demo)

- Nowomowa: zawężanie słownika w celu ograniczenia możliwości krytycznego myślenia.
- Dwójmyślenie: jednoczesne uznawanie dwóch sprzecznych haseł („Wojna to pokój”).
- Policja Myśli i teleekrany: permanentna inwigilacja jednostki.
`,
    updatedAt: '2026-12-17T10:20:00Z',
    createdBy: 'tutor-monika',
  },
  {
    id: 'mat-lo-bledy-cwiczenia',
    title: 'Kultura języka — 30 zdań do poprawy (arkusz)',
    description:
      'Ćwiczenia maturalne na pleonazmy, kontaminacje frazeologiczne i błędy składniowe z kluczem.',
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
    createdBy: 'tutor-oliwia',
  },
  {
    id: 'mat-lo-retoryka-arkusz',
    title: 'Retoryka i erystyka — poziom rozszerzony',
    description:
      'Zestaw ćwiczeń z analizy przemówień oraz rozpoznawania chwytów manipulacyjnych.',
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
    createdBy: 'tutor-martyna',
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
    createdBy: 'tutor-martyna',
  },
];

export const SEED_ACCESS_GRANTS: AccessGrant[] = [
  // Zuzanna (Oliwia)
  {
    id: 'grant-1',
    materialId: 'mat-antygona-notatka',
    studentId: 'student-a',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-10T12:00:00Z',
  },
  {
    id: 'grant-2',
    materialId: 'mat-lo-bledy-cwiczenia',
    studentId: 'student-a',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-14T16:00:00Z',
  },
  // Kacper (Oliwia)
  {
    id: 'grant-3',
    materialId: 'mat-lalka-arkusz',
    studentId: 'student-c',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-15T11:00:00Z',
  },
  // Jakub (Martyna)
  {
    id: 'grant-4',
    materialId: 'mat-lo-nieboska',
    studentId: 'student-b',
    grantedBy: 'tutor-martyna',
    grantedAt: '2026-12-16T10:00:00Z',
  },
  {
    id: 'grant-5',
    materialId: 'mat-lo-retoryka-arkusz',
    studentId: 'student-b',
    grantedBy: 'tutor-martyna',
    grantedAt: '2026-12-16T13:30:00Z',
  },
  // Filip (Monika)
  {
    id: 'grant-6',
    materialId: 'mat-wesele-symbole',
    studentId: 'student-f',
    grantedBy: 'tutor-monika',
    grantedAt: '2026-12-17T09:00:00Z',
  },
];

export const SEED_QUIZ_ACCESS_GRANTS: QuizAccessGrant[] = [
  // Zuzanna (Oliwia)
  {
    id: 'qgrant-1',
    topicKey: 'reading:lo-antygona',
    studentId: 'student-a',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-10T12:05:00Z',
  },
  {
    id: 'qgrant-2',
    topicKey: 'grammar:lo-bledy-jezykowe',
    studentId: 'student-a',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-14T16:05:00Z',
  },
  // Kacper (Oliwia)
  {
    id: 'qgrant-3',
    topicKey: 'reading:lo-lalka',
    studentId: 'student-c',
    grantedBy: 'tutor-oliwia',
    grantedAt: '2026-12-15T11:05:00Z',
  },
  // Jakub (Martyna)
  {
    id: 'qgrant-4',
    topicKey: 'reading:lo-nie-boska',
    studentId: 'student-b',
    grantedBy: 'tutor-martyna',
    grantedAt: '2026-12-16T10:05:00Z',
  },
  {
    id: 'qgrant-5',
    topicKey: 'grammar:lo-retoryka',
    studentId: 'student-b',
    grantedBy: 'tutor-martyna',
    grantedAt: '2026-12-16T13:35:00Z',
  },
  // Filip (Monika)
  {
    id: 'qgrant-6',
    topicKey: 'reading:lo-wesele',
    studentId: 'student-f',
    grantedBy: 'tutor-monika',
    grantedAt: '2026-12-17T09:05:00Z',
  },
];

export const SEED_ACCESS_REQUESTS: AccessRequest[] = [
  {
    id: 'req-mat-1',
    resourceType: 'material',
    materialId: 'mat-dziady3-karta',
    studentId: 'student-a',
    status: 'pending',
    note: 'Potrzebuję tej karty przed sprawdzianem z romantyzmu w środę.',
    createdAt: '2026-12-20T18:20:00Z',
  },
  {
    id: 'req-quiz-1',
    resourceType: 'quiz',
    topicKey: 'reading:lo-lalka',
    studentId: 'student-a',
    status: 'pending',
    note: 'Chciałabym odblokować fiszki z „Lalki” do powtórki na weekend.',
    createdAt: '2026-12-21T16:10:00Z',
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
    topicKey: 'grammar:lo-retoryka',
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
    actorId: 'tutor-oliwia',
    actorName: 'Oliwia',
    actorRole: 'tutor',
    action: 'Przyznano dostęp do materiału i fiszek',
    details: 'Kacper Zieliński uzyskał dostęp do „Lalka — mapa motywów i plan rozprawki maturalnej” oraz fiszek.',
    category: 'access',
  },
  {
    id: 'log-2',
    timestamp: '2026-12-16T12:00:00Z',
    actorId: 'tutor-martyna',
    actorName: 'Martyna',
    actorRole: 'tutor',
    action: 'Dodano nowy materiał',
    details: 'Opublikowano „Retoryka i erystyka — poziom rozszerzony”.',
    category: 'material',
  },
  {
    id: 'log-3',
    timestamp: '2026-12-17T09:00:00Z',
    actorId: 'tutor-monika',
    actorName: 'Monika',
    actorRole: 'tutor',
    action: 'Przyznano dostęp do fiszek',
    details: 'Filip Mazur otrzymał dostęp do fiszek z lektury „Wesele”.',
    category: 'access',
  },
  {
    id: 'log-4',
    timestamp: '2026-12-20T18:20:00Z',
    actorId: 'student-a',
    actorName: 'Zuzanna Kowalska (Uczeń A)',
    actorRole: 'student',
    action: 'Wysłano prośbę o dostęp do materiału',
    details: 'Prośba o odblokowanie „Dziady cz. III — Wielka Improwizacja i Salon Warszawski”.',
    category: 'access',
  },
  {
    id: 'log-5',
    timestamp: '2026-12-21T16:10:00Z',
    actorId: 'student-a',
    actorName: 'Zuzanna Kowalska (Uczeń A)',
    actorRole: 'student',
    action: 'Wysłano prośbę o dostęp do fiszek',
    details: 'Prośba o odblokowanie fiszek z lektury „Lalka”.',
    category: 'access',
  },
];
