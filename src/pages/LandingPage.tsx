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
  Sparkles,
  Users,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';

export function LandingPage() {
  const { modeInfo, isAuthenticated, openLoginDialog, switchDemoUser } = usePlatform();
  const isDemo = modeInfo.mode === 'demo';
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderLevel, setSenderLevel] = useState<'lo-p' | 'lo-r' | 'lo-biezacy'>('lo-p');
  const [senderMsg, setSenderMsg] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    document.title = 'Polski z Klasą — Korepetycje z języka polskiego dla szkoły średniej';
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
              <span>Szkoła średnia · Liceum i Technikum (matura)</span>
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Korepetycje z języka polskiego, które porządkują wiedzę przed maturą
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
              Jedno miejsce na wszystkie 11 epok literackich, opracowania lektur, gramatykę i kulturę
              języka, indywidualne materiały oraz fiszki w stylu Duolingo — dostępne wyłącznie dla
              zalogowanych uczniów z przyznanym dostępem.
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
                    <span>Zaloguj się</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {isDemo ? (
                    <button
                      type="button"
                      onClick={() => void switchDemoUser('student-a')}
                      className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink hover:bg-paper-strong"
                    >
                      <span>Podgląd jako Uczeń A (Zuzanna)</span>
                    </button>
                  ) : null}
                </>
              )}
              <a
                href="#kontakt"
                className="inline-flex min-h-12 items-center gap-1.5 px-3 py-2 text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-burgundy"
              >
                Kontakt do zespołu
              </a>
            </div>
          </div>

          {/* Karta podglądu platformy */}
          <div className="rounded-3xl border border-line bg-surface p-6 shadow-sm">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <p className="font-display text-lg font-bold text-ink">Co znajdziesz po zalogowaniu?</p>
                <span className="rounded-full bg-sage-soft px-2.5 py-1 text-xs font-bold text-sage-dark">
                  Tylko dla uczniów
                </span>
              </div>

              <ul className="space-y-3.5 text-sm">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-burgundy-soft text-burgundy">
                    <BookMarked className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">11 epok literackich i lektury LO</p>
                    <p className="text-ink-muted">
                      Pełny kanon od Starożytności po Współczesność z podziałem na zakres podstawowy
                      i rozszerzony.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-soft text-amber-demo">
                    <Lock className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">Materiały i fiszki na dostęp</p>
                    <p className="text-ink-muted">
                      Goście nie mają dostępu do plików ani fiszek. Korepetytor odblokowuje zasoby
                      indywidualnie wybranym uczniom.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-sage">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-bold text-ink">Fiszki i powtórki w stylu Duolingo</p>
                    <p className="text-ink-muted">
                      Wybór, luki i poprawa błędów z wyjaśnieniem oraz automatyczną powtórką pomyłek.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="rounded-xl border border-line bg-paper p-3.5 text-xs text-ink-muted">
                Zespół korepetytorek: <strong className="text-ink">Oliwia, Martyna i Monika</strong>{' '}
                · Admin: <strong className="text-ink">Mikołaj</strong>.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zakres zajęć: Podstawa i Rozszerzenie LO */}
      <section aria-labelledby="zakres-heading" className="mx-auto max-w-7xl px-4">
        <div className="mb-8 max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-burgundy">Zakres nauki</p>
          <h2 id="zakres-heading" className="font-display text-3xl font-bold text-ink">
            Przygotowanie dla szkoły średniej
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="flex flex-col justify-between gap-5 rounded-3xl border border-line bg-surface p-7 shadow-xs">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-burgundy-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-burgundy-dark">
                Matura · Zakres podstawowy
              </span>
              <h3 className="font-display text-2xl font-bold text-ink">
                Liceum i Technikum — poziom podstawowy
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Wszystkie lektury obowiązkowe od <em>Antygony</em> po <em>Dżumę</em> i{' '}
                <em>Rok 1984</em>, pewne zasady interpunkcji i kultury języka oraz gotowe plany
                wypracowań maturalnych.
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
            {isAuthenticated ? (
              <Link
                to="/katalog?zakres=podstawowy"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90"
              >
                <span>Otwórz zakres podstawowy</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginDialog}
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink/90"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Zaloguj się, aby otworzyć</span>
              </button>
            )}
          </article>

          <article className="flex flex-col justify-between gap-5 rounded-3xl border border-line bg-surface p-7 shadow-xs">
            <div className="space-y-3">
              <span className="inline-block rounded-md bg-sage-soft px-3 py-1 text-xs font-bold uppercase tracking-wide text-sage-dark">
                Matura · Zakres rozszerzony
              </span>
              <h3 className="font-display text-2xl font-bold text-ink">
                Poziom rozszerzony i praca z tekstem
              </h3>
              <p className="text-sm leading-relaxed text-ink-muted">
                Pogłębione opracowania lektur rozszerzonych (<em>Król Edyp</em>,{' '}
                <em>Boska Komedia</em>, <em>Nie-Boska komedia</em>, <em>Sklepy cynamonowe</em>)
                oraz retoryka, erystyka i budowa spójnej argumentacji.
              </p>
              <ul className="space-y-1.5 pt-1 text-sm text-ink">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Analiza chwytów retorycznych i erystycznych</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Konteksty filozoficzne, historyczne i literackie</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" aria-hidden="true" />
                  <span>Dedykowane zestawy fiszek i arkuszy</span>
                </li>
              </ul>
            </div>
            {isAuthenticated ? (
              <Link
                to="/katalog?zakres=rozszerzony"
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                <span>Otwórz zakres rozszerzony</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openLoginDialog}
                className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-line bg-paper px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Zaloguj się, aby otworzyć</span>
              </button>
            )}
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
              title: 'Zaloguj się na swoje konto',
              desc: 'Katalog, pliki oraz fiszki są dostępne wyłącznie dla zalogowanych uczniów przypisanych do korepetytorki.',
            },
            {
              step: '02',
              title: 'Otrzymaj dostęp do plików i fiszek',
              desc: 'Oliwia, Martyna lub Monika odblokowuje wybrane lektury, arkusze PDF i zestawy fiszek dla konkretnego ucznia.',
            },
            {
              step: '03',
              title: 'Powtarzaj w stylu Duolingo',
              desc: 'Krótkie sesje z wyborem, lukami i poprawą błędów automatycznie wracają do pytań, w których pojawiła się pomyłka.',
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

      {/* Kontakt do zespołu korepetytorek */}
      <section id="kontakt" aria-labelledby="kontakt-heading" className="mx-auto max-w-7xl px-4">
        <div className="grid gap-8 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-10 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-burgundy">Kontakt</p>
              <h2 id="kontakt-heading" className="mt-1 font-display text-3xl font-bold text-ink">
                Umów się na zajęcia próbne
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Prowadzimy indywidualne korepetycje z języka polskiego dla uczniów liceum i
                technikum. Napisz, do jakiego poziomu matury się przygotowujesz.
              </p>
            </div>

            <div className="space-y-4 rounded-2xl border border-line bg-paper p-5 text-sm">
              <p className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                <Users className="h-5 w-5 text-burgundy" aria-hidden="true" />
                <span>Nasze korepetytorki</span>
              </p>
              <ul className="space-y-2.5 text-ink">
                <li className="rounded-xl border border-line bg-surface p-3">
                  <p className="font-bold">Oliwia</p>
                  <p className="text-xs text-ink-muted">oliwia@polskizklasa.demo</p>
                </li>
                <li className="rounded-xl border border-line bg-surface p-3">
                  <p className="font-bold">Martyna</p>
                  <p className="text-xs text-ink-muted">martyna@polskizklasa.demo</p>
                </li>
                <li className="rounded-xl border border-line bg-surface p-3">
                  <p className="font-bold">Monika</p>
                  <p className="text-xs text-ink-muted">monika@polskizklasa.demo</p>
                </li>
              </ul>

              <ul className="space-y-2 pt-1 text-xs text-ink-muted">
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>kontakt@polskizklasa.demo (adres testowy)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>Pn–Pt 14:00–20:00 · Sob 9:00–14:00</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-burgundy" aria-hidden="true" />
                  <span>Online (cała Polska)</span>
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
                  Dziękujemy za wiadomość!
                </h3>
                <p className="text-sm leading-relaxed text-ink">
                  {isDemo
                    ? 'W wersji poglądowej formularz nie wysyła prawdziwego e-maila — po podpięciu Supabase Edge Function wiadomość trafi bezpośrednio do korepetytorek.'
                    : 'Formularz kontaktowy nie ma jeszcze skonfigurowanej wysyłki e-mail — w pilnych sprawach napisz bezpośrednio do wybranej korepetytorki powyżej.'}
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
                    Zakres zajęć (szkoła średnia)
                  </label>
                  <select
                    id="contact-level"
                    value={senderLevel}
                    onChange={(e) =>
                      setSenderLevel(e.target.value as 'lo-p' | 'lo-r' | 'lo-biezacy')
                    }
                    className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
                  >
                    <option value="lo-p">Matura — zakres podstawowy</option>
                    <option value="lo-r">Matura — zakres rozszerzony</option>
                    <option value="lo-biezacy">Bieżący materiał (Liceum / Technikum)</option>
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
                    placeholder="Np. Szukam cotygodniowych korepetycji do matury podstawowej lub rozszerzonej."
                    className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-3 text-sm font-bold text-white hover:bg-burgundy-dark sm:w-auto"
                >
                  <span>{isDemo ? 'Wyślij zapytanie (demo)' : 'Wyślij zapytanie'}</span>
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
