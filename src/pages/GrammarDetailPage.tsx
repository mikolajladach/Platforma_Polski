import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { AlertCircle, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { MaterialCard } from '../components/MaterialCard';
import { QuizModule } from '../components/QuizModule';
import { usePlatform } from '../context/PlatformContext';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import { QUIZ_BANK } from '../data/quizzes';

export function GrammarDetailPage() {
  const { id } = useParams();
  const { materials } = usePlatform();

  const topic = GRAMMAR_TOPICS.find((g) => g.id === id);
  const linkedMaterials = topic
    ? materials.filter((m) => m.targetType === 'grammar' && m.targetId === topic.id)
    : [];
  const questions = topic ? (QUIZ_BANK[`grammar:${topic.id}`] ?? []) : [];

  useEffect(() => {
    document.title = topic
      ? `${topic.title} — Gramatyka | Polski z Klasą`
      : 'Nie znaleziono działu | Polski z Klasą';
    window.scrollTo({ top: 0 });
  }, [topic]);

  if (!topic) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Nie znaleziono działu gramatyki</h1>
        <Link
          to="/katalog?kategoria=gramatyka"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Wróć do działu Gramatyka</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8 sm:py-10">
      <nav aria-label="Ścieżka powrotna" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link
              to={`/katalog?poziom=${topic.level}&kategoria=gramatyka`}
              className="underline underline-offset-4 hover:text-ink"
            >
              Gramatyka ({topic.level === 'lo' ? 'Szkoła średnia' : 'Szkoła podstawowa'})
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-semibold text-ink">{topic.title}</li>
        </ol>
      </nav>

      <header className="space-y-3 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-sage-soft px-3 py-1 text-sage-dark">
            {topic.category}
          </span>
          <span className="rounded-full bg-paper-strong px-3 py-1 text-ink">
            {topic.level === 'lo' ? 'Szkoła średnia' : 'Szkoła podstawowa'} ·{' '}
            {topic.scope === 'rozszerzony'
              ? 'Rozszerzony'
              : topic.scope === 'e8'
                ? 'Egzamin E8'
                : 'Podstawowy'}
          </span>
        </div>
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">{topic.title}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
          {topic.shortSummary}
        </p>
      </header>

      {/* Najważniejsze reguły */}
      <section aria-labelledby="zasady-heading" className="space-y-4">
        <h2 id="zasady-heading" className="font-display text-2xl font-bold text-ink">
          Najważniejsze zasady w pigułce
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {topic.rules.map((rule) => (
            <article
              key={rule.heading}
              className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-5 shadow-xs"
            >
              <h3 className="font-display text-lg font-bold text-ink">{rule.heading}</h3>
              <p className="text-sm leading-relaxed text-ink-muted">{rule.explanation}</p>
              <p className="mt-auto rounded-lg border border-line bg-paper p-3 text-xs font-medium leading-relaxed text-ink">
                {rule.example}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Typowe błędy */}
      <section aria-labelledby="bledy-heading" className="space-y-4">
        <h2 id="bledy-heading" className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
          <AlertCircle className="h-5 w-5 text-burgundy" aria-hidden="true" />
          <span>Uwaga na typowe błędy!</span>
        </h2>
        <div className="grid gap-4">
          {topic.commonMistakes.map((item) => (
            <div
              key={item.wrong}
              className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2"
            >
              <div className="rounded-xl border border-burgundy/30 bg-burgundy-soft p-3.5 text-sm">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-burgundy-dark">
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Błędnie</span>
                </p>
                <p className="text-ink">{item.wrong}</p>
              </div>
              <div className="rounded-xl border border-sage/30 bg-sage-soft p-3.5 text-sm">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-sage-dark">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Poprawnie</span>
                </p>
                <p className="text-ink">{item.right}</p>
              </div>
              <p className="sm:col-span-2 text-xs leading-relaxed text-ink-muted">
                <strong className="text-ink">Dlaczego?</strong> {item.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Materiały do pobrania */}
      <section aria-labelledby="gram-materialy-heading" className="space-y-4">
        <h2 id="gram-materialy-heading" className="font-display text-2xl font-bold text-ink">
          Materiały do pobrania ({linkedMaterials.length})
        </h2>
        {linkedMaterials.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-sm text-ink-muted">
            Brak przypiętych plików. Korepetytor może dodać nowy arkusz w Panelu Korepetytora.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {linkedMaterials.map((m) => (
              <MaterialCard key={m.id} material={m} />
            ))}
          </div>
        )}
      </section>

      {/* Moduł powtórek */}
      <QuizModule
        topicKey={`grammar:${topic.id}`}
        topicTitle={topic.title}
        questions={questions}
      />
    </div>
  );
}
