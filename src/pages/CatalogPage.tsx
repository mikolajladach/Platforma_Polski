import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Edit3,
  FileText,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { GrammarEditorDialog, ReadingEditorDialog } from '../components/ContentEditors';
import { GuestGate } from '../components/GuestGate';
import { usePlatform } from '../context/PlatformContext';
import type { CurriculumScope, GrammarTopic, Reading } from '../types/domain';

type CategoryTab = 'epoki' | 'gramatyka';

const SCOPE_LABELS: Record<CurriculumScope, string> = {
  podstawowy: 'Podstawowy',
  rozszerzony: 'Rozszerzony',
};

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat: CategoryTab =
    searchParams.get('kategoria') === 'gramatyka' ? 'gramatyka' : 'epoki';
  const paramScope = searchParams.get('zakres');
  const initialScope: 'all' | CurriculumScope =
    paramScope === 'podstawowy' || paramScope === 'rozszerzony' ? paramScope : 'all';

  const [category, setCategory] = useState<CategoryTab>(initialCat);
  const [scopeFilter, setScopeFilter] = useState<'all' | CurriculumScope>(initialScope);
  const [query, setQuery] = useState('');

  const [readingEditorOpen, setReadingEditorOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<Reading | null>(null);
  const [grammarEditorOpen, setGrammarEditorOpen] = useState(false);
  const [editingGrammar, setEditingGrammar] = useState<GrammarTopic | null>(null);

  const {
    isAuthenticated,
    canAccessTutorPanel,
    epochs,
    readings,
    grammarTopics,
    materials,
    getQuizProgressForTopic,
    hasAccessToMaterial,
    hasAccessToQuiz,
  } = usePlatform();

  useEffect(() => {
    document.title = 'Katalog lektur i gramatyki | Polski z Klasą';
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get('kategoria');
    if (paramCat === 'epoki' || paramCat === 'gramatyka') {
      setCategory(paramCat);
    }
    const nextScope = searchParams.get('zakres');
    if (nextScope === 'podstawowy' || nextScope === 'rozszerzony') {
      setScopeFilter(nextScope);
    }
  }, [searchParams]);

  const sortedEpochs = useMemo(() => [...epochs].sort((a, b) => a.order - b.order), [epochs]);
  const normalizedQuery = query.trim().toLowerCase();

  const filteredReadingsByEpoch = useMemo(() => {
    const map = new Map<string, Reading[]>();
    for (const epoch of sortedEpochs) {
      const items = readings.filter((r) => {
        if (r.epochId !== epoch.id) return false;
        if (scopeFilter !== 'all' && r.scope !== scopeFilter) return false;
        if (!normalizedQuery) return true;
        return (
          r.title.toLowerCase().includes(normalizedQuery) ||
          r.author.toLowerCase().includes(normalizedQuery) ||
          r.motifs.some((m) => m.toLowerCase().includes(normalizedQuery))
        );
      });
      if (items.length > 0) map.set(epoch.id, items);
    }
    return map;
  }, [sortedEpochs, readings, normalizedQuery, scopeFilter]);

  const filteredGrammar = useMemo(
    () =>
      grammarTopics.filter((g) => {
        if (scopeFilter !== 'all' && g.scope !== scopeFilter) return false;
        if (!normalizedQuery) return true;
        return (
          g.title.toLowerCase().includes(normalizedQuery) ||
          g.category.toLowerCase().includes(normalizedQuery) ||
          g.shortSummary.toLowerCase().includes(normalizedQuery)
        );
      }),
    [grammarTopics, normalizedQuery, scopeFilter],
  );

  // Gość nie ma dostępu do katalogu materiałów i fiszek
  if (!isAuthenticated) {
    return <GuestGate />;
  }

  const changeCategory = (next: CategoryTab) => {
    setCategory(next);
    setSearchParams(
      scopeFilter === 'all' ? { kategoria: next } : { kategoria: next, zakres: scopeFilter },
      { replace: true },
    );
  };

  const changeScope = (next: 'all' | CurriculumScope) => {
    setScopeFilter(next);
    setSearchParams(
      next === 'all' ? { kategoria: category } : { kategoria: category, zakres: next },
      { replace: true },
    );
  };

  const getMaterialStats = (targetType: 'reading' | 'grammar', targetId: string) => {
    const linked = materials.filter(
      (m) => m.targetType === targetType && m.targetId === targetId,
    );
    const unlockedCount = linked.filter((m) => hasAccessToMaterial(m.id)).length;
    return { total: linked.length, unlocked: unlockedCount };
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
            Szkoła średnia · Liceum i Technikum
          </p>
          <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            Katalog epok, lektur i gramatyki
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Rozwiń krótkie streszczenie przy lekturze lub przejdź do podstrony, aby pobrać
            udostępnione materiały i ćwiczyć na fiszkach odblokowanych przez swoją korepetytorkę.
          </p>
        </div>

        {canAccessTutorPanel ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingReading(null);
                setReadingEditorOpen(true);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Dodaj lekturę</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingGrammar(null);
                setGrammarEditorOpen(true);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-sm font-bold text-white hover:bg-sage-dark"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Dodaj dział gramatyki</span>
            </button>
          </div>
        ) : null}
      </div>

      {/* Filtry kategorii, zakresu i wyszukiwarka */}
      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Kategoria materiałów"
          >
            <button
              type="button"
              aria-pressed={category === 'epoki'}
              onClick={() => changeCategory('epoki')}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                category === 'epoki'
                  ? 'border-burgundy bg-burgundy-soft text-burgundy-dark'
                  : 'border-line bg-surface text-ink hover:bg-paper-strong'
              }`}
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Epoki literackie</span>
            </button>
            <button
              type="button"
              aria-pressed={category === 'gramatyka'}
              onClick={() => changeCategory('gramatyka')}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                category === 'gramatyka'
                  ? 'border-sage bg-sage-soft text-sage-dark'
                  : 'border-line bg-surface text-ink hover:bg-paper-strong'
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Gramatyka i kultura języka</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Zakres maturalny">
            <span className="mr-1 text-xs font-bold uppercase tracking-wide text-ink-muted">
              Zakres:
            </span>
            {(
              [
                { id: 'all', label: 'Wszystkie' },
                { id: 'podstawowy', label: 'Podstawowy' },
                { id: 'rozszerzony', label: 'Rozszerzony' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={scopeFilter === opt.id}
                onClick={() => changeScope(opt.id)}
                className={`min-h-9 rounded-full border px-3 py-1 text-xs font-semibold ${
                  scopeFilter === opt.id
                    ? 'border-burgundy bg-burgundy text-white'
                    : 'border-line bg-paper text-ink hover:bg-paper-strong'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-line pt-4">
          <label
            htmlFor="catalog-search"
            className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-muted"
          >
            Szukaj po tytule, autorze lub motywie
          </label>
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                category === 'epoki'
                  ? 'Np. Lalka, Mickiewicz, fatum...'
                  : 'Np. przecinek, pleonazm, retoryka...'
              }
              className="min-h-11 w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-sm text-ink"
            />
          </div>
        </div>
      </div>

      {/* WIDOK 1: Epoki literackie */}
      {category === 'epoki' ? (
        filteredReadingsByEpoch.size === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="font-display text-xl font-bold text-ink">
              Brak lektur pasujących do filtra
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Wyczyść wyszukiwanie lub zmień zakres (podstawowy / rozszerzony).
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            {sortedEpochs.map((epoch) => {
              const items = filteredReadingsByEpoch.get(epoch.id);
              if (!items) return null;

              return (
                <section
                  key={epoch.id}
                  aria-labelledby={`epoch-${epoch.id}`}
                  className="space-y-4"
                >
                  <div className="border-b border-line pb-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2
                        id={`epoch-${epoch.id}`}
                        className="font-display text-2xl font-bold text-ink"
                      >
                        <span className="mr-2 text-burgundy">{epoch.order}.</span>
                        {epoch.name}
                      </h2>
                      <span className="rounded-md bg-paper-strong px-2.5 py-1 text-xs font-semibold text-ink-muted">
                        {epoch.period}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-ink-muted">
                      {epoch.description}
                    </p>
                    <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label="Cechy epoki">
                      {epoch.keyCharacteristics.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-full border border-line bg-surface px-2.5 py-0.5 text-[11px] font-medium text-ink"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {items.map((reading) => {
                      const stats = getMaterialStats('reading', reading.id);
                      const topicKey = `reading:${reading.id}`;
                      const quizUnlocked = hasAccessToQuiz(topicKey);
                      const progress = getQuizProgressForTopic(topicKey);

                      return (
                        <article
                          key={reading.id}
                          className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-5 shadow-xs transition-shadow hover:shadow-sm"
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <h3 className="font-display text-xl font-bold text-ink">
                                  {reading.title}
                                </h3>
                                <p className="text-sm font-medium text-ink-muted">
                                  {reading.author} · {reading.genre}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${
                                  reading.scope === 'rozszerzony'
                                    ? 'bg-burgundy-soft text-burgundy-dark'
                                    : 'bg-paper-strong text-ink'
                                }`}
                              >
                                {SCOPE_LABELS[reading.scope]}
                              </span>
                            </div>

                            <details className="reading-summary rounded-xl border border-line bg-paper/70 px-3.5 py-2.5">
                              <summary className="text-sm font-semibold text-ink">
                                <ChevronDown
                                  className="summary-chevron text-burgundy"
                                  aria-hidden="true"
                                />
                                <span>Rozwiń krótkie streszczenie</span>
                              </summary>
                              <div className="pt-2.5 text-sm leading-relaxed text-ink-muted">
                                <p>{reading.shortSummary}</p>
                              </div>
                            </details>

                            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
                              <span className="inline-flex items-center gap-1">
                                <FileText className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                                {stats.total === 0
                                  ? 'Brak plików'
                                  : `Pliki: ${stats.unlocked}/${stats.total} odblok.`}
                              </span>
                              {quizUnlocked ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-sage-dark">
                                  {progress ? (
                                    <>
                                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Fiszki: odblokowane (rekord {progress.bestAccuracy}%)</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                                      <span>Fiszki: odblokowane</span>
                                    </>
                                  )}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-semibold text-burgundy-dark">
                                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Fiszki: zablokowane</span>
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/lektura/${reading.id}`}
                              className="inline-flex min-h-10 grow items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy-dark"
                            >
                              <span>Otwórz podstronę lektury</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </Link>
                            {canAccessTutorPanel ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingReading(reading);
                                  setReadingEditorOpen(true);
                                }}
                                aria-label={`Edytuj lekturę ${reading.title}`}
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-paper-strong"
                              >
                                <Edit3 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            ) : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )
      ) : (
        /* WIDOK 2: Gramatyka i kultura języka */
        <section aria-label="Działy gramatyki i kultury języka" className="grid gap-5 md:grid-cols-2">
          {filteredGrammar.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
              <p className="font-display text-xl font-bold text-ink">
                Brak działów pasujących do filtra
              </p>
            </div>
          ) : (
            filteredGrammar.map((topic) => {
              const stats = getMaterialStats('grammar', topic.id);
              const topicKey = `grammar:${topic.id}`;
              const quizUnlocked = hasAccessToQuiz(topicKey);
              const progress = getQuizProgressForTopic(topicKey);

              return (
                <article
                  key={topic.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-sage">
                          {topic.category}
                        </p>
                        <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                          {topic.title}
                        </h2>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                          topic.scope === 'rozszerzony'
                            ? 'bg-burgundy-soft text-burgundy-dark'
                            : 'bg-paper-strong text-ink'
                        }`}
                      >
                        {SCOPE_LABELS[topic.scope]}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-ink-muted">{topic.shortSummary}</p>

                    <details className="reading-summary rounded-xl border border-line bg-paper/70 px-3.5 py-2.5">
                      <summary className="text-sm font-semibold text-ink">
                        <ChevronDown className="summary-chevron text-sage" aria-hidden="true" />
                        <span>Podgląd najważniejszych zasad ({topic.rules.length})</span>
                      </summary>
                      <ul className="mt-2.5 space-y-2 text-sm text-ink-muted">
                        {topic.rules.map((r) => (
                          <li key={r.heading}>
                            <strong className="text-ink">{r.heading}:</strong> {r.explanation}
                          </li>
                        ))}
                      </ul>
                    </details>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                        {stats.total === 0
                          ? 'Brak plików'
                          : `Pliki: ${stats.unlocked}/${stats.total} odblok.`}
                      </span>
                      {quizUnlocked ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-sage-dark">
                          {progress ? (
                            <>
                              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Fiszki: odblokowane (rekord {progress.bestAccuracy}%)</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Fiszki: odblokowane</span>
                            </>
                          )}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-burgundy-dark">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Fiszki: zablokowane</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      to={`/gramatyka/${topic.id}`}
                      className="inline-flex min-h-10 grow items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-sage hover:bg-sage-soft hover:text-sage-dark"
                    >
                      <span>Otwórz dział i fiszki</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {canAccessTutorPanel ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGrammar(topic);
                          setGrammarEditorOpen(true);
                        }}
                        aria-label={`Edytuj dział ${topic.title}`}
                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-ink hover:bg-paper-strong"
                      >
                        <Edit3 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}

      <ReadingEditorDialog
        open={readingEditorOpen}
        onClose={() => setReadingEditorOpen(false)}
        reading={editingReading}
      />
      <GrammarEditorDialog
        open={grammarEditorOpen}
        onClose={() => setGrammarEditorOpen(false)}
        topic={editingGrammar}
      />
    </div>
  );
}
