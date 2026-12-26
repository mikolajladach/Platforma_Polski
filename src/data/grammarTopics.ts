import type { GrammarTopic } from '../types/domain';

export const GRAMMAR_TOPICS: GrammarTopic[] = [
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
        example:
          'Poprawnie: „cofnąć się”, „kontynuować”, „fakt” (zamiast: „cofnąć się do tyłu”, „dalej kontynuować”, „autentyczny fakt”).',
      },
      {
        heading: 'Kontaminacja frazeologiczna',
        explanation: 'Nie krzyżuj dwóch różnych związków frazeologicznych w jedno wyrażenie.',
        example:
          'Poprawnie: „odgrywać rolę” LUB „mieć znaczenie” (zamiast: „odgrywać znaczenie”).',
      },
      {
        heading: 'Poprawny przyimek i przypadek',
        explanation:
          'Zwracaj uwagę na rekcję czasownika, np. „zwrócić się do kogoś”, „brać udział w czymś”, „przeciwdziałać czemuś”.',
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
        wrong: 'Przynajmniej półtorej roku temu wziołem udział w tym projekcie.',
        right: 'Przynajmniej półtora roku temu wziąłem udział w tym projekcie.',
        why: 'Forma „półtora” łączy się z rodzajem męskim i nijakim (rok), a „półtorej” z żeńskim (godzina); poprawna forma czasownika to „wziąłem”.',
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
        explanation:
          'Na maturze samo wypisanie „metafora” nie wystarczy — musisz wyjaśnić, co buduje (np. nastrój, kontrast, ocenę bohatera).',
        example:
          'Oksymoron „żywy trup” podkreśla wewnętrzne rozdarcie i martwotę duchową bohatera.',
      },
      {
        heading: 'Anafora i paralelizmy',
        explanation:
          'Powtarzanie początku wersu lub konstrukcji zdaniowej wzmacnia rytm i emocjonalną siłę argumentu.',
        example: 'Często stosowane w pieśniach, manifestach oraz retoryce politycznej.',
      },
      {
        heading: 'Ironia i groteska',
        explanation:
          'Ironia ukrywa prawdziwą ocenę pod pozorną pochwałą; groteska deformuje rzeczywistość, łącząc komizm z tragizmem.',
        example: 'Ironia w satyrze „Do króla” Krasickiego; groteska w „Ferdydurke” i „Tangu”.',
      },
    ],
    commonMistakes: [
      {
        wrong: 'To jest metafora, ponieważ autor porównał oczy do gwiazd słowem „jak”.',
        right:
          'Jeśli występuje spójnik „jak”, „niczym” lub „niby”, jest to porównanie — nie metafora.',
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
        explanation:
          'Wyrażenie z imiesłowem zakończonym na -ąc, -łszy, -wszy zawsze oddzielamy przecinkiem (wyjątek: krótkie wyrażenia zleksykalizowane typu „krótko mówiąc”).',
        example: 'Wokulski, wyszedłszy z pociągu, poczuł ogromną pustkę.',
      },
      {
        heading: 'Zasada zgodności podmiotu',
        explanation:
          'Czynność w imiesłowowym równoważniku zdania musi wykonywać ten sam podmiot co w zdaniu głównym!',
        example: 'Dobrze: „Czytając książkę, zasnąłem.” Źle: „Czytając książkę, wypadł mi notes.”',
      },
      {
        heading: 'Kiedy NIE stawiamy przecinka?',
        explanation:
          'Przed pojedynczymi spójnikami „i”, „oraz”, „lub”, „albo”, „czy” nie stawiamy przecinka (chyba że się powtarzają).',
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
        explanation:
          'Ethos (wiarygodność mówcy), Pathos (odwołanie do emocji), Logos (logiczne argumenty i fakty).',
        example: 'W dobrej rozprawce rozszerzonej dominuje Logos wsparty dojrzałym Ethosem.',
      },
      {
        heading: 'Chwyty erystyczne (nieuczciwa dyskusja)',
        explanation:
          'Argument ad personam atakuje osobę zamiast jej tezy; chochoł przeinacza stanowisko rozmówcy.',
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
];
