import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  FileText,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import { EPOCHS, READINGS } from '../data/epochsAndReadings';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import type { CurriculumScope, SchoolLevel } from '../types/domain';

type CategoryTab = 'epoki' | 'gramatyka';

const SCOPE_LABELS: Record<CurriculumScope, string> = {
  podstawowy: 'Podstawowy',
  rozszerzony: 'Rozszerzony',
  e8: 'Egzamin E8',
};

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLevel: SchoolLevel = searchParams.get('poziom') === 'sp' ? 'sp' : 'lo';
  const initialCat: CategoryTab =
    searchParams.get('kategoria') === 'gramatyka' ? 'gramatyka' : 'epoki';

  const [level, setLevel] = useState<SchoolLevel>(initialLevel);
  const [category, setCategory] = useState<CategoryTab>(initialCat);
  const [scopeFilter, setScopeFilter] = useState<'all' | 'podstawowy' | 'rozszerzony'>('all');
  const [query, setQuery] = useState('');

  const { materials, getQuizProgressForTopic, hasAccessToMaterial, isAuthenticated } =
    usePlatform();

  useEffect(() => {
    document.title = 'Katalog lektur i gramatyki | Polski z Klasą';
  }, []);

  useEffect(() => {
    const paramLevel = searchParams.get('poziom');
    if (paramLevel === 'sp' || paramLevel === 'lo') {
      setLevel(paramLevel);
      setScopeFilter('all');
    }
    const paramCat = searchParams.get('kategoria');
    if (paramCat === 'epoki' || paramCat === 'gramatyka') {
      setCategory(paramCat);
    }
  }, [searchParams]);

  const changeLevel = (next: SchoolLevel) => {
    setLevel(next);
    setScopeFilter('all');
    setSearchParams({ poziom: next, kategoria: category }, { replace: true });
  };

  const changeCategory = (next: CategoryTab) => {
    setCategory(next);
    setSearchParams({ poziom: level, kategoria: next }, { replace: true });
  };

  const normalizedQuery = query.trim().toLowerCase();

  const levelEpochs = useMemo(
    () => EPOCHS.filter((e) => e.level === level).sort((a, b) => a.order - b.order),
    [level],
  );

  const filteredReadingsByEpoch = useMemo(() => {
    const map = new Map<string, typeof READINGS>();
    for (const epoch of levelEpochs) {
      const items = READINGS.filter((r) => {
        if (r.epochId !== epoch.id) return false;
        if (level === 'lo' && scopeFilter !== 'all' && r.scope !== scopeFilter) return false;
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
  }, [level, levelEpochs, normalizedQuery, scopeFilter]);

  const filteredGrammar = useMemo(
    () =>
      GRAMMAR_TOPICS.filter((g) => {
        if (g.level !== level) return false;
        if (level === 'lo' && scopeFilter !== 'all' && g.scope !== scopeFilter) return false;
        if (!normalizedQuery) return true;
        return (
          g.title.toLowerCase().includes(normalizedQuery) ||
          g.category.toLowerCase().includes(normalizedQuery) ||
          g.shortSummary.toLowerCase().includes(normalizedQuery)
        );
      }),
    [level, normalizedQuery, scopeFilter],
  );

  const getMaterialStats = (targetType: 'reading' | 'grammar', targetId: string) => {
    const linked = materials.filter(
      (m) => m.targetType === targetType && m.targetId === targetId,
    );
    const unlockedCount = isAuthenticated
      ? linked.filter((m) => hasAccessToMaterial(m.id)).length
      : 0;
    return { total: linked.length, unlocked: unlockedCount };
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-burgundy">
          Baza wiedzy i powtórek
        </p>
        <h1 className="font-display text-3xl font-bold text-ink sm:text-4xl">
          Katalog epok, lektur i gramatyki
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Wybierz poziom edukacji i dział. Przy każdej lekturze możesz rozwinąć krótkie
          streszczenie, a następnie przejść do pełnej podstrony z plikami do pobrania i sesją
          powtórkową w stylu Duolingo.
        </p>
      </div>

      {/* Filtry poziomu, kategorii, zakresu i wyszukiwarka */}
      <div className="grid gap-4 rounded-2xl border border-line bg-surface p-4 shadow-xs sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Poziom: LO vs SP */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Poziom szkoły">
            <button
              type="button"
              aria-pressed={level === 'lo'}
              onClick={() => changeLevel('lo')}
              className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                level === 'lo'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-paper text-ink hover:bg-paper-strong'
              }`}
            >
              Szkoła średnia (LO / Technikum)
            </button>
            <button
              type="button"
              aria-pressed={level === 'sp'}
              onClick={() => changeLevel('sp')}
              className={`min-h-11 rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
                level === 'sp'
                  ? 'border-ink bg-ink text-paper'
                  : 'border-line bg-paper text-ink hover:bg-paper-strong'
              }`}
            >
              Szkoła podstawowa (SP / E8)
            </button>
          </div>

          {/* Kategoria: Epoki vs Gramatyka */}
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
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-line pt-4">
          <div className="w-full max-w-md">
            <label htmlFor="catalog-search" className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink-muted">
              Szukaj po tytule, autorze lub motywie
            </label>
            <div className="relative">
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
                    : 'Np. przecinek, pleonazm, zdanie złożone...'
                }
                className="min-h-11 w-full rounded-lg border border-line bg-paper py-2 pl-9 pr-3 text-sm text-ink"
              />
            </div>
          </div>

          {level === 'lo' ? (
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
                  onClick={() => setScopeFilter(opt.id)}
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
          ) : (
            <span className="rounded-full bg-sage-soft px-3 py-1.5 text-xs font-semibold text-sage-dark">
              Zakres: Szkoła podstawowa · Egzamin ósmoklasisty (E8)
            </span>
          )}
        </div>
      </div>

      {/* WIDOK 1: Epoki literackie -> lista lektur -> rozwijane streszczenie -> podstrona */}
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
            {levelEpochs.map((epoch) => {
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
                      const progress = getQuizProgressForTopic(`reading:${reading.id}`);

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
                                    : reading.scope === 'e8'
                                      ? 'bg-sage-soft text-sage-dark'
                                      : 'bg-paper-strong text-ink'
                                }`}
                              >
                                {SCOPE_LABELS[reading.scope]}
                              </span>
                            </div>

                            {/* Natywne <details> — bez nagłówków w <summary> (Modern Web Guidance) */}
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
                                  : isAuthenticated
                                    ? `Pliki: ${stats.total} (dostęp: ${stats.unlocked})`
                                    : `Pliki: ${stats.total}`}
                              </span>
                              {progress ? (
                                <span className="inline-flex items-center gap-1 font-semibold text-sage-dark">
                                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                                  Quiz: rekord {progress.bestAccuracy}%
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1">
                                  <Sparkles className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                                  Quiz gotowy (4 pytania)
                                </span>
                              )}
                            </div>
                          </div>

                          <Link
                            to={`/lektura/${reading.id}`}
                            className="inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy-dark"
                          >
                            <span>Otwórz podstronę lektury</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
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
              const progress = getQuizProgressForTopic(`grammar:${topic.id}`);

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
                            : topic.scope === 'e8'
                              ? 'bg-sage-soft text-sage-dark'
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
                          : isAuthenticated
                            ? `Pliki: ${stats.total} (dostęp: ${stats.unlocked})`
                            : `Pliki: ${stats.total}`}
                      </span>
                      {progress ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-sage-dark">
                          <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                          Quiz: rekord {progress.bestAccuracy}%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="h-3.5 w-3.5 text-sage" aria-hidden="true" />
                          Quiz gotowy (4 pytania)
                        </span>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/gramatyka/${topic.id}`}
                    className="inline-flex min-h-10 items-center justify-between gap-2 rounded-xl border border-line bg-paper px-4 py-2 text-sm font-bold text-ink transition-colors hover:border-sage hover:bg-sage-soft hover:text-sage-dark"
                  >
                    <span>Otwórz dział i powtórki</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              );
            })
          )}
        </section>
      )}
    </div>
  );
}
