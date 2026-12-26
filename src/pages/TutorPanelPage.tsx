import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Lock,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { ModalDialog } from '../components/ModalDialog';
import { usePlatform } from '../context/PlatformContext';
import { READINGS } from '../data/epochsAndReadings';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import type {
  CreateMaterialInput,
  CurriculumScope,
  Material,
  MaterialFileType,
  MaterialTargetType,
  SchoolLevel,
} from '../types/domain';

const EMPTY_FORM: CreateMaterialInput = {
  title: '',
  description: '',
  fileName: '',
  fileType: 'PDF',
  fileSizeLabel: '650 KB',
  level: 'lo',
  scope: 'podstawowy',
  targetType: 'reading',
  targetId: 'lo-lalka',
  sampleContent: '# Notatka demo\n\nWpisz tutaj skrót treści materiału do pobrania w trybie demo.',
};

export function TutorPanelPage() {
  const {
    canAccessTutorPanel,
    materials,
    students,
    accessGrants,
    accessRequests,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    grantAccess,
    revokeAccess,
    resolveAccessRequest,
    switchDemoUser,
  } = usePlatform();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState<CreateMaterialInput>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null);

  useEffect(() => {
    document.title = 'Panel Korepetytora | Polski z Klasą';
  }, []);

  if (!canAccessTutorPanel) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="space-y-4 rounded-3xl border border-burgundy/40 bg-burgundy-soft p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-burgundy" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-ink">
            Dostęp tylko dla Korepetytora
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Zarządzanie plikami oraz nadawanie dostępów uczniom znajduje się w panelu korepetytora.
            Przełącz konto w pasku u góry, aby przetestować ten widok.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void switchDemoUser('tutor-1')}
              className="min-h-11 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white hover:bg-burgundy-dark"
            >
              Przełącz na Korepetytora (demo)
            </button>
            <Link
              to="/katalog"
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink"
            >
              Wróć do katalogu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingRequests = accessRequests.filter((r) => r.status === 'pending');

  const openCreateModal = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEditModal = (m: Material) => {
    setEditing(m);
    setForm({
      title: m.title,
      description: m.description,
      fileName: m.fileName,
      fileType: m.fileType,
      fileSizeLabel: m.fileSizeLabel,
      level: m.level,
      scope: m.scope,
      targetType: m.targetType,
      targetId: m.targetId,
      sampleContent: m.sampleContent,
    });
    setFormOpen(true);
  };

  const targetOptions =
    form.targetType === 'reading'
      ? READINGS.filter((r) => r.level === form.level).map((r) => ({
          id: r.id,
          label: `${r.title} (${r.author})`,
        }))
      : GRAMMAR_TOPICS.filter((g) => g.level === form.level).map((g) => ({
          id: g.id,
          label: g.title,
        }));

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const safeTargetId = targetOptions.some((o) => o.id === form.targetId)
      ? form.targetId
      : (targetOptions[0]?.id ?? '');

    const payload: CreateMaterialInput = {
      ...form,
      targetId: safeTargetId,
      fileName:
        form.fileName.trim() ||
        `${form.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'material'}.txt`,
    };

    if (editing) {
      await updateMaterial(editing.id, payload);
    } else {
      await createMaterial(payload);
    }
    setFormOpen(false);
    setEditing(null);
  };

  const resolveTargetLabel = (m: Material) => {
    if (m.targetType === 'reading') {
      const r = READINGS.find((item) => item.id === m.targetId);
      return r ? `Lektura: ${r.title}` : m.targetId;
    }
    const g = GRAMMAR_TOPICS.find((item) => item.id === m.targetId);
    return g ? `Gramatyka: ${g.title}` : m.targetId;
  };

  const hasGrant = (materialId: string, studentId: string) =>
    accessGrants.some((g) => g.materialId === materialId && g.studentId === studentId);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-burgundy">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>Strefa prowadzącego</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
            Panel Korepetytora
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Dodawaj, edytuj i usuwaj materiały oraz przyznawaj lub odbieraj dostęp poszczególnym
            uczniom. Sekcja administracyjna jest celowo oddzielona i ukryta dla tej roli.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-burgundy-dark"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Dodaj nowy materiał</span>
        </button>
      </div>

      {/* Statystyki */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Wszystkie materiały
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{materials.length}</p>
        </div>
        <div className="rounded-2xl border border-amber-border/50 bg-amber-soft/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
            Oczekujące prośby o dostęp
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-amber-950">
            {pendingRequests.length}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Aktywni uczniowie
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{students.length}</p>
        </div>
      </div>

      {/* Sekcja 1: Prośby o dostęp */}
      <section aria-labelledby="requests-heading" className="space-y-4">
        <h2 id="requests-heading" className="flex items-center gap-2 font-display text-2xl font-bold text-ink">
          <Clock className="h-5 w-5 text-amber-demo" aria-hidden="true" />
          <span>Oczekujące prośby uczniów ({pendingRequests.length})</span>
        </h2>

        {pendingRequests.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-6 text-sm text-ink-muted">
            Brak nowych próśb o dostęp. Wszystko na bieżąco!
          </div>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {pendingRequests.map((req) => {
              const student = students.find((s) => s.id === req.studentId);
              const material = materials.find((m) => m.id === req.materialId);
              return (
                <li
                  key={req.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-border/50 bg-surface p-5 shadow-xs"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wide text-amber-demo">
                      {student?.name ?? req.studentId}
                    </p>
                    <p className="font-display text-lg font-bold text-ink">
                      {material?.title ?? req.materialId}
                    </p>
                    {req.note ? (
                      <p className="rounded-lg bg-paper p-2.5 text-sm italic text-ink-muted">
                        „{req.note}”
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void resolveAccessRequest(req.id, 'approved')}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-sage px-4 py-2 text-xs font-bold text-white hover:bg-sage-dark"
                    >
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Przyznaj dostęp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void resolveAccessRequest(req.id, 'rejected')}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-burgundy/40 bg-burgundy-soft px-4 py-2 text-xs font-bold text-burgundy-dark hover:bg-burgundy hover:text-white"
                    >
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Odrzuć</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Sekcja 2: Tabela materiałów i macierz dostępów */}
      <section aria-labelledby="materials-matrix-heading" className="space-y-4">
        <h2 id="materials-matrix-heading" className="font-display text-2xl font-bold text-ink">
          Materiały i uprawnienia uczniów
        </h2>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="tutor-table-caption"
          className="table-wrapper"
        >
          <table className="responsive-table">
            <caption id="tutor-table-caption">
              Lista plików dydaktycznych z przełącznikami dostępu dla uczniów
            </caption>
            <thead>
              <tr>
                <th scope="col">Materiał</th>
                <th scope="col">Poziom / Powiązanie</th>
                {students.map((student) => (
                  <th key={student.id} scope="col">
                    {student.name.split(' (')[0]}
                  </th>
                ))}
                <th scope="col">Akcje</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m) => (
                <tr key={m.id}>
                  <th scope="row" className="max-w-xs">
                    <div className="space-y-0.5">
                      <p className="font-bold text-ink">{m.title}</p>
                      <p className="text-xs font-normal text-ink-muted">
                        {m.fileType} · {m.fileSizeLabel} · {m.fileName}
                      </p>
                    </div>
                  </th>
                  <td data-label="Powiązanie" className="text-xs text-ink-muted">
                    <span className="inline-block rounded bg-paper-strong px-2 py-0.5 font-bold uppercase text-ink">
                      {m.level} · {m.scope}
                    </span>
                    <div className="mt-1">{resolveTargetLabel(m)}</div>
                  </td>
                  {students.map((student) => {
                    const granted = hasGrant(m.id, student.id);
                    const shortName = student.name.split(' (')[0];
                    return (
                      <td key={student.id} data-label={shortName}>
                        <button
                          type="button"
                          aria-pressed={granted}
                          onClick={() =>
                            void (granted
                              ? revokeAccess(m.id, student.id)
                              : grantAccess(m.id, student.id))
                          }
                          aria-label={`${granted ? 'Odbierz dostęp' : 'Przyznaj dostęp'}: ${shortName} do ${m.title}`}
                          className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                            granted
                              ? 'border-sage bg-sage-soft text-sage-dark hover:bg-sage hover:text-white'
                              : 'border-line bg-paper text-ink-muted hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy-dark'
                          }`}
                        >
                          {granted ? (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Ma dostęp</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Przyznaj</span>
                            </>
                          )}
                        </button>
                      </td>
                    );
                  })}
                  <td data-label="Akcje">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(m)}
                        aria-label={`Edytuj ${m.title}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edytuj</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(m)}
                        aria-label={`Usuń ${m.title}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark hover:bg-burgundy hover:text-white"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Usuń</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dialog dodawania/edycji materiału */}
      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edytuj materiał dydaktyczny' : 'Dodaj nowy materiał'}
        description="W trybie demo zapis odbywa się lokalnie (w produkcji trafi do tabeli materials i prywatnego Supabase Storage)."
        wide
      >
        <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="mat-title" className="mb-1 block text-sm font-semibold text-ink">
                Tytuł materiału
              </label>
              <input
                id="mat-title"
                type="text"
                required
                autoFocus
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mat-desc" className="mb-1 block text-sm font-semibold text-ink">
                Krótki opis
              </label>
              <textarea
                id="mat-desc"
                rows={2}
                required
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="w-full rounded-lg border border-line bg-paper p-3 text-sm text-ink"
              />
            </div>

            <div>
              <label htmlFor="mat-level" className="mb-1 block text-sm font-semibold text-ink">
                Poziom szkoły
              </label>
              <select
                id="mat-level"
                value={form.level}
                onChange={(e) => {
                  const nextLevel = e.target.value as SchoolLevel;
                  setForm((f) => ({
                    ...f,
                    level: nextLevel,
                    scope: nextLevel === 'sp' ? 'e8' : 'podstawowy',
                  }));
                }}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="lo">Szkoła średnia (LO / Technikum)</option>
                <option value="sp">Szkoła podstawowa (SP)</option>
              </select>
            </div>

            <div>
              <label htmlFor="mat-scope" className="mb-1 block text-sm font-semibold text-ink">
                Zakres
              </label>
              <select
                id="mat-scope"
                value={form.scope}
                onChange={(e) => setForm((f) => ({ ...f, scope: e.target.value as CurriculumScope }))}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="podstawowy">Podstawowy</option>
                <option value="rozszerzony">Rozszerzony</option>
                <option value="e8">Egzamin E8 (SP)</option>
              </select>
            </div>

            <div>
              <label htmlFor="mat-target-type" className="mb-1 block text-sm font-semibold text-ink">
                Przypnij do kategorii
              </label>
              <select
                id="mat-target-type"
                value={form.targetType}
                onChange={(e) =>
                  setForm((f) => ({ ...f, targetType: e.target.value as MaterialTargetType }))
                }
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="reading">Lektura</option>
                <option value="grammar">Gramatyka i kultura języka</option>
              </select>
            </div>

            <div>
              <label htmlFor="mat-target-id" className="mb-1 block text-sm font-semibold text-ink">
                Konkretny temat
              </label>
              <select
                id="mat-target-id"
                value={targetOptions.some((o) => o.id === form.targetId) ? form.targetId : targetOptions[0]?.id ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, targetId: e.target.value }))}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                {targetOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mat-type" className="mb-1 block text-sm font-semibold text-ink">
                Typ pliku
              </label>
              <select
                id="mat-type"
                value={form.fileType}
                onChange={(e) => setForm((f) => ({ ...f, fileType: e.target.value as MaterialFileType }))}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="PDF">PDF</option>
                <option value="DOCX">DOCX</option>
                <option value="NOTATKA">NOTATKA</option>
              </select>
            </div>

            <div>
              <label htmlFor="mat-filename" className="mb-1 block text-sm font-semibold text-ink">
                Nazwa pliku (opcjonalnie)
              </label>
              <input
                id="mat-filename"
                type="text"
                value={form.fileName}
                onChange={(e) => setForm((f) => ({ ...f, fileName: e.target.value }))}
                placeholder="np. motywy-wesele.txt"
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mat-content" className="mb-1 block text-sm font-semibold text-ink">
                Treść podglądu / pliku demo
              </label>
              <textarea
                id="mat-content"
                rows={4}
                required
                value={form.sampleContent}
                onChange={(e) => setForm((f) => ({ ...f, sampleContent: e.target.value }))}
                className="w-full rounded-lg border border-line bg-paper p-3 font-mono text-xs text-ink"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="min-h-10 rounded-lg bg-burgundy px-5 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
            >
              {editing ? 'Zapisz zmiany' : 'Dodaj materiał'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Dialog potwierdzenia usunięcia — bezpieczny przycisk z autofocus (Modern Web Guidance) */}
      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Usunąć ten materiał?"
        description={
          deleteTarget
            ? `Plik „${deleteTarget.title}” oraz powiązane uprawnienia uczniów zostaną usunięte.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteTarget(null)}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTarget) void deleteMaterial(deleteTarget.id);
              setDeleteTarget(null);
            }}
            className="min-h-10 rounded-lg bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            Usuń materiał
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}
