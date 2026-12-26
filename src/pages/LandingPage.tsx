import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export function LandingPage() {
  const { isAuthenticated, openLoginDialog, switchDemoUser } = usePlatform();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderLevel, setSenderLevel] = useState<'lo-p' | 'lo-r' | 'sp'>('lo-p');
  const [senderMsg, setSenderMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Polski z Klasą — Korepetycje z języka polskiego (SP i LO)';
  }, []);

  const handleContact = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setSenderName('');
    setSenderEmail('');
    setSenderMsg('');
  };

  return (
    <div className="space-y-16 pb-6">
      {/* Hero */}
      <section className="border-b border-line bg-gradient-to-b from-paper-strong/70 to-paper">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-20">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-burgundy/30 bg-burgundy-soft px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-burgundy-dark">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              <span>Szkoła średnia (podstawa / rozszerzenie) &amp; SP (E8)</span>
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Korepetycje z języka polskiego, które porządkują wiedzę i dodają pewności
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Jedno miejsce na wszystkie epoki literackie, streszczenia lektur, gramatykę,
              indywidualne materiały od korepetytora oraz krótkie powtórki w stylu Duolingo.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isAuthenticated ? (
                <Link
                  to="/katalog"
                  className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-burgundy-dark"
                >
                  <span>Przejdź do katalogu</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={openLoginDialog}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-burgundy-dark"
                  >
                    <span>Zaloguj się / Wypróbuj konto</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void switchDemoUser('student-a')}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-paper-strong"
                  >
                    <span>Podgląd jako Uczeń A (LO)</span>
                  </button>
                </>
              )}
              <a
                href="#kontakt"
                className="inline-flex min-h-12 items-center gap-1.5 px-3 py-2 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-burgundy"
              >
                Kontakt do korepetytora
              </a>
            </div>
          </div>

          {/* Karta podglądu platformy */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <p className="font-display text-lg font-bold text-ink">Co znajdziesz w środku?</p>
                <span className="rounded-full bg-sage-soft px-2.5 py-1 text-xs font-bold text-sage-dark">
                  Wersja demo
                </span>
              </div>

              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-burgundy-soft text-burgundy">
                    <BookMarked className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">11 epok LO + 5 działów SP</p>
                    <p className="text-ink-muted">
                      Lista lektur z rozwijanym skrótem oraz dedykowaną podstroną każdej pozycji.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-soft text-amber-demo">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">Indywidualny dostęp do plików</p>
                    <p className="text-ink-muted">
                      Uczeń widzi katalog, ale pobiera materiały dopiero po przyznaniu dostępu przez korepetytora.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">Powtórki w stylu Duolingo</p>
                    <p className="text-ink-muted">
                      Wybór, luki i poprawa błędów z natychmiastowym wyjaśnieniem oraz powtórką pomyłek.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="rounded-xl border border-line bg-paper p-3.5 text-xs text-ink-muted">
                Przełączaj role jednym kliknięciem na bursztynowym pasku u góry ekranu:{' '}
                <strong className="text-ink">Gość, Uczeń A, Uczeń B, Korepetytor, Admin</strong>.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zakres zajęć: LO i SP */}
      <section aria-labelledby="zakres-heading" className="mx-auto max-w-7xl px-4">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-burgundy">Zakres nauki</p>
          <h2 id="zakres-heading" className="font-display text-3xl font-bold text-ink">
            Program dopasowany do etapu edukacyjnego
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between gap-5 rounded-3xl border border-line bg-surface p-7 shadow-xs">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-burgundy-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-burgundy-dark">
                Główny obszar · LO / Technikum
              </span>
              <h3 className="font-display text-2xl font-bold text-ink">
                Szkoła średnia i matura (podstawa + rozszerzenie)
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Pełny przegląd wszystkich 11 epok literackich od Starożytności po Współczesność.
                Wydzielone materiały i quizy dla poziomu podstawowego oraz rozszerzonego (np. Król
                Edyp, Boska Komedia, Nie-Boska komedia, Sklepy cynamonowe, retoryka i erystyka).
              </p>
              <ul className="space-y-1.5 pt-1 text-sm text-ink">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Struktura rozprawki i notatki syntetyzujące</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Gramatyka, stylistyka i kultura języka</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Przygotowanie do matury ustnej i pisemnej</span>
                </li>
              </ul>
            </div>
            <Link
              to="/katalog?poziom=lo"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90"
            >
              <span>Zobacz epoki i lektury LO</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="flex flex-col justify-between gap-5 rounded-3xl border border-line bg-surface p-7 shadow-xs">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-sage-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-sage-dark">
                Klasy 4–8 · Egzamin ósmoklasisty
              </span>
              <h3 className="font-display text-2xl font-bold text-ink">
                Szkoła podstawowa (SP)
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Przystępne opracowania kanonu lektur obowiązkowych (od Mitologii i Bajek, przez
                Dziady cz. II, Balladynę, Pana Tadeusza i Zemstę, po Kamienie na szaniec i Małego
                Księcia) wraz z działem gramatyki i ortografii.
              </p>
              <ul className="space-y-1.5 pt-1 text-sm text-ink">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Wypracowania: rozprawka, opowiadanie, ogłoszenie</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Części mowy, zdanie złożone, słowotwórstwo</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Krótkie, motywujące sesje powtórkowe</span>
                </li>
              </ul>
            </div>
            <Link
              to="/katalog?poziom=sp"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper-strong"
            >
              <span>Zobacz lektury i działy SP</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      {/* Jak działa platforma */}
      <section aria-labelledby="jak-dziala-heading" className="mx-auto max-w-7xl px-4">
        <h2 id="jak-dziala-heading" className="mb-6 font-display text-3xl font-bold text-ink">
          Jak korzystać z platformy?
        </h2>
        <ol className="grid gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Wybierz poziom i temat',
              desc: 'Przejdź do katalogu LO lub SP. Wybierz epokę literacką lub dział gramatyki i rozwiń szybkie streszczenie.',
            },
            {
              step: '02',
              title: 'Odbierz swoje materiały',
              desc: 'Po zalogowaniu widzisz status dostępu przy każdym pliku. Gdy materiał jest zablokowany, wyślij prośbę jednym kliknięciem.',
            },
            {
              step: '03',
              title: 'Utrwal wiedzę w quizie',
              desc: 'Każda lektura i dział gramatyki ma przypięty moduł powtórek z wyborem, lukami, poprawą błędów i pętlą powtórkową.',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="rounded-2xl border border-line bg-surface p-6 shadow-xs"
            >
              <span className="font-display text-3xl font-bold text-burgundy/40">{item.step}</span>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Kontakt do korepetytora */}
      <section id="kontakt" aria-labelledby="kontakt-heading" className="mx-auto max-w-7xl px-4">
        <div className="grid gap-8 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-burgundy">Kontakt</p>
              <h2 id="kontakt-heading" className="mt-1 font-display text-3xl font-bold text-ink">
                Umów się na zajęcia próbne
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Prowadzę lekcje indywidualne online oraz stacjonarnie. Napisz krótko, do jakiego
                egzaminu się przygotowujesz — odpowiem w ciągu 24 godzin.
              </p>
            </div>

            <div className="space-y-3 rounded-2xl border border-line bg-paper p-5 text-sm">
              <p className="font-display text-lg font-bold text-ink">mgr Anna Wiśniewska</p>
              <p className="text-ink-muted">
                Polonistka, egzaminatorka maturalna i korepetytorka z 9-letnim doświadczeniem.
              </p>
              <ul className="space-y-2 pt-2 text-ink">
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>anna.wisniewska@polskizklasa.demo</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>+48 500 123 456 (numer testowy)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>Pn–Pt 14:00–20:00 · Sob 9:00–14:00</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>Online (cała Polska) / Kraków</span>
                </li>
              </ul>
            </div>
          </div>

          <div>
            {sent ? (
              <div
                role="status"
                className="flex h-full flex-col items-start justify-center gap-3 rounded-2xl border border-sage bg-sage-soft p-6"
              >
                <CheckCircle2 className="h-8 w-8 text-sage-dark" aria-hidden="true" />
                <h3 className="font-display text-2xl font-bold text-ink">
                  Dziękuję za wiadomość!
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  W wersji poglądowej formularz nie wysyła prawdziwego e-maila — po podpięciu
                  Supabase Edge Function lub formularza Netlify wiadomość trafi prosto na skrzynkę
                  korepetytora.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-2 min-h-10 rounded-lg border border-sage bg-surface px-4 py-2 text-sm font-semibold text-sage-dark"
                >
                  Wyślij kolejną wiadomość
                </button>
              </div>
            ) : (
              <form onSubmit={handleContact} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1 block text-sm font-semibold text-ink">
                      Imię i nazwisko
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="mb-1 block text-sm font-semibold text-ink">
                      Adres e-mail
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-level" className="mb-1 block text-sm font-semibold text-ink">
                    Poziom i cel zajęć
                  </label>
                  <select
                    id="contact-level"
                    value={senderLevel}
                    onChange={(e) => setSenderLevel(e.target.value as 'lo-p' | 'lo-r' | 'sp')}
                    className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                  >
                    <option value="lo-p">Szkoła średnia — zakres podstawowy (matura)</option>
                    <option value="lo-r">Szkoła średnia — zakres rozszerzony</option>
                    <option value="sp">Szkoła podstawowa — klasy 4–8 / egzamin E8</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1 block text-sm font-semibold text-ink">
                    Wiadomość
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={senderMsg}
                    onChange={(e) => setSenderMsg(e.target.value)}
                    placeholder="Np. Szukam cotygodniowych korepetycji od stycznia, głównie rozprawka i epoki."
                    className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-sm font-bold text-white hover:bg-burgundy-dark sm:w-auto"
                >
                  <span>Wyślij zapytanie (demo)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
