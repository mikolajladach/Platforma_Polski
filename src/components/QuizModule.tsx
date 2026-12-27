import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  LogIn,
  RefreshCcw,
  Send,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type { QuizQuestion } from '../types/domain';
import { ModalDialog } from './ModalDialog';

interface QuizModuleProps {
  topicKey: string;
  topicTitle: string;
  questions: QuizQuestion[];
}

type QuizPhase = 'intro' | 'active' | 'retry-interlude' | 'summary';

const QUESTION_TYPE_LABELS: Record<QuizQuestion['type'], string> = {
  choice: 'Wybór odpowiedzi',
  cloze: 'Uzupełnij lukę',
  'error-fix': 'Popraw błąd',
};

export function QuizModule({ topicKey, topicTitle, questions }: QuizModuleProps) {
  const {
    modeInfo,
    isAuthenticated,
    hasAccessToQuiz,
    getStudentRequestForQuiz,
    getQuizProgressForTopic,
    requestQuizAccess,
    saveQuizResult,
    openLoginDialog,
  } = usePlatform();
  const isDemo = modeInfo.mode === 'demo';

  const saved = getQuizProgressForTopic(topicKey);
  const unlocked = hasAccessToQuiz(topicKey);
  const existingRequest = getStudentRequestForQuiz(topicKey);

  const [requestOpen, setRequestOpen] = useState(false);
  const [note, setNote] = useState('');

  const [phase, setPhase] = useState<QuizPhase>('intro');
  const [round, setRound] = useState<'main' | 'retry'>('main');
  const [queue, setQueue] = useState<QuizQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retryQueue, setRetryQueue] = useState<QuizQuestion[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);

  if (questions.length === 0) return null;

  const handleRequestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await requestQuizAccess(topicKey, note);
    setNote('');
    setRequestOpen(false);
  };

  // === Blokada dla Gościa ===
  if (!isAuthenticated) {
    return (
      <section
        aria-labelledby="quiz-module-heading"
        className="rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-7"
      >
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-burgundy">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Fiszki zablokowane dla gości</span>
            </p>
            <h2 id="quiz-module-heading" className="font-display text-2xl font-bold text-ink">
              Fiszki i powtórki: {topicTitle}
            </h2>
            <p className="text-sm text-ink-muted">
              Zaloguj się jako uczeń i uzyskaj dostęp od korepetytora, aby uruchomić fiszki i
              powtórki.
            </p>
          </div>
          <button
            type="button"
            onClick={openLoginDialog}
            className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Zaloguj się</span>
          </button>
        </div>
      </section>
    );
  }

  // === Blokada dla ucznia bez przyznanego dostępu do fiszek ===
  if (!unlocked) {
    return (
      <>
        <section
          aria-labelledby="quiz-module-heading"
          className="rounded-3xl border border-burgundy/35 bg-surface p-6 shadow-xs sm:p-7"
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {existingRequest?.status === 'pending' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-border/60 bg-amber-soft px-3 py-1 text-xs font-bold text-amber-950">
                    <Clock className="h-3.5 w-3.5 text-amber-demo" aria-hidden="true" />
                    <span>Prośba o dostęp do fiszek wysłana — oczekuje</span>
                  </span>
                ) : existingRequest?.status === 'rejected' ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/40 bg-burgundy-soft px-3 py-1 text-xs font-bold text-burgundy-dark">
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Poprzednia prośba o fiszki została odrzucona</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/40 bg-burgundy-soft px-3 py-1 text-xs font-bold text-burgundy-dark">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Fiszki zablokowane — wymagany dostęp od korepetytora</span>
                  </span>
                )}
              </div>

              <h2 id="quiz-module-heading" className="font-display text-2xl font-bold text-ink">
                Fiszki i powtórki: {topicTitle}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                Zestaw obejmuje {questions.length} pytania (wybór, uzupełnianie luk i poprawa błędu)
                wraz z pętlą powtórki błędów. Aby rozpocząć naukę, poproś swoją korepetytorkę
                (Oliwię, Martynę lub Monikę) o odblokowanie tych fiszek.
              </p>
            </div>

            {existingRequest?.status !== 'pending' ? (
              <button
                type="button"
                onClick={() => setRequestOpen(true)}
                className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-burgundy px-5 py-3 text-sm font-bold text-white hover:bg-burgundy-dark"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Poproś o dostęp do fiszek</span>
              </button>
            ) : (
              <p className="max-w-xs text-xs font-medium text-ink-muted">
                {isDemo
                  ? 'Przełącz się na konto korepetytora w pasku u góry, aby zatwierdzić prośbę.'
                  : 'Twoja prośba czeka na akceptację korepetytorki. Gdy odblokuje zestaw, pojawi się tutaj przycisk startu.'}
              </p>
            )}
          </div>
        </section>

        <ModalDialog
          open={requestOpen}
          onClose={() => setRequestOpen(false)}
          title="Poproś o dostęp do fiszek"
          description={`Temat: ${topicTitle}`}
        >
          <form onSubmit={(e) => void handleRequestSubmit(e)} className="space-y-4">
            <div>
              <label
                htmlFor={`quiz-req-note-${topicKey}`}
                className="mb-1 block text-sm font-semibold text-ink"
              >
                Krótka wiadomość do korepetytora (opcjonalnie)
              </label>
              <textarea
                id={`quiz-req-note-${topicKey}`}
                rows={3}
                autoFocus
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Np. Chciałbym poćwiczyć ten temat przed najbliższymi zajęciami."
                className="w-full rounded-lg border border-line bg-surface p-3 text-sm text-ink"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRequestOpen(false)}
                className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-paper-strong"
              >
                Anuluj
              </button>
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-burgundy px-4 py-2 text-sm font-semibold text-white hover:bg-burgundy-dark"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Wyślij prośbę</span>
              </button>
            </div>
          </form>
        </ModalDialog>
      </>
    );
  }

  // === Pełny aktywny moduł fiszek i powtórek ===
  const current = queue[currentIndex];
  const totalInQueue = queue.length;
  const progressValue = answered ? currentIndex + 1 : currentIndex;

  const startSession = () => {
    setPhase('active');
    setRound('main');
    setQueue(questions);
    setCurrentIndex(0);
    setRetryQueue([]);
    setSelectedIndex(null);
    setSelectedWord(null);
    setAnswered(false);
    setWasCorrect(false);
    setFirstTryCorrect(0);
    setStreak(0);
    setEarnedXp(0);
  };

  const canCheck =
    current?.type === 'cloze' ? selectedWord !== null : selectedIndex !== null;

  const getCorrectText = (q: QuizQuestion): string => {
    if (q.type === 'cloze') return q.correctAnswer;
    return q.options[q.correctIndex] ?? '';
  };

  const handleCheck = () => {
    if (!current || !canCheck || answered) return;

    const correct =
      current.type === 'cloze'
        ? selectedWord === current.correctAnswer
        : selectedIndex === current.correctIndex;

    setAnswered(true);
    setWasCorrect(correct);

    if (correct) {
      setStreak((s) => s + 1);
      setEarnedXp((xp) => xp + (round === 'main' ? 10 : 5));
      if (round === 'main') {
        setFirstTryCorrect((c) => c + 1);
      }
    } else {
      setStreak(0);
      setRetryQueue((prev) =>
        prev.some((item) => item.id === current.id) ? prev : [...prev, current],
      );
    }
  };

  const handleNext = async () => {
    const nextIdx = currentIndex + 1;
    setAnswered(false);
    setSelectedIndex(null);
    setSelectedWord(null);
    setWasCorrect(false);

    if (nextIdx < queue.length) {
      setCurrentIndex(nextIdx);
      return;
    }

    if (retryQueue.length > 0) {
      if (round === 'main') {
        setPhase('retry-interlude');
      } else {
        setQueue(retryQueue);
        setRetryQueue([]);
        setCurrentIndex(0);
      }
      return;
    }

    const accuracy = Math.round((firstTryCorrect / questions.length) * 100);
    const bonusXp = accuracy === 100 ? 15 : 5;
    const totalSessionXp = earnedXp + bonusXp;
    setEarnedXp(totalSessionXp);
    setPhase('summary');
    await saveQuizResult(topicKey, accuracy, totalSessionXp);
  };

  const startRetryRound = () => {
    setRound('retry');
    setQueue(retryQueue);
    setRetryQueue([]);
    setCurrentIndex(0);
    setSelectedIndex(null);
    setSelectedWord(null);
    setAnswered(false);
    setPhase('active');
  };

  return (
    <section
      aria-labelledby="quiz-module-heading"
      className="rounded-3xl border border-line bg-surface p-5 shadow-xs sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sage">
            Fiszki i powtórki · styl Duolingo
          </p>
          <h2 id="quiz-module-heading" className="font-display text-2xl font-bold text-ink">
            Szybka sesja: {topicTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {saved ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sage-soft px-3 py-1.5 text-sage-dark">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rekord: {saved.bestAccuracy}% · Sesje: {saved.completedSessions}</span>
            </span>
          ) : null}
          {phase === 'active' ? (
            <>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-soft px-3 py-1.5 text-amber-950">
                <Flame className="h-3.5 w-3.5 text-amber-demo" aria-hidden="true" />
                <span>Seria: {streak}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-paper-strong px-3 py-1.5 text-ink">
                <Sparkles className="h-3.5 w-3.5 text-burgundy" aria-hidden="true" />
                <span>+{earnedXp} XP</span>
              </span>
            </>
          ) : null}
        </div>
      </div>

      {phase === 'intro' ? (
        <div className="grid gap-5 rounded-2xl border border-dashed border-line bg-paper p-5 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-2">
            <p className="text-sm leading-relaxed text-ink">
              Sprawdź wiedzę w krótkiej sesji ({questions.length} pytania):{' '}
              <strong>wybór odpowiedzi</strong>, <strong>uzupełnianie luk</strong> oraz{' '}
              <strong>poprawa błędu</strong>. Po każdej odpowiedzi dostaniesz natychmiastowe
              wyjaśnienie, a błędne pytania wrócą w pętli powtórkowej na końcu sesji.
            </p>
            {saved ? (
              <p className="text-xs font-medium text-ink-muted">
                Dotychczas zdobyte XP z tego tematu: <strong>{saved.xpEarned} XP</strong>.
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={startSession}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sage px-6 py-3 text-sm font-bold text-white shadow-xs transition-transform hover:bg-sage-dark active:translate-y-px"
          >
            <span>{saved ? 'Powtórz sesję' : 'Rozpocznij fiszki'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {phase === 'retry-interlude' ? (
        <div className="space-y-4 rounded-2xl border border-amber-border/60 bg-amber-soft/70 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-demo text-white">
            <RefreshCcw className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="font-display text-2xl font-bold text-amber-950">
            Czas na powtórkę błędów ({retryQueue.length})
          </h3>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-amber-950/90">
            Świetna robota z pierwszą rundą! Teraz wróćmy jeszcze raz do pytań, w których pojawiła
            się pomyłka — dzięki temu lepiej utrwalisz wiedzę.
          </p>
          <button
            type="button"
            onClick={startRetryRound}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-demo px-6 py-3 text-sm font-bold text-white hover:bg-amber-800"
          >
            <span>Powtórz błędne pytania</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {phase === 'active' && current ? (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
              <span>
                {round === 'retry' ? 'Runda powtórki błędów' : 'Runda główna'} · Pytanie{' '}
                {currentIndex + 1} z {totalInQueue}
              </span>
              <span className="rounded-md bg-paper-strong px-2 py-0.5 text-ink">
                {QUESTION_TYPE_LABELS[current.type]}
              </span>
            </div>
            <progress
              className={`quiz-progress ${round === 'retry' ? 'is-retry' : ''}`}
              max={totalInQueue}
              value={progressValue}
              aria-label={`Postęp sesji: ${progressValue} z ${totalInQueue}`}
            />
          </div>

          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold leading-snug text-ink">
              {current.prompt}
            </h3>

            {current.type === 'error-fix' ? (
              <div className="rounded-xl border border-burgundy/40 bg-burgundy-soft p-4">
                <p className="mb-1 text-xs font-bold uppercase tracking-wider text-burgundy-dark">
                  Zdanie z błędem do poprawy:
                </p>
                <p className="text-sm font-medium italic text-ink">„{current.faultySentence}”</p>
              </div>
            ) : null}

            {current.type === 'cloze' ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-line bg-paper p-4 text-base leading-relaxed text-ink">
                  <span>{current.sentenceBefore}</span>
                  <span
                    className={`mx-1 inline-flex min-w-28 items-center justify-center rounded-lg border-b-2 px-3 py-0.5 font-bold ${
                      selectedWord
                        ? answered
                          ? wasCorrect
                            ? 'border-sage bg-sage-soft text-sage-dark'
                            : 'border-burgundy bg-burgundy-soft text-burgundy-dark'
                          : 'border-ink bg-surface text-ink'
                        : 'border-ink-muted bg-paper-strong text-ink-muted'
                    }`}
                  >
                    {selectedWord ?? '________'}
                  </span>
                  <span>{current.sentenceAfter}</span>
                </div>

                <div className="flex flex-wrap gap-2" role="group" aria-label="Bank słów do wyboru">
                  {current.wordBank.map((word) => {
                    const active = selectedWord === word;
                    return (
                      <button
                        key={word}
                        type="button"
                        disabled={answered}
                        aria-pressed={active}
                        onClick={() => setSelectedWord(word)}
                        className={`min-h-12 rounded-xl border-2 px-4 py-2 text-sm font-semibold transition-colors ${
                          active
                            ? 'border-ink bg-ink text-paper'
                            : 'border-line bg-surface text-ink hover:border-ink/40 hover:bg-paper-strong'
                        } disabled:cursor-default disabled:opacity-80`}
                      >
                        {word}
                      </button>
                    );
                  })}
                  {selectedWord && !answered ? (
                    <button
                      type="button"
                      onClick={() => setSelectedWord(null)}
                      className="min-h-12 rounded-xl border border-dashed border-line px-3 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
                    >
                      Wyczyść lukę
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="grid gap-2.5" role="group" aria-label="Dostępne odpowiedzi">
                {current.options.map((opt, idx) => {
                  const active = selectedIndex === idx;
                  const isCorrectOption = idx === current.correctIndex;
                  let style =
                    'border-line bg-surface text-ink hover:border-ink/40 hover:bg-paper-strong';
                  if (answered) {
                    if (isCorrectOption) {
                      style = 'border-sage bg-sage-soft text-sage-dark';
                    } else if (active) {
                      style = 'border-burgundy bg-burgundy-soft text-burgundy-dark';
                    } else {
                      style = 'border-line bg-paper text-ink-muted opacity-75';
                    }
                  } else if (active) {
                    style = 'border-ink bg-paper-strong text-ink ring-1 ring-ink';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      aria-pressed={active}
                      onClick={() => setSelectedIndex(idx)}
                      className={`flex min-h-12 items-start gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition-colors disabled:cursor-default ${style}`}
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs font-bold"
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div aria-live="polite" className="min-h-4">
            {answered ? (
              <div
                className={`rounded-2xl border-2 p-4 ${
                  wasCorrect
                    ? 'border-sage bg-sage-soft text-sage-dark'
                    : 'border-burgundy bg-burgundy-soft text-burgundy-dark'
                }`}
              >
                <p className="flex items-center gap-2 text-sm font-bold">
                  {wasCorrect ? (
                    <>
                      <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Świetnie! Poprawna odpowiedź.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span>Nie tym razem — to pytanie wróci na końcu w powtórce błędów.</span>
                    </>
                  )}
                </p>
                {!wasCorrect ? (
                  <p className="mt-2 text-sm font-semibold text-ink">
                    Poprawna odpowiedź: {getCorrectText(current)}
                  </p>
                ) : null}
                <p className="mt-1.5 text-sm leading-relaxed text-ink">{current.explanation}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setPhase('intro')}
              className="text-xs font-semibold text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              Przerwij sesję
            </button>

            {!answered ? (
              <button
                type="button"
                disabled={!canCheck}
                onClick={handleCheck}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-ink px-6 py-2.5 text-sm font-bold text-paper transition-colors hover:bg-ink/90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sprawdź odpowiedź
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void handleNext()}
                className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold text-white ${
                  wasCorrect ? 'bg-sage hover:bg-sage-dark' : 'bg-burgundy hover:bg-burgundy-dark'
                }`}
              >
                <span>
                  {currentIndex + 1 < queue.length
                    ? 'Dalej'
                    : retryQueue.length > 0
                      ? 'Przejdź do powtórki błędów'
                      : 'Zobacz podsumowanie'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      ) : null}

      {phase === 'summary' ? (
        <div className="space-y-5 rounded-2xl border border-sage/50 bg-sage-soft/70 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage text-white shadow-xs">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-bold text-ink">Sesja ukończona!</h3>
            <p className="mt-1 text-sm text-ink-muted">
              Wszystkie pytania (w tym ewentualne powtórki błędów) zostały opanowane poprawnie.
            </p>
          </div>
          <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Celność (1. próba)
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-sage-dark">
                {Math.round((firstTryCorrect / questions.length) * 100)}%
              </p>
            </div>
            <div className="rounded-xl border border-line bg-surface p-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
                Zdobyte XP
              </p>
              <p className="mt-1 font-display text-2xl font-bold text-burgundy">+{earnedXp}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={startSession}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-5 py-2.5 text-sm font-bold text-paper hover:bg-ink/90"
          >
            <RefreshCcw className="h-4 w-4" aria-hidden="true" />
            <span>Powtórz jeszcze raz</span>
          </button>
        </div>
      ) : null}
    </section>
  );
}
