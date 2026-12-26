import type { GrammarTopic } from '../types/domain';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
  // === SZKOŁA ŚREDNIA (LO) ===
  {
    id: 'lo-bledy-jezykowe',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Błędy językowe i kultura języka',
    category: 'Kultura języka',
    shortSummary:
      'Rozpoznawanie i poprawianie błędów leksykalnych, frazeologicznych, składniowych oraz pleonazmów — niezbędne w wypracowaniu maturalnym i teście językowym.',
    rules: [
      {
        heading: 'Pleonazm („masło maślane”)',
        explanation: 'Unikaj łączenia wyrazów, z których jeden powtarza znaczenie drugiego.',
        example: 'Poprawnie: „cofnąć się”, „kontynuować”, „fakt” (zamiast: „cofnąć się do tyłu”, „dalej kontynuować”, „autentyczny fakt”).',
      },
      {
        heading: 'Kontaminacja frazeologiczna',
        explanation: 'Nie krzyżuj dwóch różnych związków frazeologicznych w jedno wyrażenie.',
        example: 'Poprawnie: „odgrywać rolę” LUB „mieć znaczenie” (zamiast: „odgrywać znaczenie”).',
      },
      {
        heading: 'Poprawny przyimek i przypadek',
        explanation: 'Zwracaj uwagę na rekcję czasownika, np. „zwrócić się do kogoś”, „brać udział w czymś”, „przeciwdziałać czemuś”.',
        example: 'Poprawnie: „W każdym razie”, „na dworze”, „poszedłem”, „wziąłem”.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'W dniu dzisiejszym podjąłem decyzję, aby dalej kontynuować naukę.',
        right: 'Dziś podjąłem decyzję, aby kontynuować naukę.',
        why: '„W dniu dzisiejszym” to zbędny kancelaryzm, a „dalej kontynuować” jest pleonazmem.',
      },
      {
        wrong: 'Ten motyw odgrywa kluczowe znaczenie w „Lalce”.',
        right: 'Ten motyw ma kluczowe znaczenie (lub: odgrywa kluczową rolę) w „Lalce”.',
        why: 'Kontaminacja frazeologiczna: mieszanie „odgrywać rolę” i „mieć znaczenie”.',
      },
      {
        wrong: 'Przynajmniej półtora roku temu wziąłem udział w tym projekcie.',
        right: 'Przynajmniej półtora roku temu wziąłem udział w tym projekcie (nie: „wziołem”, „półtorej roku”).',
        why: 'Forma „półtora” łączy się z rodzajem męskim i nijakim (rok), a „półtorej” z żeńskim (godzina).',
      },
    ],
  },
  {
    id: 'lo-stylistyka',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Stylistyka i środki wyrazu',
    category: 'Analiza tekstu',
    shortSummary:
      'Środki fonetyczne, leksykalne, składniowe oraz style funkcjonalne (artystyczny, naukowy, publicystyczny, urzędowy) wraz z ich funkcją w tekście.',
    rules: [
      {
        heading: 'Nie tylko nazywaj, ale wskaż funkcję',
        explanation: 'Na maturze samo wypisanie „metafora” nie wystarczy — musisz wyjaśnić, co buduje (np. nastrój, kontrast, ocenę bohatera).',
        example: 'Oksymoron „żywy trup” podkreśla wewnętrzne rozdarcie i martwotę duchową bohatera.',
      },
      {
        heading: 'Anafora i paralelizmy',
        explanation: 'Powtarzanie początku wersu lub konstrukcji zdaniowej wzmacnia rytm i emocjonalną siłę argumentu.',
        example: 'Często stosowane w pieśniach, manifestach oraz retoryce politycznej.',
      },
      {
        heading: 'Ironia i groteska',
        explanation: 'Ironia ukrywa prawdziwą ocenę pod pozorną pochwałą; groteska deformuje rzeczywistość, łącząc komizm z tragizmem.',
        example: 'Ironia w satyrze „Do króla” Krasickiego; groteska w „Ferdydurke” i „Tangu”.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'To jest metafora, ponieważ autor porównał oczy do gwiazd słowem „jak”.',
        right: 'Jeśli występuje spójnik „jak”, „niczym” lub „niby”, jest to porównanie — nie metafora.',
        why: 'Metafora (przenośnia) tworzy nowe znaczenie bez jawnego słowa porównującego.',
      },
    ],
  },
  {
    id: 'lo-skladnia-interpunkcja',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Składnia zdania złożonego i interpunkcja maturalna',
    category: 'Składnia i interpunkcja',
    shortSummary:
      'Pewne zasady stawiania przecinków przy imiesłowowych równoważnikach zdań, spójnikach podrzędnych i zdaniach wtrąconych.',
    rules: [
      {
        heading: 'Imiesłowowy równoważnik zdania',
        explanation: 'Wyrażenie z imiesłowem zakończonym na -ąc, -łszy, -wszy zawsze oddzielamy przecinkiem (wyjątek: krótkie wyrażenia zleksykalizowane typu „krótko mówiąc”).',
        example: 'Wokulski, wyszedłszy z pociągu, poczuł ogromną pustkę.',
      },
      {
        heading: 'Zasada zgodności podmiotu',
        explanation: 'Czynność w imiesłowowym równoważniku zdania musi wykonywać ten sam podmiot co w zdaniu głównym!',
        example: 'Dobrze: „Czytając książkę, zasnąłem.” Źle: „Czytając książkę, wypadł mi notes.”',
      },
      {
        heading: 'Kiedy NIE stawiamy przecinka?',
        explanation: 'Przed pojedynczymi spójnikami „i”, „oraz”, „lub”, „albo”, „czy” nie stawiamy przecinka (chyba że się powtarzają).',
        example: 'Lektury epickie i dramatyczne wymagają dokładnej analizy.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Wracając ze szkoły, zaczęło padać.',
        right: 'Kiedy wracałem ze szkoły, zaczęło padać.',
        why: 'Różne podmioty („ja” wracałem, a „deszcz” zaczął padać) — imiesłów jest tu błędem składniowym.',
      },
      {
        wrong: 'Wiedziałem że przyjdziesz, ale nie spodziewałem się tego że tak szybko.',
        right: 'Wiedziałem, że przyjdziesz, ale nie spodziewałem się tego, że tak szybko.',
        why: 'Przed spójnikiem podrzędnym „że” stawiamy przecinek (poza utartymi zbitkami typu „chyba że” — tu przecinek stoi przed „chyba”).',
      },
    ],
  },
  {
    id: 'lo-retoryka',
    level: 'lo',
    scope: 'rozszerzony',
    title: 'Retoryka, erystyka i spójność tekstu',
    category: 'Zakres rozszerzony',
    shortSummary:
      'Budowa skutecznej argumentacji, rozróżnienie manipulacji od rzetelnego dowodu, figury retoryczne oraz spójniki rozwijające wywód.',
    rules: [
      {
        heading: 'Trójkąt retoryczny Arystotelesa',
        explanation: 'Ethos (wiarygodność mówcy), Pathos (odwołanie do emocji), Logos (logiczne argumenty i fakty).',
        example: 'W dobrej rozprawce rozszerzonej dominuje Logos wsparty dojrzałym Ethosem.',
      },
      {
        heading: 'Chwyty erystyczne (nieuczciwa dyskusja)',
        explanation: 'Argument ad personam atakuje osobę zamiast jej tezy; chochoł przeinacza stanowisko rozmówcy.',
        example: 'Rozpoznawanie manipulacji jest częstym zadaniem w arkuszach rozszerzonych.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Nie słuchaj go, bo jest młody i nosi niemodny płaszcz.',
        right: 'Odnieśmy się do faktów i danych, które przedstawił w swoim wystąpieniu.',
        why: 'Pierwsze zdanie to typowy błąd logiczny i chwyt erystyczny — argumentum ad personam.',
      },
    ],
  },

  // === SZKOŁA PODSTAWOWA (SP / E8) ===
  {
    id: 'sp-czesci-mowy',
    level: 'sp',
    scope: 'e8',
    title: 'Części mowy odmienne i nieodmienne',
    category: 'Fleksja',
    shortSummary:
      'Szybka ściągawka z 10 części mowy: jak odróżnić przymiotnik od przysłówka, przyimek od spójnika i jak poprawnie odmieniać czasownik.',
    rules: [
      {
        heading: '5 części mowy odmiennych',
        explanation: 'Rzeczownik, czasownik, przymiotnik, liczebnik i zaimek zmieniają swoją formę (przez przypadki, liczby, rodzaje lub osoby).',
        example: '„mądry” (jaki?) — przymiotnik odmienny; „uczeń” (kto?) — rzeczownik.',
      },
      {
        heading: '5 części mowy nieodmiennych',
        explanation: 'Przysłówek (jak? gdzie? kiedy?), przyimek (w, na, obok), spójnik (i, ale, że), partykuła (nie, czy, by), wykrzyknik (ach, hej!).',
        example: '„mądrze” (jak?) — przysłówek, nieodmienny.',
      },
    ],
    commonMistakes: [
      {
        wrong: '„Szybko” to przymiotnik, bo opisuje jak ktoś biegnie.',
        right: '„Szybko” to przysłówek — odpowiada na pytanie „jak?” i łączy się z czasownikiem.',
        why: 'Przymiotnik określa rzeczownik („szybki bieg”), a przysłówek — czasownik („biegnie szybko”).',
      },
    ],
  },
  {
    id: 'sp-zdanie-zlozone',
    level: 'sp',
    scope: 'e8',
    title: 'Zdanie pojedyncze i złożone',
    category: 'Składnia',
    shortSummary:
      'Liczenie orzeczeń, podział na zdania złożone współrzędnie i podrzędnie oraz bezbłędne wykresy zdań na E8.',
    rules: [
      {
        heading: 'Zasada orzeczeń',
        explanation: 'Jedno orzeczenie = zdanie pojedyncze. Dwa lub więcej orzeczeń = zdanie złożone.',
        example: '„Ania czyta książkę i pije herbatę.” (2 orzeczenia -> zdanie złożone współrzędnie łączne).',
      },
      {
        heading: 'Podrzędne vs współrzędne',
        explanation: 'W zdaniu podrzędnym jedno zdanie odpowiada na pytanie drugiego (np. „co?”, „kiedy?”, „dlaczego?”).',
        example: '„Uczyłem się (dlaczego?), bo chciałem dobrze napisać egzamin.”',
      },
    ],
    commonMistakes: [
      {
        wrong: 'W zdaniu „Poszliśmy do kina, ale film był nudny” jest zdanie podrzędne.',
        right: 'To zdanie złożone współrzędnie przeciwstawne (spójnik „ale”).',
        why: 'Obie części mają równorzędny sens — nie pytamy jedną o drugą.',
      },
    ],
  },
  {
    id: 'sp-ortografia',
    level: 'sp',
    scope: 'e8',
    title: 'Ortografia i interpunkcja w praktyce',
    category: 'Ortografia',
    shortSummary:
      'Pisownia „nie” z różnymi częściami mowy, wyjątki ó/u, rz/ż oraz przecinki przed „że”, „który”, „ponieważ”, „aby”.',
    rules: [
      {
        heading: '„Nie” razem czy osobno?',
        explanation: 'Razem z rzeczownikami, przymiotnikami w stopniu równym i przysłówkami odprzymiotnikowymi. Osobno z czasownikami i liczebnikami.',
        example: '„nieprzyjaciel”, „nieładny”, „nie szybko”, ale: „nie wiem”, „nie pierwszy”.',
      },
      {
        heading: 'Zawsze przecinek przed...',
        explanation: 'Spójnikami „że”, „aby”, „żeby”, „ponieważ”, „gdyż”, „chociaż” oraz zaimkiem „który”.',
        example: '„Pamiętam, że muszę powtórzyć lektury.”',
      },
    ],
    commonMistakes: [
      {
        wrong: 'On jest nie miły, bo niepożyczył mi zeszytu.',
        right: 'On jest niemiły, bo nie pożyczył mi zeszytu.',
        why: '„niemiły” to przymiotnik w stopniu równym (razem), a „nie pożyczył” to czasownik (osobno).',
      },
    ],
  },
  {
    id: 'sp-slowotworstwo',
    level: 'sp',
    scope: 'e8',
    title: 'Słowotwórstwo i frazeologia',
    category: 'Słownictwo',
    shortSummary:
      'Wyraz podstawowy i pochodny, podstawa słowotwórcza, formant, rodzina wyrazów oraz najczęstsze związki frazeologiczne w arkuszach E8.',
    rules: [
      {
        heading: 'Wyraz pochodny i formant',
        explanation: 'Wyraz pochodny powstaje z podstawowego przez dodanie przedrostka, przyrostka, wrostka lub ucięcie (formant zerowy).',
        example: '„las” (podstawowy) → „leśnik” (pochodny), formant: -nik, oboczność: a : e.',
      },
      {
        heading: 'Związek frazeologiczny',
        explanation: 'Utrwalone połączenie wyrazów o znaczeniu przenośnym — nie zmieniamy w nim dowolnie słów!',
        example: '„Wodzić kogoś za nos” = oszukiwać, zwodzić.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'Kierowca rzucił ręcznik w oczy policjantowi, więc to frazeologizm.',
        right: 'Nie mieszaj dwóch frazeologizmów: „rzucić ręcznik” (poddać się) oraz „rzucić piaskiem w oczy”.',
        why: 'Związki frazeologiczne mają stały skład leksykalny.',
      },
    ],
  },
];
