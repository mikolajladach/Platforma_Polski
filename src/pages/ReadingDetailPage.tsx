import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, BookOpen, Edit3, GraduationCap, Sparkles, Trash2, Users } from 'lucide-react';
import { QuizEditorDialog, ReadingEditorDialog } from '../components/ContentEditors';
import { GuestGate } from '../components/GuestGate';
import { MaterialCard } from '../components/MaterialCard';
import { ModalDialog } from '../components/ModalDialog';
import { QuizModule } from '../components/QuizModule';
import { usePlatform } from '../context/PlatformContext';

export function ReadingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    isAuthenticated,
    canAccessTutorPanel,
    epochs,
    readings,
    quizQuestionsByTopic,
    materials,
    deleteReading,
  } = usePlatform();

  const [editOpen, setEditOpen] = useState(false);
  const [quizEditOpen, setQuizEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const reading = readings.find((r) => r.id === id);
  const epoch = reading ? epochs.find((e) => e.id === reading.epochId) : undefined;
  const linkedMaterials = reading
    ? materials.filter((m) => m.targetType === 'reading' && m.targetId === reading.id)
    : [];
  const topicKey = reading ? `reading:${reading.id}` : '';
  const questions = reading ? (quizQuestionsByTopic[topicKey] ?? []) : [];

  useEffect(() => {
    document.title = reading
      ? `${reading.title} — ${reading.author} | Polski z Klasą`
      : 'Nie znaleziono lektury | Polski z Klasą';
    window.scrollTo({ top: 0 });
  }, [reading]);

  if (!isAuthenticated) {
    return <GuestGate title="Ta lektura wymaga zalogowania" />;
  }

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
      <nav aria-label="Ścieżka powrotna" className="text-sm text-ink-muted">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link
              to="/katalog?kategoria=epoki"
              className="underline underline-offset-4 hover:text-ink"
            >
              Katalog (Szkoła średnia)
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

      <header className="space-y-4 rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-paper-strong px-3 py-1 text-ink">Szkoła średnia</span>
            <span
              className={`rounded-full px-3 py-1 ${
                reading.scope === 'rozszerzony'
                  ? 'bg-burgundy-soft text-burgundy-dark'
                  : 'bg-amber-soft text-amber-950'
              }`}
            >
              Zakres: {reading.scope === 'rozszerzony' ? 'Rozszerzony' : 'Podstawowy'}
            </span>
            <span className="rounded-full border border-line px-3 py-1 text-ink-muted">
              {reading.genre}
            </span>
          </div>

          {canAccessTutorPanel ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:bg-paper-strong"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edytuj lekturę</span>
              </button>
              <button
                type="button"
                onClick={() => setQuizEditOpen(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-sage/50 bg-sage-soft px-3 py-1.5 text-xs font-bold text-sage-dark hover:bg-sage hover:text-white"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edytuj fiszki ({questions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-burgundy/40 bg-burgundy-soft px-3 py-1.5 text-xs font-bold text-burgundy-dark hover:bg-burgundy hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Usuń</span>
              </button>
            </div>
          ) : null}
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

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section
          aria-labelledby="streszczenie-heading"
          className="space-y-4 rounded-2xl border border-line bg-surface p-6 shadow-xs"
        >
          <h2
            id="streszczenie-heading"
            className="flex items-center gap-2 font-display text-2xl font-bold text-ink"
          >
            <BookOpen className="h-5 w-5 text-burgundy" aria-hidden="true" />
            <span>Streszczenie i problematyka</span>
          </h2>
          <p className="text-sm leading-relaxed text-ink sm:text-base">{reading.fullSummary}</p>

          <div className="border-t border-line pt-4">
            <h3 className="mb-2.5 flex items-center gap-2 font-display text-lg font-bold text-ink">
              <GraduationCap className="h-4 w-4 text-sage" aria-hidden="true" />
              <span>Wskazówki maturalne</span>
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
          <h2
            id="bohaterowie-heading"
            className="flex items-center gap-2 font-display text-2xl font-bold text-ink"
          >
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
            Do tej lektury nie dodano jeszcze osobnego pliku. Korepetytor może dodać go w Panelu
            Korepetytora.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {linkedMaterials.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        )}
      </section>

      <QuizModule topicKey={topicKey} topicTitle={reading.title} questions={questions} />

      <ReadingEditorDialog open={editOpen} onClose={() => setEditOpen(false)} reading={reading} />
      <QuizEditorDialog
        open={quizEditOpen}
        onClose={() => setQuizEditOpen(false)}
        topicKey={topicKey}
        topicTitle={reading.title}
      />
      <ModalDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title="Usunąć tę lekturę?"
        description={`Lektura „${reading.title}” oraz powiązane z nią fiszki zostaną trwale usunięte.`}
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteOpen(false)}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="button"
            onClick={() => {
              void deleteReading(reading.id).then(() => navigate('/katalog'));
            }}
            className="min-h-10 rounded-lg bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            Usuń lekturę
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
