import { useEffect, useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { usePlatform } from '../context/PlatformContext';
import type {
  CurriculumScope,
  GrammarMistake,
  GrammarRule,
  GrammarTopic,
  QuizQuestion,
  Reading,
  ReadingCharacter,
  UpsertQuizQuestionInput,
} from '../types/domain';
import { ModalDialog } from './ModalDialog';

// =====================================================================
// 1. Edytor lektury (dodawanie i edycja)
// =====================================================================
interface ReadingEditorDialogProps {
  open: boolean;
  onClose: () => void;
  reading?: Reading | null;
}

export function ReadingEditorDialog({ open, onClose, reading }: ReadingEditorDialogProps) {
  const { epochs, saveReading } = usePlatform();
  const sortedEpochs = [...epochs].sort((a, b) => a.order - b.order);

  const [epochId, setEpochId] = useState(sortedEpochs[0]?.id ?? 'lo-starozytnosc');
  const [scope, setScope] = useState<CurriculumScope>('podstawowy');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [shortSummary, setShortSummary] = useState('');
  const [fullSummary, setFullSummary] = useState('');
  const [motifsText, setMotifsText] = useState('');
  const [charactersText, setCharactersText] = useState('');
  const [examContextsText, setExamContextsText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (reading) {
      setEpochId(reading.epochId);
      setScope(reading.scope);
      setTitle(reading.title);
      setAuthor(reading.author);
      setGenre(reading.genre);
      setShortSummary(reading.shortSummary);
      setFullSummary(reading.fullSummary);
      setMotifsText(reading.motifs.join(', '));
      setCharactersText(reading.characters.map((c) => `${c.name} — ${c.role}`).join('\n'));
      setExamContextsText(reading.examContexts.join('\n'));
    } else {
      setEpochId(sortedEpochs[0]?.id ?? 'lo-starozytnosc');
      setScope('podstawowy');
      setTitle('');
      setAuthor('');
      setGenre('');
      setShortSummary('');
      setFullSummary('');
      setMotifsText('');
      setCharactersText('');
      setExamContextsText('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reading]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const motifs = motifsText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean);

      const characters: ReadingCharacter[] = charactersText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [namePart, ...rest] = line.split(/\s[—–-]\s|:/);
          return {
            name: (namePart ?? line).trim(),
            role: rest.join(' — ').trim() || 'Bohater utworu',
          };
        });

      const examContexts = examContextsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const saved = await saveReading({
        id: reading?.id,
        epochId: epochId || sortedEpochs[0]?.id || 'lo-starozytnosc',
        scope,
        title,
        author,
        genre,
        shortSummary,
        fullSummary,
        motifs,
        characters,
        examContexts,
      });
      if (saved) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={reading ? `Edytuj lekturę: ${reading.title}` : 'Dodaj nową lekturę'}
      description="Zmiany zapisują się bezpośrednio w bazie i są widoczne dla wszystkich zalogowanych uczniów."
      wide
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ed-read-title" className="mb-1 block text-sm font-semibold text-ink">
              Tytuł lektury
            </label>
            <input
              id="ed-read-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label htmlFor="ed-read-author" className="mb-1 block text-sm font-semibold text-ink">
              Autor
            </label>
            <input
              id="ed-read-author"
              type="text"
              required
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label htmlFor="ed-read-epoch" className="mb-1 block text-sm font-semibold text-ink">
              Epoka literacka
            </label>
            <select
              id="ed-read-epoch"
              value={epochId}
              onChange={(e) => setEpochId(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            >
              {sortedEpochs.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.order}. {ep.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ed-read-scope" className="mb-1 block text-sm font-semibold text-ink">
                Zakres
              </label>
              <select
                id="ed-read-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as CurriculumScope)}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="podstawowy">Podstawowy</option>
                <option value="rozszerzony">Rozszerzony</option>
              </select>
            </div>
            <div>
              <label htmlFor="ed-read-genre" className="mb-1 block text-sm font-semibold text-ink">
                Gatunek
              </label>
              <input
                id="ed-read-genre"
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="np. dramat, powieść"
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="ed-read-short" className="mb-1 block text-sm font-semibold text-ink">
            Krótkie streszczenie (rozwijane w katalogu)
          </label>
          <textarea
            id="ed-read-short"
            rows={2}
            required
            value={shortSummary}
            onChange={(e) => setShortSummary(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="ed-read-full" className="mb-1 block text-sm font-semibold text-ink">
            Pełne streszczenie i problematyka
          </label>
          <textarea
            id="ed-read-full"
            rows={5}
            required
            value={fullSummary}
            onChange={(e) => setFullSummary(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
          />
        </div>

        <div>
          <label htmlFor="ed-read-motifs" className="mb-1 block text-sm font-semibold text-ink">
            Motywy literackie (oddzielone przecinkami)
          </label>
          <input
            id="ed-read-motifs"
            type="text"
            value={motifsText}
            onChange={(e) => setMotifsText(e.target.value)}
            placeholder="miłość, władza, wina i kara"
            className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ed-read-chars" className="mb-1 block text-sm font-semibold text-ink">
              Bohaterowie (1 linia = Imię — rola)
            </label>
            <textarea
              id="ed-read-chars"
              rows={4}
              value={charactersText}
              onChange={(e) => setCharactersText(e.target.value)}
              placeholder={'Stanisław Wokulski — zamożny kupiec, romantyk i pozytywista\nIzabela Łęcka — arystokratka'}
              className="w-full rounded-lg border border-line bg-paper p-3 text-xs text-ink"
            />
          </div>
          <div>
            <label htmlFor="ed-read-ctx" className="mb-1 block text-sm font-semibold text-ink">
              Wskazówki maturalne (po 1 w linii)
            </label>
            <textarea
              id="ed-read-ctx"
              rows={4}
              value={examContextsText}
              onChange={(e) => setExamContextsText(e.target.value)}
              placeholder="Świetny przykład do tematów o marzeniach i rozczarowaniu."
              className="w-full rounded-lg border border-line bg-paper p-3 text-xs text-ink"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-lg bg-burgundy px-5 py-2 text-sm font-bold text-white hover:bg-burgundy-dark disabled:opacity-60"
          >
            {saving ? 'Zapisywanie…' : reading ? 'Zapisz zmiany' : 'Dodaj lekturę'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

// =====================================================================
// 2. Edytor działu gramatyki i kultury języka
// =====================================================================
interface GrammarEditorDialogProps {
  open: boolean;
  onClose: () => void;
  topic?: GrammarTopic | null;
}

export function GrammarEditorDialog({ open, onClose, topic }: GrammarEditorDialogProps) {
  const { saveGrammarTopic } = usePlatform();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [scope, setScope] = useState<CurriculumScope>('podstawowy');
  const [shortSummary, setShortSummary] = useState('');
  const [rules, setRules] = useState<GrammarRule[]>([]);
  const [mistakes, setMistakes] = useState<GrammarMistake[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (topic) {
      setTitle(topic.title);
      setCategory(topic.category);
      setScope(topic.scope);
      setShortSummary(topic.shortSummary);
      setRules(topic.rules.length > 0 ? [...topic.rules] : [{ heading: '', explanation: '', example: '' }]);
      setMistakes(
        topic.commonMistakes.length > 0
          ? [...topic.commonMistakes]
          : [{ wrong: '', right: '', why: '' }],
      );
    } else {
      setTitle('');
      setCategory('Kultura języka');
      setScope('podstawowy');
      setShortSummary('');
      setRules([{ heading: '', explanation: '', example: '' }]);
      setMistakes([{ wrong: '', right: '', why: '' }]);
    }
  }, [open, topic]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveGrammarTopic({
        id: topic?.id,
        title,
        category,
        scope,
        shortSummary,
        rules: rules.filter((r) => r.heading.trim().length > 0),
        commonMistakes: mistakes.filter((m) => m.wrong.trim().length > 0),
      });
      if (saved) onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={topic ? `Edytuj dział: ${topic.title}` : 'Dodaj nowy dział gramatyki'}
      description="Zapisz zasady, przykłady oraz zestawienie typowych błędów językowych."
      wide
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ed-gram-title" className="mb-1 block text-sm font-semibold text-ink">
              Tytuł działu
            </label>
            <input
              id="ed-gram-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ed-gram-cat" className="mb-1 block text-sm font-semibold text-ink">
                Kategoria
              </label>
              <input
                id="ed-gram-cat"
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="ed-gram-scope" className="mb-1 block text-sm font-semibold text-ink">
                Zakres
              </label>
              <select
                id="ed-gram-scope"
                value={scope}
                onChange={(e) => setScope(e.target.value as CurriculumScope)}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="podstawowy">Podstawowy</option>
                <option value="rozszerzony">Rozszerzony</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <label htmlFor="ed-gram-short" className="mb-1 block text-sm font-semibold text-ink">
            Krótki opis działu
          </label>
          <textarea
            id="ed-gram-short"
            rows={2}
            required
            value={shortSummary}
            onChange={(e) => setShortSummary(e.target.value)}
            className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
          />
        </div>

        {/* Zasady */}
        <div className="space-y-3 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Zasady w pigułce ({rules.length})</h3>
            <button
              type="button"
              onClick={() => setRules((prev) => [...prev, { heading: '', explanation: '', example: '' }])}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dodaj zasadę</span>
            </button>
          </div>
          {rules.map((rule, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-line bg-paper p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Nagłówek zasady ${idx + 1}`}
                  placeholder="Nagłówek zasady"
                  value={rule.heading}
                  onChange={(e) =>
                    setRules((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, heading: e.target.value } : r)),
                    )
                  }
                  className="min-h-9 grow rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink"
                />
                {rules.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Usuń zasadę ${idx + 1}`}
                    onClick={() => setRules((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-burgundy/40 bg-burgundy-soft text-burgundy-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <textarea
                rows={2}
                aria-label={`Wyjaśnienie zasady ${idx + 1}`}
                placeholder="Wyjaśnienie"
                value={rule.explanation}
                onChange={(e) =>
                  setRules((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, explanation: e.target.value } : r)),
                  )
                }
                className="w-full rounded-lg border border-line bg-surface p-2 text-xs text-ink"
              />
              <input
                type="text"
                aria-label={`Przykład zasady ${idx + 1}`}
                placeholder="Przykład użycia"
                value={rule.example}
                onChange={(e) =>
                  setRules((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, example: e.target.value } : r)),
                  )
                }
                className="min-h-9 w-full rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink"
              />
            </div>
          ))}
        </div>

        {/* Typowe błędy */}
        <div className="space-y-3 border-t border-line pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ink">Typowe błędy ({mistakes.length})</h3>
            <button
              type="button"
              onClick={() => setMistakes((prev) => [...prev, { wrong: '', right: '', why: '' }])}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-paper px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dodaj błąd</span>
            </button>
          </div>
          {mistakes.map((m, idx) => (
            <div key={idx} className="grid gap-2 rounded-xl border border-line bg-paper p-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label={`Błędna forma ${idx + 1}`}
                  placeholder="Forma błędna"
                  value={m.wrong}
                  onChange={(e) =>
                    setMistakes((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, wrong: e.target.value } : item)),
                    )
                  }
                  className="min-h-9 grow rounded-lg border border-burgundy/30 bg-surface px-2.5 py-1 text-xs text-ink"
                />
                {mistakes.length > 1 ? (
                  <button
                    type="button"
                    aria-label={`Usuń błąd ${idx + 1}`}
                    onClick={() => setMistakes((prev) => prev.filter((_, i) => i !== idx))}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-burgundy/40 bg-burgundy-soft text-burgundy-dark"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
              <input
                type="text"
                aria-label={`Poprawna forma ${idx + 1}`}
                placeholder="Forma poprawna"
                value={m.right}
                onChange={(e) =>
                  setMistakes((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, right: e.target.value } : item)),
                  )
                }
                className="min-h-9 w-full rounded-lg border border-sage/30 bg-surface px-2.5 py-1 text-xs text-ink"
              />
              <input
                type="text"
                aria-label={`Wyjaśnienie błędu ${idx + 1}`}
                placeholder="Dlaczego?"
                value={m.why}
                onChange={(e) =>
                  setMistakes((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, why: e.target.value } : item)),
                  )
                }
                className="min-h-9 w-full rounded-lg border border-line bg-surface px-2.5 py-1 text-xs text-ink"
              />
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 border-t border-line pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-lg bg-sage px-5 py-2 text-sm font-bold text-white hover:bg-sage-dark disabled:opacity-60"
          >
            {saving ? 'Zapisywanie…' : topic ? 'Zapisz zmiany' : 'Dodaj dział'}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

// =====================================================================
// 3. Edytor fiszek / pytań do powtórek dla danego topicKey
// =====================================================================
interface QuizEditorDialogProps {
  open: boolean;
  onClose: () => void;
  topicKey: string;
  topicTitle: string;
}

export function QuizEditorDialog({ open, onClose, topicKey, topicTitle }: QuizEditorDialogProps) {
  const { quizQuestionsByTopic, saveQuizQuestion, deleteQuizQuestion } = usePlatform();
  const questions = quizQuestionsByTopic[topicKey] ?? [];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [qType, setQType] = useState<QuizQuestion['type']>('choice');
  const [prompt, setPrompt] = useState('');
  const [explanation, setExplanation] = useState('');
  // choice / error-fix
  const [optionsText, setOptionsText] = useState('');
  const [correctIndex, setCorrectIndex] = useState(0);
  const [faultySentence, setFaultySentence] = useState('');
  // cloze
  const [sentenceBefore, setSentenceBefore] = useState('');
  const [sentenceAfter, setSentenceAfter] = useState('');
  const [wordBankText, setWordBankText] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setQType('choice');
    setPrompt('');
    setExplanation('');
    setOptionsText('');
    setCorrectIndex(0);
    setFaultySentence('');
    setSentenceBefore('');
    setSentenceAfter('');
    setWordBankText('');
    setCorrectAnswer('');
  };

  useEffect(() => {
    if (open) resetForm();
  }, [open, topicKey]);

  const loadForEdit = (q: QuizQuestion) => {
    setEditingId(q.id);
    setQType(q.type);
    setPrompt(q.prompt);
    setExplanation(q.explanation);
    if (q.type === 'cloze') {
      setSentenceBefore(q.sentenceBefore);
      setSentenceAfter(q.sentenceAfter);
      setWordBankText(q.wordBank.join(', '));
      setCorrectAnswer(q.correctAnswer);
    } else if (q.type === 'error-fix') {
      setFaultySentence(q.faultySentence);
      setOptionsText(q.options.join('\n'));
      setCorrectIndex(q.correctIndex);
    } else {
      setOptionsText(q.options.join('\n'));
      setCorrectIndex(q.correctIndex);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let payload: UpsertQuizQuestionInput;
      if (qType === 'cloze') {
        const wordBank = wordBankText
          .split(',')
          .map((w) => w.trim())
          .filter(Boolean);
        payload = {
          id: editingId ?? undefined,
          type: 'cloze',
          prompt: prompt.trim(),
          sentenceBefore,
          sentenceAfter,
          wordBank,
          correctAnswer: correctAnswer.trim() || wordBank[0] || '',
          explanation: explanation.trim(),
        };
      } else if (qType === 'error-fix') {
        const options = optionsText
          .split('\n')
          .map((o) => o.trim())
          .filter(Boolean);
        payload = {
          id: editingId ?? undefined,
          type: 'error-fix',
          prompt: prompt.trim(),
          faultySentence: faultySentence.trim(),
          options,
          correctIndex: Math.min(Math.max(0, correctIndex), Math.max(0, options.length - 1)),
          explanation: explanation.trim(),
        };
      } else {
        const options = optionsText
          .split('\n')
          .map((o) => o.trim())
          .filter(Boolean);
        payload = {
          id: editingId ?? undefined,
          type: 'choice',
          prompt: prompt.trim(),
          options,
          correctIndex: Math.min(Math.max(0, correctIndex), Math.max(0, options.length - 1)),
          explanation: explanation.trim(),
        };
      }

      const saved = await saveQuizQuestion(topicKey, payload);
      if (saved) resetForm();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`Edytor fiszek: ${topicTitle}`}
      description={`Zestaw zawiera aktualnie ${questions.length} pytań (${topicKey}).`}
      wide
    >
      <div className="space-y-6">
        {/* Lista istniejących pytań */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Istniejące pytania
          </h3>
          {questions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-paper p-4 text-xs text-ink-muted">
              Brak pytań w tym zestawie. Dodaj pierwsze pytanie poniżej.
            </p>
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto pr-1">
              {questions.map((q, idx) => (
                <li
                  key={q.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3 text-xs ${
                    editingId === q.id
                      ? 'border-burgundy bg-burgundy-soft/60'
                      : 'border-line bg-paper'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-surface px-1.5 py-0.5 text-[10px] font-bold uppercase text-ink-muted">
                      #{idx + 1} · {q.type === 'choice' ? 'Wybór' : q.type === 'cloze' ? 'Luka' : 'Poprawa błędu'}
                    </span>
                    <p className="mt-1 font-semibold text-ink">{q.prompt}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      type="button"
                      onClick={() => loadForEdit(q)}
                      aria-label={`Edytuj pytanie ${idx + 1}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-line bg-surface px-2 font-semibold text-ink hover:bg-paper-strong"
                    >
                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                      <span>Edytuj</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteQuizQuestion(q.id, topicKey)}
                      aria-label={`Usuń pytanie ${idx + 1}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-burgundy/40 bg-burgundy-soft text-burgundy-dark hover:bg-burgundy hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Formularz dodawania / edycji pytania */}
        <form onSubmit={(e) => void handleSave(e)} className="space-y-3 border-t border-line pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-ink">
              {editingId ? 'Edytuj wybrane pytanie' : 'Dodaj nowe pytanie'}
            </h3>
            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-burgundy underline"
              >
                Anuluj edycję (dodaj nowe)
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="qz-type" className="mb-1 block text-xs font-semibold text-ink">
                Typ pytania
              </label>
              <select
                id="qz-type"
                value={qType}
                onChange={(e) => setQType(e.target.value as QuizQuestion['type'])}
                className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
              >
                <option value="choice">Wybór odpowiedzi (A/B/C/D)</option>
                <option value="cloze">Uzupełnij lukę</option>
                <option value="error-fix">Popraw błąd w zdaniu</option>
              </select>
            </div>
            <div>
              <label htmlFor="qz-prompt" className="mb-1 block text-xs font-semibold text-ink">
                Polecenie / treść pytania
              </label>
              <input
                id="qz-prompt"
                type="text"
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
              />
            </div>
          </div>

          {qType === 'cloze' ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="qz-before" className="mb-1 block text-xs font-semibold text-ink">
                  Tekst przed luką
                </label>
                <input
                  id="qz-before"
                  type="text"
                  required
                  value={sentenceBefore}
                  onChange={(e) => setSentenceBefore(e.target.value)}
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="qz-after" className="mb-1 block text-xs font-semibold text-ink">
                  Tekst po luce
                </label>
                <input
                  id="qz-after"
                  type="text"
                  value={sentenceAfter}
                  onChange={(e) => setSentenceAfter(e.target.value)}
                  placeholder="."
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="qz-bank" className="mb-1 block text-xs font-semibold text-ink">
                  Bank słów (oddzielone przecinkami)
                </label>
                <input
                  id="qz-bank"
                  type="text"
                  required
                  value={wordBankText}
                  onChange={(e) => setWordBankText(e.target.value)}
                  placeholder="katharsis, ironia, groteska, parabola"
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
                />
              </div>
              <div>
                <label htmlFor="qz-correct-word" className="mb-1 block text-xs font-semibold text-ink">
                  Poprawne słowo (z banku słów)
                </label>
                <input
                  id="qz-correct-word"
                  type="text"
                  required
                  value={correctAnswer}
                  onChange={(e) => setCorrectAnswer(e.target.value)}
                  placeholder="katharsis"
                  className="min-h-10 w-full rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {qType === 'error-fix' ? (
                <div>
                  <label htmlFor="qz-faulty" className="mb-1 block text-xs font-semibold text-ink">
                    Zdanie z błędem
                  </label>
                  <input
                    id="qz-faulty"
                    type="text"
                    required
                    value={faultySentence}
                    onChange={(e) => setFaultySentence(e.target.value)}
                    className="min-h-10 w-full rounded-lg border border-burgundy/30 bg-paper px-3 py-2 text-xs text-ink"
                  />
                </div>
              ) : null}

              <div>
                <label htmlFor="qz-options" className="mb-1 block text-xs font-semibold text-ink">
                  Opcje odpowiedzi (każda w nowej linii)
                </label>
                <textarea
                  id="qz-options"
                  rows={4}
                  required
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  placeholder={'Opcja 1 (indeks 0)\nOpcja 2 (indeks 1)\nOpcja 3 (indeks 2)'}
                  className="w-full rounded-lg border border-line bg-paper p-2.5 text-xs text-ink"
                />
              </div>

              <div>
                <label htmlFor="qz-correct-idx" className="mb-1 block text-xs font-semibold text-ink">
                  Numer poprawnej odpowiedzi (liczony od 1)
                </label>
                <input
                  id="qz-correct-idx"
                  type="number"
                  min={1}
                  max={6}
                  required
                  value={correctIndex + 1}
                  onChange={(e) => setCorrectIndex(Math.max(0, Number(e.target.value) - 1))}
                  className="min-h-10 w-32 rounded-lg border border-line bg-paper px-3 py-2 text-xs text-ink"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="qz-expl" className="mb-1 block text-xs font-semibold text-ink">
              Wyjaśnienie (pokazywane po odpowiedzi)
            </label>
            <textarea
              id="qz-expl"
              rows={2}
              required
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full rounded-lg border border-line bg-paper p-2.5 text-xs text-ink"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink"
            >
              Zamknij
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sage px-5 py-2 text-xs font-bold text-white hover:bg-sage-dark disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{saving ? 'Zapisywanie…' : editingId ? 'Zapisz pytanie' : 'Dodaj pytanie'}</span>
            </button>
          </div>
        </form>
      </div>
    </ModalDialog>
  );
}
