import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, BookOpen, GraduationCap, Users } from 'lucide-react';
import { MaterialCard } from '../components/MaterialCard';
import { QuizModule } from '../components/QuizModule';
import { usePlatform } from '../context/PlatformContext';
import { EPOCHS, READINGS } from '../data/epochsAndReadings';
import { QUIZ_BANK } from '../data/quizzes';

export function ReadingDetailPage() {
  const { id } = useParams();
  const { materials } = usePlatform();

  const reading = READINGS.find((r) => r.id === id);
  const epoch = reading ? EPOCHS.find((e) => e.id === reading.epochId) : undefined;
  const linkedMaterials = reading
    ? materials.filter((m) => m.targetType === 'reading' && m.targetId === reading.id)
    : [];
  const questions = reading ? (QUIZ_BANK[`reading:${reading.id}`] ?? []) : [];

  useEffect(() => {
    document.title = reading
      ? `${reading.title} — ${reading.author} | Polski z Klasą`
      : 'Nie znaleziono lektury | Polski z Klasą';
    window.scrollTo({ top: 0 });
  }, [reading]);

  if (!reading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Nie znaleziono lektury</h1>
        <p className="text-ink-muted">Sprawdź adres lub wróć do katalogu materiałów.</p>
        <Link
          to="/katalog"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Wróć do katalogu</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:py-10">
      {/* Breadcrumbs */}
      <nav aria-label="Ścieżka powrotna" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link
              to={`/katalog?poziom=${reading.level}&kategoria=epoki`}
              className="underline underline-offset-4 hover:text-ink"
            >
              Katalog ({reading.level === 'lo' ? 'Szkoła średnia' : 'Szkoła podstawowa'})
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          {epoch ? (
            <>
              <li>{epoch.name}</li>
              <li aria-hidden="true">/</li>
            </>
          ) : null}
          <li className="font-semibold text-ink">{reading.title}</li>
        </ol>
      </nav>

      {/* Nagłówek lektury */}
      <header className="space-y-4 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-paper-strong px-3 py-1 text-ink">
            {reading.level === 'lo' ? 'Szkoła średnia' : 'Szkoła podstawowa'}
          </span>
          <span
            className={`rounded-full px-3 py-1 ${
              reading.scope === 'rozszerzony'
                ? 'bg-burgundy-soft text-burgundy-dark'
                : reading.scope === 'e8'
                  ? 'bg-sage-soft text-sage-dark'
                  : 'bg-amber-soft text-amber-950'
            }`}
          >
            Zakres:{' '}
            {reading.scope === 'rozszerzony'
              ? 'Rozszerzony'
              : reading.scope === 'e8'
                ? 'Egzamin E8'
                : 'Podstawowy'}
          </span>
          <span className="rounded-full border border-line px-3 py-1 text-ink-muted">
            {reading.genre}
          </span>
        </div>

        <div>
          <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            {reading.title}
          </h1>
          <p className="mt-1 text-lg font-medium text-ink-muted">
            {reading.author}
            {epoch ? ` · ${epoch.name} (${epoch.period})` : ''}
          </p>
        </div>

        <ul className="flex flex-wrap gap-2 pt-1" aria-label="Główne motywy literackie">
          {reading.motifs.map((motif) => (
            <li
              key={motif}
              className="rounded-lg border border-burgundy/25 bg-burgundy-soft/60 px-3 py-1 text-xs font-semibold text-burgundy-dark"
            >
              #{motif}
            </li>
          ))}
        </ul>
      </header>

      {/* Opracowanie merytoryczne */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section
          aria-labelledby="streszczenie-heading"
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-xs"
        >
          <h2 id="streszczenie-heading" className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
            <BookOpen className="h-5 w-5 text-burgundy" aria-hidden="true" />
            <span>Streszczenie i problematyka</span>
          </h2>
          <p className="text-sm leading-relaxed text-ink sm:text-base">{reading.fullSummary}</p>

          <div className="border-t border-line pt-4">
            <h3 className="mb-2.5 flex items-center gap-2 font-display text-lg font-bold text-ink">
              <GraduationCap className="h-4 w-4 text-sage" aria-hidden="true" />
              <span>Wskazówki egzaminacyjne</span>
            </h3>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-muted">
              {reading.examContexts.map((ctx) => (
                <li key={ctx}>{ctx}</li>
              ))}
            </ul>
          </div>
        </section>

        <section
          aria-labelledby="bohaterowie-heading"
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-xs"
        >
          <h2 id="bohaterowie-heading" className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
            <Users className="h-5 w-5 text-burgundy" aria-hidden="true" />
            <span>Kluczowi bohaterowie</span>
          </h2>
          <ul className="space-y-3">
            {reading.characters.map((ch) => (
              <li
                key={ch.name}
                className="rounded-xl border border-line bg-paper p-3.5 text-sm"
              >
                <p className="font-bold text-ink">{ch.name}</p>
                <p className="mt-0.5 leading-relaxed text-ink-muted">{ch.role}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Materiały do pobrania */}
      <section aria-labelledby="materialy-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="materialy-heading" className="font-display text-2xl font-bold text-ink">
            Materiały do pobrania ({linkedMaterials.length})
          </h2>
          <p className="text-xs font-medium text-ink-muted">
            Pliki odblokowuje korepetytor indywidualnie dla każdego ucznia.
          </p>
        </div>

        {linkedMaterials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-sm text-ink-muted">
            Do tej lektury nie dodano jeszcze osobnego pliku. Korepetytor może dodać go w dowolnej
            chwili w Panelu Korepetytora.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {linkedMaterials.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        )}
      </section>

      {/* Moduł powtórek w stylu Duolingo */}
      <QuizModule
        topicKey={`reading:${reading.id}`}
        topicTitle={reading.title}
        questions={questions}
      />
    </div>
  );
}
