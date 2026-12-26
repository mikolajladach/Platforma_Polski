import type { Epoch, Reading } from '../types/domain';

export const EPOCHS: Epoch[] = [
  // === SZKOŁA ŚREDNIA (LO / Technikum) — 11 epok ===
  {
    id: 'lo-starozytnosc',
    level: 'lo',
    order: 1,
    name: 'Starożytność (Antyk)',
    period: 'IX w. p.n.e. – V w. n.e.',
    description:
      'Fundament kultury europejskiej: tragedia grecka, mitologia, filozofia oraz tradycja biblijna. Czas narodzin pojęć katharsis, tragizmu i fatum.',
    keyCharacteristics: ['Antropocentryzm grecki', 'Tragizm i fatum', 'Topy i archetypy', 'Harmonia i mimesis'],
  },
  {
    id: 'lo-sredniowiecze',
    level: 'lo',
    order: 2,
    name: 'Średniowiecze',
    period: 'V w. – XV w.',
    description:
      'Epoka teocentryzmu i uniwersalizmu chrześcijańskiego. Dominuje pareneza (wzorce osobowe: święty, rycerz, władca) oraz motyw tańca śmierci.',
    keyCharacteristics: ['Teocentryzm', 'Wzorce parenetyczne', 'Danse macabre', 'Anonimowość twórców'],
  },
  {
    id: 'lo-renesans',
    level: 'lo',
    order: 3,
    name: 'Renesans (Odrodzenie)',
    period: 'XV/XVI w. – przełom XVI/XVII w.',
    description:
      'Powrót do wzorców antycznych, rozwój humanizmu i reformacji. W centrum uwagi stoi człowiek, jego godność, cnota i harmonia ze światem.',
    keyCharacteristics: ['Humanizm', 'Ad fontes', 'Stoicyzm i epikureizm', 'Rozwój języka polskiego'],
  },
  {
    id: 'lo-barok',
    level: 'lo',
    order: 4,
    name: 'Barok',
    period: 'koniec XVI w. – połowa XVIII w.',
    description:
      'Epoka kontrastów, niepokoju egzystencjalnego i refleksji nad przemijaniem (vanitas). Wyrafinowany styl, koncept i sarmatyzm w Polsce.',
    keyCharacteristics: ['Vanitas', 'Kontrast i paradoks', 'Konceptyzm', 'Dramat szekspirowski i klasycyzm francuski'],
  },
  {
    id: 'lo-oswiecenie',
    level: 'lo',
    order: 5,
    name: 'Oświecenie',
    period: 'XVIII w. – początek XIX w.',
    description:
      'Wiek rozumu, nauki i reformy państwa. Literatura pełni funkcję dydaktyczną — uczy, bawi, piętnuje wady społeczne i wspiera nowoczesne postawy.',
    keyCharacteristics: ['Racjonalizm', 'Dydaktyzm', 'Klasycyzm i sentymentalizm', 'Krytyka wad narodowych'],
  },
  {
    id: 'lo-romantyzm',
    level: 'lo',
    order: 6,
    name: 'Romantyzm',
    period: '1822 – 1863',
    description:
      'Bunt przeciwko racjonalizmowi na rzecz uczucia, wyobraźni, duchowości i wolności narodowej. Kluczowe idee: mesjanizm, winkelriedyzm, prometeizm.',
    keyCharacteristics: ['Indywidualizm i bunt', 'Historyzm i ludowość', 'Mesjanizm i prometeizm', 'Nastrojowość i fantastyka'],
  },
  {
    id: 'lo-pozytywizm',
    level: 'lo',
    order: 7,
    name: 'Pozytywizm',
    period: '1864 – 1890',
    description:
      'Program pracy u podstaw i pracy organicznej po upadku powstania styczniowego. Realizm obyczajowy, analiza społeczna i literatura „ku pokrzepieniu serc”.',
    keyCharacteristics: ['Praca organiczna', 'Praca u podstaw', 'Scjentyzm i realizm', 'Emancypacja i asymilacja'],
  },
  {
    id: 'lo-mloda-polska',
    level: 'lo',
    order: 8,
    name: 'Młoda Polska',
    period: '1890 – 1918',
    description:
      'Modernizm, neoromantyzm i symbolizm. Rozrachunek z narodowymi mitami, dekadentyzm, fascynacja wsią (chłopomania) oraz kryzys wartości końca wieku.',
    keyCharacteristics: ['Symbolizm i impresjonizm', 'Dekadentyzm', 'Chłopomania', 'Sztuka dla sztuki'],
  },
  {
    id: 'lo-dwudziestolecie',
    level: 'lo',
    order: 9,
    name: 'Dwudziestolecie międzywojenne',
    period: '1918 – 1939',
    description:
      'Radość z odzyskanej niepodległości szybko ustępuje lękowi przed kryzysem i totalitaryzmem. Czas eksperymentu formalnego, groteski i awangardy.',
    keyCharacteristics: ['Groteska i forma', 'Rozrachunek z niepodległością', 'Oniryzm i mitologizacja', 'Awangarda'],
  },
  {
    id: 'lo-wojna',
    level: 'lo',
    order: 10,
    name: 'Wojna i okupacja',
    period: '1939 – 1945 (i rozrachunki powojenne)',
    description:
      'Literatura świadectwa wobec doświadczeń łagrów, obozów zagłady, getta i powstania. Pytania o granice człowieczeństwa i etykę przetrwania.',
    keyCharacteristics: ['Literatura faktu i świadectwa', 'Człowiek zlagrowany', 'Kryzys humanizmu', 'Reportaż'],
  },
  {
    id: 'lo-wspolczesnosc',
    level: 'lo',
    order: 11,
    name: 'Współczesność',
    period: 'po 1945 r.',
    description:
      'Rozważania nad wolnością jednostki, mechanizmami władzy totalitarnej, rozpadem tradycyjnej kultury i odpowiedzialnością moralną w trudnym świecie.',
    keyCharacteristics: ['Antyutopia i parabola', 'Teatr absurdu', 'Egzystencjalizm', 'Ironia i groteska'],
  },

];

export const READINGS: Reading[] = [
  // ================= LO: STAROŻYTNOŚĆ =================
  {
    id: 'lo-antygona',
    epochId: 'lo-starozytnosc',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Antygona',
    author: 'Sofokles',
    genre: 'Tragedia antyczna',
    shortSummary:
      'Po bratobójczej walce o Teby Antygona łamie zakaz króla Kreona, aby pochować Polinejkesa zgodnie z prawem boskim. Konflikt kończy się katastrofą całej rodziny królewskiej.',
    fullSummary:
      'Akcja rozgrywa się przed pałacem królewskim w Tebach tuż po śmierci braci Eteoklesa i Polinejkesa. Kreon, nowy władca miasta, nakazuje uroczysty pochówek obrońcy Teb i zakazuje grzebania zdrajcy pod karą śmierci. Antygona, kierując się prawem naturalnym i miłością siostrzaną, dwukrotnie odprawia symboliczny obrzęd pogrzebowy. Zostaje schwytana i skazana na zamurowanie żywcem w grocie. Mimo ostrzeżeń wróżbity Tyrezjasza Kreon za późno cofa wyrok — Antygona popełnia samobójstwo, a za nią Hajmon (narzeczony i syn Kreona) oraz Eurydyka (żona władcy).',
    motifs: ['Konflikt tragiczny', 'Prawo boskie vs prawo ludzkie', 'Władza i pycha (hybris)', 'Fatum'],
    characters: [
      { name: 'Antygona', role: 'Córka Edypa; wierna prawom boskim, gotowa poświęcić życie dla brata.' },
      { name: 'Kreon', role: 'Władca Teb; stawia rację stanu ponad religię i uczucia rodzinne, doznaje klęski.' },
      { name: 'Ismena', role: 'Siostra Antygony; rozważna i lękliwa, unika buntu.' },
      { name: 'Hajmon', role: 'Syn Kreona i narzeczony Antygony; apeluje do ojca o umiar i głos ludu.' },
    ],
    examContexts: [
      'Zasada trzech jedności (czasu, miejsca, akcji) oraz funkcja chóru.',
      'Porównanie konfliktu racji z „Królem Edypem” lub „Odprawą posłów greckich”.',
      'Pojęcie tragizmu: obie strony mają częściową rację, lecz każda decyzja prowadzi do klęski.',
    ],
  },
  {
    id: 'lo-krol-edyp',
    epochId: 'lo-starozytnosc',
    level: 'lo',
    scope: 'rozszerzony',
    title: 'Król Edyp',
    author: 'Sofokles',
    genre: 'Tragedia antyczna',
    shortSummary:
      'Wzorcowa tragedia fatum: Edyp prowadzi śledztwo w sprawie zabójcy króla Lajosa, odkrywając, że sam nieświadomie wypełnił straszną przepowiednię wyroczni.',
    fullSummary:
      'Teby nawiedza zaraza, a wyrocznia delficka nakazuje odnaleźć i ukarać zabójcę poprzedniego króla Lajosa. Edyp podejmuje bezwzględne dochodzenie i rzuca klątwę na winnego. W trakcie rozmów z Tyrezjaszem, Jokastą i pasterzami z Koryntu oraz Teb wychodzi na jaw prawda: Edyp jako niemowlę został porzucony, by nie spełniła się przepowiednia, lecz wracając nieświadomie zabił ojca na rozdrożu i poślubił matkę. Po odkryciu prawdy Jokasta odbiera sobie życie, a Edyp oślepia się i udaje na wygnanie.',
    motifs: ['Fatum i bezsilność człowieka', 'Ironia tragiczna', 'Poszukiwanie prawdy', 'Wina niezawiniona'],
    characters: [
      { name: 'Edyp', role: 'Król Teb; dociekliwy i sprawiedliwy, lecz bezradny wobec losu.' },
      { name: 'Jokasta', role: 'Matka i żona Edypa; próbuje odwieść go od poznania prawdy.' },
      { name: 'Tyrezjasz', role: 'Ślepy wróżbita; widzi prawdę duchową i zapowiada upadek władcy.' },
    ],
    examContexts: [
      'Arystoteles uważał „Króla Edypa” za najdoskonalszą tragedię (wzór perypetii i rozpoznania — anagnorisis).',
      'Ironia tragiczna jako kluczowy chwyt budujący napięcie w dramacie.',
    ],
  },

  // ================= LO: ŚREDNIOWIECZE =================
  {
    id: 'lo-bogurodzica',
    epochId: 'lo-sredniowiecze',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Bogurodzica i Lament świętokrzyski',
    author: 'Autor anonimowy',
    genre: 'Pieśń religijna / lament',
    shortSummary:
      'Dwa filary liryki średniowiecznej: uroczysta pieśń rycerska z motywem Deesis oraz przejmujący monolog Matki Bożej cierpiącej pod krzyżem.',
    fullSummary:
      '„Bogurodzica” to najstarsza zachowana polska pieśń religijna (XIII w.), pełniąca później rolę hymnu rycerskiego (m.in. pod Grunwaldem). Pierwsza strofa wykorzystuje motyw Deesis — modlitwy do Chrystusa za pośrednictwem Maryi i Jana Chrzciciela. Z kolei „Lament świętokrzyski” („Posłuchajcie, bracia miła…”) ukazuje Maryję uczłowieczoną (doloryzm), która zwraca się do ludzi, syna i archanioła Gabriela, wyrażając bezgraniczny ból matki tracącej dziecko.',
    motifs: ['Deesis', 'Doloryzm i humanizacja sacrum', 'Teocentryzm', 'Matka cierpiąca (Stabat Mater)'],
    characters: [
      { name: 'Maryja (Bogurodzica)', role: 'W „Bogurodzicy” majestatyczna pośredniczka; w „Lamencie” — zrozpaczona matka.' },
      { name: 'Jezus Chrystus', role: 'Syn Boży, adresat próśb o łaskę i pobożny żywot.' },
    ],
    examContexts: [
      'Archaizmy leksykalne, fleksyjne i fonetyczne w „Bogurodzicy” (np. „Bogurodzica”, „dziewica”, „ziszczi”).',
      'Zestawienie motywu matki w „Lamencie” z „Trenami” Kochanowskiego lub „Dziadami cz. III” (pani Rollison).',
    ],
  },
  {
    id: 'lo-boska-komedia',
    epochId: 'lo-sredniowiecze',
    level: 'lo',
    scope: 'rozszerzony',
    title: 'Boska Komedia (Piekło)',
    author: 'Dante Alighieri',
    genre: 'Poemat epicki',
    shortSummary:
      'Alegoryczna wędrówka Dantego przez dziewięć kręgów Piekła pod opieką Wergiliusza — synteza średniowiecznej teologii i zapowiedź renesansowego humanizmu.',
    fullSummary:
      'Poeta gubi się w ciemnym lesie grzechu i z pomocą rzymskiego poety Wergiliusza schodzi do kolejnych kręgów Piekła zbudowanego na zasadzie prawa odwetu (contrapasso). Im cięższy grzech, tym głębszy krąg — na samym dnie tkwi Lucyfer pożerający Judasza, Brutusa i Kasjusza. Utwór cechuje rygorystyczna symbolika liczb (trójki — tercyny, dziewięć kręgów, trzy części poematu).',
    motifs: ['Homo viator (człowiek wędrujący)', 'Grzech i kara', 'Rozum i wiara', 'Symbolika liczb'],
    characters: [
      { name: 'Dante', role: 'Bohater i pielgrzym symbolizujący całą ludzkość szukającą zbawienia.' },
      { name: 'Wergiliusz', role: 'Przewodnik po Piekle i Czyśćcu; symbol rozumu i dziedzictwa antyku.' },
      { name: 'Beatrycze', role: 'Idealizowana ukochana, przewodniczka po Raju (symbol łaski i teologii).' },
    ],
    examContexts: [
      'Budowa zaświatów jako wyraz średniowiecznej wizji sprawiedliwości i ładu.',
      'Funkcja alegorii i tercyny w kompozycji poematu.',
    ],
  },

  // ================= LO: RENESANS =================
  {
    id: 'lo-treny',
    epochId: 'lo-renesans',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Treny (wybór) i Pieśni',
    author: 'Jan Kochanowski',
    genre: 'Cykl liryczny',
    shortSummary:
      'Od renesansowej harmonii „Pieśni” po głęboki kryzys światopoglądowy w „Trenach” po śmierci córeczki Urszulki — i próbę ukojenia w „Trenie XIX”.',
    fullSummary:
      '„Pieśni” Kochanowskiego propagują stoicki spokój, cnotę jako najwyższe dobro i patriotyczną odpowiedzialność („Pieśń o spustoszeniu Podola”). W „Trenach” (1580) poeta dokonuje rewolucji gatunkowej: poświęca cykl żałobny małej dziewczynce. Złamany ojciec podważa filozofię stoicką („Fraszki to wszytko…” w Trenie IX), pyta o obecność Boga (Tren X) i rozpaczliwie przeżywa pustkę domu (Tren VIII), by w „Trenie XIX albo Sen” odnaleźć pocieszenie dzięki matce ukazującej szczęście Urszulki w niebie.',
    motifs: ['Cierpienie ojca', 'Kryzys światopoglądowy', 'Przemijanie i pocieszenie', 'Stoicyzm'],
    characters: [
      { name: 'Podmiot liryczny (ojciec-poeta)', role: 'Przechodzi drogę od buntu i zwątpienia do trudnej akceptacji losu.' },
      { name: 'Urszulka', role: 'Ukochana córka, uosobienie niewinności, radości i utraconego talentu.' },
      { name: 'Matka poety', role: 'Przynosi we śnie chrześcijańsko-stoickie pocieszenie („Ludzkie przygody ludzkie noś”).' },
    ],
    examContexts: [
      'Łamanie konwencji antycznego epicedium — bohaterką cyklu jest dziecko.',
      'Rozwój emocjonalny podmiotu lirycznego w Trenach I, V, VII, VIII, IX, X, XI i XIX.',
    ],
  },
  {
    id: 'lo-odprawa',
    epochId: 'lo-renesans',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Odprawa posłów greckich',
    author: 'Jan Kochanowski',
    genre: 'Tragedia renesansowa',
    shortSummary:
      'Pierwsza polska tragedia nowożytna ukazująca upadek Troi jako przestrogę polityczną dla Rzeczypospolitej: prywata i przekupstwo niszczą państwo.',
    fullSummary:
      'Posłowie greccy przybywają do Troi z żądaniem zwrotu Heleny porwanej przez Aleksandra (Parysa). Rozsądny Antenor domaga się oddania kobiety dla dobra pokoju, ale przekupna rada trojańska ulega namowom Parysa i głosuje przeciwko. Kasandra przepowiada zagładę miasta, a pierwsza grecka wyprawa zwiastuje nieuchronną wojnę. Kochanowski wykorzystuje kostium antyczny do surowej oceny wad szlacheckiej demokracji.',
    motifs: ['Odpowiedzialność za państwo', 'Prywata vs dobro wspólne', 'Kostium historyczny', 'Proroctwo i przestroga'],
    characters: [
      { name: 'Antenor', role: 'Uosobienie prawego obywatela i mądrego polityka.' },
      { name: 'Aleksander (Parys)', role: 'Egoistyczny syn króla, stawiający własną namiętność ponad los kraju.' },
      { name: 'Priam', role: 'Słaby władca, niepotrafiący przeciwstawić się nieodpowiedzialnej radzie.' },
      { name: 'Kasandra', role: 'Wieszczka, której prawdziwe ostrzeżenia są ignorowane.' },
    ],
    examContexts: [
      'Pieśń chóru „Wy, którzy pospolitą rzeczą władacie” jako uniwersalny manifest etyki władzy.',
      'Porównanie krytyki Polski w „Odprawie” z „Weselem” i „Satyrami” Krasickiego.',
    ],
  },

  // ================= LO: BAROK =================
  {
    id: 'lo-makbet',
    epochId: 'lo-barok',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Makbet',
    author: 'William Szekspir',
    genre: 'Tragedia szekspirowska',
    shortSummary:
      'Studium żądzy władzy i zbrodni: dzielny wódz po przepowiedni wiedźm i namowach żony morduje króla Dunkana, stając się samotnym tyranem.',
    fullSummary:
      'Makbet i Banko wracają ze zwycięskiej bitwy i spotykają trzy czarownice, które zapowiadają Makbetowi koronę Szkocji. Podsycany przez ambitną Lady Makbet bohater zabija w swym zamku króla Dunkana. Pierwsza zbrodnia uruchamia lawinę kolejnych: ginie Banko, a później żona i dzieci Makdufa. Lady Makbet popada w obłęd i umiera, zaś opętany pychą Makbet ufa dwuznacznym wróżbom i ginie z ręki Makdufa — zrodzonego przez cesarskie cięcie.',
    motifs: ['Żądza władzy i zbrodnia', 'Wyrzuty sumienia i obłęd', 'Los vs wolna wola', 'Motyw krwi'],
    characters: [
      { name: 'Makbet', role: 'Od lojalnego rycerza do okrutnego tyrana i nihilisty („życie to powieść idioty”).' },
      { name: 'Lady Makbet', role: 'Katalizatorka zbrodni, później zniszczona przez poczucie winy.' },
      { name: 'Banko', role: 'Kontrast dla Makbeta — uczciwy rycerz opierający się pokusie.' },
      { name: 'Makduf', role: 'Prawy szlachcic, narzędzie sprawiedliwości i pomsty.' },
    ],
    examContexts: [
      'Cechy dramatu szekspirowskiego: zerwanie z zasadą trzech jedności, sceny zbiorowe i fantastyczne, dynamika postaci.',
      'Problem odpowiedzialności moralnej za zło — rola wiedźm nie zdejmuje winy z Makbeta.',
    ],
  },
  {
    id: 'lo-skapiec',
    epochId: 'lo-barok',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Skąpiec',
    author: 'Molier',
    genre: 'Komedia charakterów',
    shortSummary:
      'Harpagon kocha zakopaną w ogrodzie szkatułkę bardziej niż własne dzieci, wywołując serię zabawnych i gorzkich intryg rodzinnych.',
    fullSummary:
      'Zamożny wdowiec Harpagon podporządkowuje całe życie gromadzeniu pieniędzy. Próbuje wydać córkę Elizę za bogatego starca Anzelma bez posagu, a sam chce poślubić młodą Mariannę — ukochaną własnego syna Kleanta. Intryga służącego Strzałki, który wykrada szkatułkę ze złotem, doprowadza Harpagona do histerii i słynnego monologu o kradzieży. Wszystko kończy się szczęśliwym zbiegiem okoliczności dla młodych, podczas gdy Harpagon zostaje sam ze swoją szkatułką.',
    motifs: ['Namiętność i obsesja pieniądza', 'Konflikt pokoleń', 'Komizm charakterów i sytuacji'],
    characters: [
      { name: 'Harpagon', role: 'Uosobienie chorobliwego skąpstwa; ważniejszy od rodziny jest majątek.' },
      { name: 'Kleant', role: 'Syn Harpagona, zakochany w Mariannie, buntuje się przeciw chciwości ojca.' },
      { name: 'Eliza', role: 'Córka Harpagona, walczy o prawo do małżeństwa z Walerym.' },
    ],
    examContexts: [
      'Typy komizmu w „Skąpcu” (charakterów, sytuacji, słowny).',
      'Klasycystyczne zasady kompozycyjne Moliera połączone z psychologicznym studium wady.',
    ],
  },

  // ================= LO: OŚWIECENIE =================
  {
    id: 'lo-satyry',
    epochId: 'lo-oswiecenie',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Satyry (wybór)',
    author: 'Ignacy Krasicki',
    genre: 'Satyra oświeceniowa',
    shortSummary:
      'Błyskotliwa krytyka wad XVIII-wiecznego społeczeństwa: pijaństwa, bezmyślnego naśladowania mody, hipokryzji i pochlebstwa — zawsze z ironią i dystansem.',
    fullSummary:
      'Satyry Krasickiego (np. „Do króla”, „Świat zepsuty”, „Pijaństwo”, „Żona modna”) ukazują bezlitośnie, jak prywatne wady obywateli prowadzą do kryzysu państwa. Poeta unika wskazania konkretnych nazwisk — krytykuje typy ludzkie i postawy. Najbardziej finezyjnym utworem jest „Do króla”, w którym pozornie ganiąc Stanisława Augusta Poniatowskiego argumentami konserwatystów, w rzeczywistości go chwali i ośmiesza zacofaną szlachtę.',
    motifs: ['Krytyka wad społecznych', 'Ironia i przewrotna pochwała', 'Zderzenie tradycji z modą'],
    characters: [
      { name: 'Żona modna', role: 'Karykatura bezkrytycznej fascynacji francuską modą i rozrzutnością.' },
      { name: 'Pan Piotr', role: 'Ziemianin żeniący się dla posagu i płacący za to ruiną majątku.' },
    ],
    examContexts: [
      'Mechanizm ironii w satyrze „Do króla” — dlaczego to pochwała w masce nagany.',
      'Dydaktyczna rola literatury oświecenia („uczyć i bawić”).',
    ],
  },

  // ================= LO: ROMANTYZM =================
  {
    id: 'lo-dziady-3',
    epochId: 'lo-romantyzm',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Dziady cz. III',
    author: 'Adam Mickiewicz',
    genre: 'Dramat romantyczny',
    shortSummary:
      'Przemiana Gustawa w Konrada, bluźniercza Wielka Improwizacja, widzenie księdza Piotra i wstrząsający obraz martyrologii polskiej młodzieży pod zaborami.',
    fullSummary:
      'Utwór powstał w Dreźnie po klęsce powstania listopadowego. W celi wileńskiego klasztoru bazylianów więzieni są polscy filomaci; Gustaw odradza się jako Konrad — bojownik o naród. W Wielkiej Improwizacji rzuca wyzwanie Bogu, żądając „rządu dusz”. Przed potępieniem ratują go modlitwy księdza Piotra i Ewy. W dalszych scenach widzimy salon warszawski (podział społeczeństwa na „lawę” i salonową skorupę), bal u Senatora Nowosilcowa i epicki „Ustęp” poświęcony Rosji carskiej.',
    motifs: ['Prometeizm i bunt', 'Mesjanizm narodowy', 'Martyrologia młodzieży', 'Sen i widzenie'],
    characters: [
      { name: 'Konrad', role: 'Romantyczny indywidualista i poeta, który bierze na siebie cierpienie milionów.' },
      { name: 'Ksiądz Piotr', role: 'Pokorny bernardyn; otrzymuje proroczą wizję Polski jako Chrystusa narodów.' },
      { name: 'Senator Nowosilcow', role: 'Symbol carskiego terroru, okrucieństwa i demoralizacji.' },
      { name: 'Pani Rollison', role: 'Zrozpaczona matka więzionego Jana; uosobienie cierpienia.' },
    ],
    examContexts: [
      'Cechy dramatu romantycznego: otwarta kompozycja, synkretyzm rodzajowy, pomieszanie sacrum i profanum.',
      'Konfrontacja postaw: pycha Konrada vs pokora księdza Piotra.',
    ],
  },
  {
    id: 'lo-kordian',
    epochId: 'lo-romantyzm',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Kordian',
    author: 'Juliusz Słowacki',
    genre: 'Dramat romantyczny',
    shortSummary:
      'Podróż młodego romantyka przez Europę, monolog na Mont Blanc i nieudany zamach na cara — polemika Słowackiego z mitem mesjanizmu.',
    fullSummary:
      'Piętnastoletni Kordian przeżywa „jaskółczy niepokój” i zawód miłosny wobec Laury. Po nieudanym samobójstwie podróżuje po Europie, gdzie kolejno traci złudzenia co do pieniądza (Londyn), miłości (Włochy) i poparcia papieża (Watykan). Na szczycie Mont Blanc przeżywa przemianę i ogłasza ideę winkelriedyzmu („Polska Winkelriedem narodów”). W Warszawie próbuje sam zabić cara Mikołaja I, jednak przed sypialnią władcy pokonują go Strach i Imaginacja. Trafia do szpitala wariatów i przed pluton egzekucyjny (otwarty finał).',
    motifs: ['Winkelriedyzm', 'Podróż inicjacyjna i rozczarowanie', 'Samotny czyn vs bezradność', 'Polemika z Mickiewiczem'],
    characters: [
      { name: 'Kordian', role: 'Wrażliwy i rozdarty bohater romantyczny; dojrzewa do czynu, lecz słabnie psychicznie.' },
      { name: 'Prezes', role: 'Konserwatysta sprzeciwiający się carobójstwu w imię honoru.' },
      { name: 'Podchorąży', role: 'Zwolennik radykalnego działania i zamachu.' },
      { name: 'Doktor', role: 'Szatański sceptyk w szpitalu dla obłąkanych podważający sens ofiary.' },
    ],
    examContexts: [
      'Porównanie monologu na Mont Blanc z Wielką Improwizacją Konrada.',
      'Mesjanizm bierny vs winkelriedyzm aktywny jako dwa modele walki o wolność.',
    ],
  },
  {
    id: 'lo-nie-boska',
    epochId: 'lo-romantyzm',
    level: 'lo',
    scope: 'rozszerzony',
    title: 'Nie-Boska komedia',
    author: 'Zygmunt Krasiński',
    genre: 'Dramat romantyczny (metafizyczny)',
    shortSummary:
      'Dramat o rodzinnym dramacie poety i apokaliptycznym starciu arystokracji z rewolucyjnym obozem ludu pod wodzą Pankracego.',
    fullSummary:
      'W pierwszej części Hrabia Henryk — niezdolny do zwykłej miłości — goni za złudną Dziewicą-Poezją, niszcząc swoją żonę Marię i sprowadzając nieszczęście na syna Orcia. W części drugiej staje się obrońcą starego świata arystokracji w Okopach Świętej Trójcy. Naprzeciw staje przywódca zbuntowanego tłumu, racjonalista Pankracy. Mimo zwycięstwa rewolucji obaj przywódcy przegrywają — Henryk rzuca się w przepaść, a Pankracy umiera na widok Chrystusa („Galilaee, vicisti!”).',
    motifs: ['Rewolucja i historia', 'Poeta przeklęty', 'Konflikt klasowy', 'Opatrzność'],
    characters: [
      { name: 'Hrabia Henryk', role: 'Słaby w życiu prywatnym, heroiczny i tragiczny obrońca tradycji.' },
      { name: 'Pankracy', role: 'Zimny pragmatyk i przywódca rewolucji, któremu brakuje pozytywnej wizji.' },
      { name: 'Orcio', role: 'Niewidomy, obdarzony darem poetyckim syn Henryka i Marii.' },
    ],
    examContexts: [
      'Katastroficzna wizja rewolucji jako zderzenia dwóch niesprawiedliwych porządków.',
      'Krytyka romantycznej pozy poetyckiej oderwanej od codziennej odpowiedzialności.',
    ],
  },

  // ================= LO: POZYTYWIZM =================
  {
    id: 'lo-lalka',
    epochId: 'lo-pozytywizm',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Lalka',
    author: 'Bolesław Prus',
    genre: 'Powieść realistyczna',
    shortSummary:
      'Panorama Warszawy końca XIX wieku oraz dzieje Stanisława Wokulskiego — człowieka zawieszonego między romantyczną miłością do Izabeli Łęckiej a pozytywistycznym działaniem.',
    fullSummary:
      'Stanisław Wokulski, były powstaniec i przedsiębiorczy kupiec, powraca z majątkiem zdobytym w Bułgarii, aby zdobyć arystokratkę Izabelę Łęcką. Równolegle widzimy Polskę oczami starego subiekta Ignacego Rzeckiego (wiernego ideom napoleońskim) oraz przez pryzmat biedoty Powiśla, kupiectwa i dekadenckiej arystokracji. Gdy w pociągu do Krakowa Wokulski podsłuchuje romans Izabeli ze Starskim, jego idealistyczny świat rozpada się. Powieść zamyka otwarty finał i tajemniczy napis „Non omnis moriar” w Zasławku.',
    motifs: ['Idealizm i rozczarowanie', 'Miasto (Warszawa)', 'Miłość niespełniona', 'Konflikt pokoleń i klas', 'Teatrum mundi'],
    characters: [
      { name: 'Stanisław Wokulski', role: 'Romantyk i pozytywista jednocześnie; wybitny, lecz samotny.' },
      { name: 'Izabela Łęcka', role: 'Piękna, lecz powierzchowna arystokratka zamknięta w konwenansach.' },
      { name: 'Ignacy Rzecki', role: 'Lojalny subiekt, idealista wierny Napoleonowi i staremu porządkowi.' },
      { name: 'Julian Ochocki', role: 'Młody naukowiec-wizjoner marzący o machinie latającej.' },
    ],
    examContexts: [
      'Dwa plany narracji: trzecioosobowy narrator obiektywny oraz pierwszoosobowy „Pamiętnik starego subiekta”.',
      'Trzy pokolenia idealistów (Rzecki — polityczny, Wokulski — miłości/nauki, Ochocki — nauki).',
      'Warszawa jako przestrzeń symboliczna (Powązki, Powiśle, Krakowskie Przedmieście, Łazienki).',
    ],
  },
  {
    id: 'lo-potop',
    epochId: 'lo-pozytywizm',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Potop',
    author: 'Henryk Sienkiewicz',
    genre: 'Powieść historyczna',
    shortSummary:
      'Epicka opowieść o najeździe szwedzkim i głębokiej przemianie moralnej Andrzeja Kmicica: od warchoła i zdrajcy po niezłomnego obrońcę ojczyzny.',
    fullSummary:
      'Akcja rozgrywa się w latach 1655–1657. Młody chorąży orszański Andrzej Kmicic początkowo popełnia błędy — hula z kompanią, pali Wołmontowicze i nieświadomie przysięga wierność zdrajcy Januszowi Radziwiłłowi. Gdy pojmuje swój błąd, przyjmuje nazwisko Babinicz, broni Jasnej Góry, ratuje króla Jana Kazimierza w wąwozie i walczy pod sztandarem Stefana Czarnieckiego. Po rehabilitacji zyskuje przebaczenie i rękę Oleńki Billewiczówny.',
    motifs: ['Przemiana moralna bohatera', 'Patriotyzm i zdrada', 'Wina i odkupienie', 'Ku pokrzepieniu serc'],
    characters: [
      { name: 'Andrzej Kmicic (Babinicz)', role: 'Dynamiczny bohater przechodzący drogę od pychy do pokory i służby.' },
      { name: 'Aleksandra Billewiczówna', role: 'Moralny kompas Kmicica; stanowcza i wierna Polsce.' },
      { name: 'Janusz Radziwiłł', role: 'Magnat stawiający prywatne ambicje ponad dobro Rzeczypospolitej.' },
      { name: 'Onufry Zagłoba', role: 'Dowcipny i sprytny szlachcic, uosobienie polskiego humoru.' },
    ],
    examContexts: [
      'Funkcja powieści „ku pokrzepieniu serc” w dobie zaborów i rusyfikacji.',
      'Kmicic jako bohater dynamiczny — porównanie z Jackiem Soplicą z „Pana Tadeusza”.',
    ],
  },

  // ================= LO: MŁODA POLSKA =================
  {
    id: 'lo-wesele',
    epochId: 'lo-mloda-polska',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Wesele',
    author: 'Stanisław Wyspiański',
    genre: 'Dramat symboliczny (neoromantyczny)',
    shortSummary:
      'Podczas bronowickiego wesela inteligenta z chłopką zjawiają się widma narodowych mitów, a nieudana próba powstania kończy się chocholim tańcem niemocy.',
    fullSummary:
      'Dramat składa się z trzech aktów: realistycznej rozmowy gości weselnych (Akt I), przyjścia zjaw — osób dramatu odzwierciedlających lęki i marzenia bohaterów (Akt II) oraz bezsilnego oczekiwania na świt i finałowego tańca pod muzykę Chochoła (Akt III). Wyspiański bezlitośnie diagnozuje rozdźwięk między inteligenckimi marzeniami a realnym doświadczeniem chłopów, gubiąc przez Jaśka symboliczny złoty róg.',
    motifs: ['Mit narodowy i rozrachunek', 'Chłopomania', 'Sen i uśpienie narodu', 'Symbole (róg, czapka, sznur)'],
    characters: [
      { name: 'Pan Młody', role: 'Inteligent zafascynowany powierzchownie wsią i folklorem.' },
      { name: 'Gospodarz', role: 'Otrzymuje od Wernyhory złoty róg, lecz go przekazuje dalej i zasypia.' },
      { name: 'Stańczyk', role: 'Widmo Dziennikarza; gorzki wyrzut narodowego sumienia.' },
      { name: 'Wernyhora', role: 'Symbolizuje czyn zbrojny i nadzieję na zjednoczenie warstw.' },
      { name: 'Chochoł', role: 'Symbol marazmu, uśpienia, ale i ukrytej siły pod słomianą okrywą.' },
    ],
    examContexts: [
      'Rozróżnienie gości realistycznych i „osób dramatu” (zjaw) oraz znaczenia rekwizytów symbolicznych.',
      'Diagnoza społeczeństwa: dlaczego powstanie w „Weselu” nie mogło wybuchnąć.',
    ],
  },

  // ================= LO: DWUDZIESTOLECIE =================
  {
    id: 'lo-przedwiosnie',
    epochId: 'lo-dwudziestolecie',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Przedwiośnie',
    author: 'Stefan Żeromski',
    genre: 'Powieść psychologiczno-społeczna',
    shortSummary:
      'Dorastanie Cezarego Baryki od rewolucji w Baku przez mit szklanych domów po rozczarowanie realiami młodej Polski lat dwudziestych.',
    fullSummary:
      'Powieść śledzi losy Cezarego Baryki w trzech przestrzeniach: zamożnym i ogarniętym rewolucją Baku (gdzie młodzieniec początkowo ulega ideałom buntu, potem traci matkę), idyllicznej Nawłoci (pełnej dworskich zabaw, lecz nieczułej na biedę wsi) oraz w Warszawie, gdzie ściera się z propozycjami Szymona Gajowca (ewolucyjne reformy) i Antoniego Lulka (radykalna rewolucja). Finałowy marsz na Belweder pozostawia otwarte pytanie o przyszłość kraju.',
    motifs: ['Szklane domy (mit i rzeczywistość)', 'Dojrzewanie i rozczarowanie', 'Dwie drogi dla Polski', 'Dwór polski'],
    characters: [
      { name: 'Cezary Baryka', role: 'Młody idealista szukający własnej drogi i miejsca w odrodzonej ojczyźnie.' },
      { name: 'Seweryn Baryka', role: 'Ojciec Cezarego; autor utopijnej opowieści o szklanych domach.' },
      { name: 'Szymon Gajowiec', role: 'Minister, rzecznik spokojnej pracy organicznej i reform.' },
      { name: 'Antoni Lulek', role: 'Ideolog komunizmu, krytykujący burżuazyjną Polskę.' },
    ],
    examContexts: [
      'Zestawienie mitu szklanych domów z obrazem Chłodka i nędzy chłopskiej.',
      'Dlaczego zakończenie powieści ma charakter otwartej przestrogi.',
    ],
  },
  {
    id: 'lo-ferdydurke',
    epochId: 'lo-dwudziestolecie',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Ferdydurke',
    author: 'Witold Gombrowicz',
    genre: 'Powieść groteskowa',
    shortSummary:
      'Trzydziestoletni Józio zostaje „upupiony” przez profesora Pimkę i rzucony w trzy środowiska (szkołę, stancję Młodziaków, dwór w Bolimowie), by obnażyć władzę Formy.',
    fullSummary:
      'Gombrowicz pokazuje, że człowiek nigdy nie jest w pełni autentyczny — inni ludzie zawsze narzucają mu rolę („gębę” i „pupę”). W szkole Józio obserwuje pojedynek na miny między Syfonem a Miętusem; na stancji Młodziaków demaskuje sztuczną nowoczesność „pensjonarki”; na dworze ciotki Hurleckiej widzi skostniały konwenans szlachecki. Jedyną chwilową obroną okazuje się ucieczka, lecz przed Formą nie ma ostatecznego schronienia.',
    motifs: ['Forma i gęba', 'Upupienie', 'Groteska i absurd', 'Walka o autentyczność'],
    characters: [
      { name: 'Józio Kowalski', role: 'Narrator i bohater; trzydziestolatek cofnięty do roli ucznia.' },
      { name: 'Profesor Pimko', role: 'Alegoria skostniałego systemu edukacji narzucającego gotowe formuły.' },
      { name: 'Młodziakowie', role: 'Satyrą na powierzchowną nowoczesność i mieszczański snobizm.' },
    ],
    examContexts: [
      'Znaczenie neologizmów: gęba, pupa, łydka, kupa — i ich aktualność we współczesnej kulturze.',
      'Groteska jako narzędzie demaskacji fałszu w szkole i społeczeństwie.',
    ],
  },
  {
    id: 'lo-sklepy-cynamonowe',
    epochId: 'lo-dwudziestolecie',
    level: 'lo',
    scope: 'rozszerzony',
    title: 'Sklepy cynamonowe',
    author: 'Bruno Schulz',
    genre: 'Cykl opowiadań poetyckich',
    shortSummary:
      'Oniryczna, mityczna wizja prowincjonalnego miasteczka (Drohobycza) oraz niezwykłego Ojca — demiurga walczącego z szarą materią codzienności.',
    fullSummary:
      'Narrator Józef przywołuje świat dzieciństwa jako przestrzeń magiczną, w której czas ulega rozciągnięciu (trzynasty miesiąc), a zwykłe zakupy zmieniają się w labiryntową wyprawę. Główną postacią jest ekscentryczny Ojciec Jakub — prorok, eksperymentator i autor „Traktatu o manekinach”, któremu przeciwstawia się przyziemna służąca Adela.',
    motifs: ['Mitologizacja dzieciństwa', 'Oniryzm i labirynt', 'Ojciec-demiurg', 'Poetyzacja prozy'],
    characters: [
      { name: 'Józef', role: 'Narrator-dziecko postrzegający świat poprzez bujną wyobraźnię.' },
      { name: 'Jakub (Ojciec)', role: 'Kupiec bławatny i filozof materii, uosobienie twórczej pasji.' },
      { name: 'Adela', role: 'Trzeźwa, praktyczna służąca sprowadzająca ojca na ziemię.' },
    ],
    examContexts: [
      'Kreacjonizm językowy i bogata metaforyka (synestezja, animizacja) w prozie Schulza.',
      'Porównanie przestrzeni domu i miasta z „Lalką” lub „Ferdydurke”.',
    ],
  },

  // ================= LO: WOJNA I OKUPACJA =================
  {
    id: 'lo-inny-swiat',
    epochId: 'lo-wojna',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Inny świat',
    author: 'Gustaw Herling-Grudziński',
    genre: 'Powieść dokumentalna (literatura łagrowa)',
    shortSummary:
      'Wstrząsające świadectwo półtorarocznego pobytu w sowieckim łagrze w Jercewie — analiza systemu totalitarnego niszczącego ludzką godność.',
    fullSummary:
      'Autor opisuje codzienne życie więźniów łagru pod Archangielskiem: morderczą pracę w lesie, głód, podział na grupy („urków”, politycznych, „dochodzących”), donosicielstwo i samotność. Jednocześnie ukazuje chwile, w których udaje się ocalić człowieczeństwo (wspólny wieczór przy „Zapiskach z Martwego domu” Dostojewskiego, solidarność w bólu). Epilog w Rzymie stawia gorzkie pytanie, czy w normalnym świecie można sądzić człowieka złamanego przez obóz.',
    motifs: ['System totalitarny', 'Ocalenie godności', 'Samotność i solidarność', 'Dwa systemy wartości'],
    characters: [
      { name: 'Gustaw (narrator)', role: 'Świadek i uczestnik; zachowuje etyczną wrażliwość dzięki pamięci o wartościach.' },
      { name: 'Kostylew', role: 'Młody Rosjanin, który przypala rękę, by nie pracować dla oprawców.' },
      { name: 'Natalia Lwowna', role: 'Więźniarka odnajdująca nadzieję w literaturze Dostojewskiego.' },
    ],
    examContexts: [
      'Motto z Dostojewskiego i przesłanie: „człowiek jest ludzki w ludzkich warunkach”.',
      'Zestawienie doświadczenia totalitaryzmu z „Rokiem 1984” Orwella.',
    ],
  },
  {
    id: 'lo-zdazyc',
    epochId: 'lo-wojna',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Zdążyć przed Panem Bogiem',
    author: 'Hanna Krall',
    genre: 'Wywiad-rzeka / reportaż',
    shortSummary:
      'Rozmowa z Markiem Edelmanem, ostatnim żyjącym przywódcą powstania w getcie warszawskim — demitologizacja heroizmu i apologia ratowania życia.',
    fullSummary:
      'Książka łączy wspomnienia z getta (Selekcja na Umschlagplatzu, głód, decyzja o powstaniu jako wyborze godnej śmierci) z powojenną pracą Marka Edelmana jako kardiochirurga w Łodzi. Obie rzeczywistości spaja wyścig ze śmiercią — tytułowe „zdążenie przed Panem Bogiem”, by ocalić choć jedno istnienie. Oszczędny, rzeczowy język Edelmana kontrastuje z patetycznym wyobrażeniem o wojnie.',
    motifs: ['Godna śmierć', 'Antypatos', 'Ratowanie pojedynczego życia', 'Pamięć o Zagładzie'],
    characters: [
      { name: 'Marek Edelman', role: 'Goniec szpitalny, dowódca ŻOB, później kardiochirurg — pragmatyk i humanista.' },
      { name: 'Mordechaj Anielewicz', role: 'Pierwszy przywódca powstania w getcie warszawskim.' },
    ],
    examContexts: [
      'Podwójny sens tytułu i paralelizm wojny z salą operacyjną.',
      'Dlaczego Edelman mówi: „nie było ważne, jak umierać — ale by się nie poddawać”.',
    ],
  },

  // ================= LO: WSPÓŁCZESNOŚĆ =================
  {
    id: 'lo-tango',
    epochId: 'lo-wspolczesnosc',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Tango',
    author: 'Sławomir Mrożek',
    genre: 'Dramat groteskowy',
    shortSummary:
      'W domu bez żadnych norm i zasad młody Artur próbuje przywrócić tradycję i porządek — lecz nieświadomie otwiera drogę brutalnej sile Edka.',
    fullSummary:
      'Rodzina Stomila i Eleonory to byli buntownicy awangardy, którzy zniszczyli wszystkie reguły obyczajowe i rodzinne. Ich syn Artur buntuje się przeciw chaosowi i pragnie zorganizować klasyczny ślub z Alą, by odbudować dawną hierarchię. Gdy zauważa, że forma bez idei nie wystarcza, szuka wielkiej idei — i znajduje ją w czystej, nagiej władzy. Wtedy prymitywny Edek zabija Artura i tańczy finałowe tango „La Cumparsita” z wujem Eugeniuszem.',
    motifs: ['Konflikt pokoleń odwrócony', 'Bunt i chaos', 'Narodziny tyranii', 'Groteska'],
    characters: [
      { name: 'Artur', role: 'Młody idealista marzący o porządku; przegrywa z pragmatyczną przemocą.' },
      { name: 'Edek', role: 'Symbol prymitywnej siły, która przejmuje władzę po upadku autorytetów.' },
      { name: 'Stomil', role: 'Ojciec-artysta, zwolennik nieustannego eksperymentu bez granic.' },
    ],
    examContexts: [
      'Odwrócenie schematu konfliktu pokoleń: to syn jest konserwatystą, a rodzice — awangardystami.',
      'Nawiązania do „Hamleta”, „Wesela” i „Ferdydurke” (problem formy).',
    ],
  },
  {
    id: 'lo-rok-1984',
    epochId: 'lo-wspolczesnosc',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Rok 1984',
    author: 'George Orwell',
    genre: 'Powieść antyutopijna (dystopia)',
    shortSummary:
      'Winston Smith buntuje się przeciw totalitarnemu systemowi Wielkiego Brata, nowomowie i dwójmyśleniu — lecz machina manipulacji okazuje się bezwzględna.',
    fullSummary:
      'W Oceanii rządzonej przez Partię przeszłość jest nieustannie fałszowana w Ministerstwie Prawdy, a myśli obywateli nadzoruje Policja Myśli przez teleekrany. Winston zaczyna pisać tajny pamiętnik i przeżywa zakazaną miłość z Julią. Nawiązuje kontakt z O’Brienem, wierząc, że należy on do podziemia — jednak ten okazuje się wysokim funkcjonariuszem Partii. W pokoju 101 Winston zostaje złamany psychicznie i zaczyna „kochać Wielkiego Brata”.',
    motifs: ['Totalitaryzm i inwigilacja', 'Manipulacja językiem (nowomowa)', 'Zniewolenie jednostki', 'Fałszowanie historii'],
    characters: [
      { name: 'Winston Smith', role: 'Urzędnik fałszujący dokumenty; buntownik próbujący zachować niezależność myśli.' },
      { name: 'Julia', role: 'Pragmatyczna buntowniczka szukająca wolności w życiu prywatnym.' },
      { name: 'O’Brien', role: 'Chłodny ideolog i oprawca systemu totalitarnego.' },
    ],
    examContexts: [
      'Mechanizmy nowomowy, dwójmyślenia i paradoksalnych haseł („Wojna to pokój”).',
      'Uniwersalna przestroga przed manipulacją informacją i utratą prywatności.',
    ],
  },
  {
    id: 'lo-dzuma',
    epochId: 'lo-wspolczesnosc',
    level: 'lo',
    scope: 'podstawowy',
    title: 'Dżuma',
    author: 'Albert Camus',
    genre: 'Powieść-parabola',
    shortSummary:
      'W zamkniętym przez epidemię Oranie doktor Rieux i jego przyjaciele podejmują codzienny, nieefektowny, lecz niezłomny opór wobec zła i bezsensownego cierpienia.',
    fullSummary:
      'Odizolowane od świata algierskie miasto Oran zmaga się z epidemią dżumy. W obliczu śmierci mieszkańcy przyjmują różne postawy: od paniki i egoizmu, przez bierną wiarę ojca Paneloux, po świadome zaangażowanie (doktor Rieux, Jean Tarrou, Joseph Grand, dziennikarz Rambert rezygnujący z ucieczki). Mimo że zaraza mija, Rieux przypomina, iż bakcyl dżumy nigdy nie umiera i człowiek musi zawsze czuwać.',
    motifs: ['Parabola zła (wojna/totalitaryzm)', 'Postawy wobec cierpienia', 'Solidarność i obowiązek', 'Heroizm codzienności'],
    characters: [
      { name: 'Doktor Bernard Rieux', role: 'Kronikarz i lekarz; wierzy w uczciwe wykonywanie swojego zawodu.' },
      { name: 'Jean Tarrou', role: 'Poszukuje ideału „świętego bez Boga” — życia, które nikomu nie szkodzi.' },
      { name: 'Raymond Rambert', role: 'Dziennikarz wybierający ostatecznie solidarność z mieszkańcami.' },
      { name: 'Ojciec Paneloux', role: 'Kaznodzieja przechodzący od surowej teologii kary do współczucia.' },
    ],
    examContexts: [
      'Powieść-parabola: dosłowna epidemia jako metafora wojny, totalitaryzmu i wszelkiego zła.',
      'Koncepcja „cichego heroizmu” i buntu przeciw absurdowi losu.',
    ],
  },

];
