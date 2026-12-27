import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Edit3,
  FileText,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  XCircle,
} from 'lucide-react';
import {
  GrammarEditorDialog,
  QuizEditorDialog,
  ReadingEditorDialog,
} from '../components/ContentEditors';
import { ModalDialog } from '../components/ModalDialog';
import { usePlatform } from '../context/PlatformContext';
import type {
  CreateMaterialInput,
  CreateStudentInput,
  CurriculumScope,
  GrammarTopic,
  Material,
  MaterialFileType,
  MaterialTargetType,
  Reading,
} from '../types/domain';

const EMPTY_MATERIAL: CreateMaterialInput = {
  title: '',
  description: '',
  fileName: '',
  fileType: 'PDF',
  fileSizeLabel: '—',
  level: 'lo',
  scope: 'podstawowy',
  targetType: 'reading',
  targetId: '',
  sampleContent: '',
};

const EMPTY_STUDENT: CreateStudentInput = {
  name: '',
  email: '',
  classLabel: '3 LO — matura podstawowa',
  authProvider: 'google',
};

type PanelTab = 'permissions' | 'materials' | 'content';
type StudentScopeFilter = 'mine' | 'all';
type PermissionTab = 'materials' | 'quizzes';
type QuizFilterType = 'all' | 'reading' | 'grammar';

export function TutorPanelPage() {
  const {
    modeInfo,
    currentUser,
    canAccessTutorPanel,
    tutors,
    students,
    myStudents,
    readings,
    grammarTopics,
    quizQuestionsByTopic,
    materials,
    accessGrants,
    quizAccessGrants,
    accessRequests,
    addStudent,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    deleteReading,
    deleteGrammarTopic,
    grantAccess,
    revokeAccess,
    grantQuizAccess,
    revokeQuizAccess,
    resolveAccessRequest,
    switchDemoUser,
    openLoginDialog,
  } = usePlatform();

  const isDemo = modeInfo.mode === 'demo';
  const [panelTab, setPanelTab] = useState<PanelTab>('permissions');
  const [studentFilter, setStudentFilter] = useState<StudentScopeFilter>('mine');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [permTab, setPermTab] = useState<PermissionTab>('materials');
  const [quizFilter, setQuizFilter] = useState<QuizFilterType>('all');

  // Pliki / materiały CRUD + upload
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState<CreateMaterialInput>(EMPTY_MATERIAL);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [savingMaterial, setSavingMaterial] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Material | null>(null);

  // Nowy uczeń
  const [studentDialogOpen, setStudentDialogOpen] = useState(false);
  const [studentForm, setStudentForm] = useState<CreateStudentInput>(EMPTY_STUDENT);

  // Edytory treści CMS
  const [readingEditorOpen, setReadingEditorOpen] = useState(false);
  const [editingReading, setEditingReading] = useState<Reading | null>(null);
  const [grammarEditorOpen, setGrammarEditorOpen] = useState(false);
  const [editingGrammar, setEditingGrammar] = useState<GrammarTopic | null>(null);
  const [quizEditorTarget, setQuizEditorTarget] = useState<{
    topicKey: string;
    title: string;
  } | null>(null);
  const [deleteReadingTarget, setDeleteReadingTarget] = useState<Reading | null>(null);
  const [deleteGrammarTarget, setDeleteGrammarTarget] = useState<GrammarTopic | null>(null);

  useEffect(() => {
    document.title = 'Panel Korepetytora | Polski z Klasą';
  }, []);

  const displayedStudents = studentFilter === 'mine' ? myStudents : students;

  useEffect(() => {
    if (displayedStudents.length === 0) {
      setSelectedStudentId('');
      return;
    }
    if (!displayedStudents.some((s) => s.id === selectedStudentId)) {
      setSelectedStudentId(displayedStudents[0].id);
    }
  }, [displayedStudents, selectedStudentId]);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [selectedStudentId, students],
  );

  const allQuizTopics = useMemo(
    () => [
      ...readings.map((r) => ({
        topicKey: `reading:${r.id}`,
        title: r.title,
        subtitle: r.author,
        kind: 'reading' as const,
        scope: r.scope,
      })),
      ...grammarTopics.map((g) => ({
        topicKey: `grammar:${g.id}`,
        title: g.title,
        subtitle: g.category,
        kind: 'grammar' as const,
        scope: g.scope,
      })),
    ],
    [readings, grammarTopics],
  );

  const filteredQuizTopics = useMemo(
    () =>
      quizFilter === 'all'
        ? allQuizTopics
        : allQuizTopics.filter((t) => t.kind === quizFilter),
    [allQuizTopics, quizFilter],
  );

  if (!canAccessTutorPanel) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="space-y-4 rounded-3xl border border-burgundy/40 bg-burgundy-soft p-8 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-burgundy" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-ink">
            Dostęp tylko dla Korepetytora
          </h1>
          <p className="text-sm leading-relaxed text-ink-muted">
            Zarządzanie uczniami, plikami, treściami lektur oraz dostępem do fiszek znajduje się w
            panelu korepetytora (Oliwia, Martyna, Monika).
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            {isDemo ? (
              <button
                type="button"
                onClick={() => void switchDemoUser('tutor-oliwia')}
                className="min-h-11 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white hover:bg-burgundy-dark"
              >
                Przełącz na Oliwię (Korepetytor)
              </button>
            ) : (
              <button
                type="button"
                onClick={openLoginDialog}
                className="min-h-11 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white hover:bg-burgundy-dark"
              >
                Zaloguj się kontem korepetytora
              </button>
            )}
            <Link
              to="/"
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-5 py-2.5 text-sm font-semibold text-ink"
            >
              Strona główna
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingRequests = accessRequests.filter((r) => r.status === 'pending');

  const hasMatGrant = (materialId: string, studentId: string) =>
    accessGrants.some((g) => g.materialId === materialId && g.studentId === studentId);

  const hasQuizGrant = (topicKey: string, studentId: string) =>
    quizAccessGrants.some((g) => g.topicKey === topicKey && g.studentId === studentId);

  const resolveTutorName = (tutorId?: string) =>
    tutors.find((t) => t.id === tutorId)?.name ?? 'Nieprzypisany';

  const resolveTopicLabel = (topicKey?: string) => {
    if (!topicKey) return '—';
    const found = allQuizTopics.find((t) => t.topicKey === topicKey);
    return found
      ? `${found.kind === 'reading' ? 'Lektura' : 'Gramatyka'}: ${found.title}`
      : topicKey;
  };

  const resolveTargetLabel = (m: Material) => {
    if (m.targetType === 'reading') {
      const r = readings.find((item) => item.id === m.targetId);
      return r ? `Lektura: ${r.title}` : m.targetId;
    }
    const g = grammarTopics.find((item) => item.id === m.targetId);
    return g ? `Gramatyka: ${g.title}` : m.targetId;
  };

  const targetOptions =
    form.targetType === 'reading'
      ? readings.map((r) => ({ id: r.id, label: `${r.title} (${r.author})` }))
      : grammarTopics.map((g) => ({ id: g.id, label: g.title }));

  const openCreateModal = () => {
    setEditing(null);
    setSelectedFile(null);
    setForm({
      ...EMPTY_MATERIAL,
      targetId: readings[0]?.id ?? '',
    });
    setFormOpen(true);
  };

  const openEditModal = (m: Material) => {
    setEditing(m);
    setSelectedFile(null);
    setForm({
      title: m.title,
      description: m.description,
      fileName: m.fileName,
      fileType: m.fileType,
      fileSizeLabel: m.fileSizeLabel,
      level: 'lo',
      scope: m.scope,
      targetType: m.targetType,
      targetId: m.targetId,
      sampleContent: m.sampleContent,
    });
    setFormOpen(true);
  };

  const handleFileChange = (file: File | null) => {
    setSelectedFile(file);
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
    const detectedType: MaterialFileType =
      ext === 'pdf' ? 'PDF' : ext === 'doc' || ext === 'docx' ? 'DOCX' : 'NOTATKA';
    setForm((prev) => ({
      ...prev,
      fileName: file.name,
      fileType: detectedType,
      fileSizeLabel:
        file.size < 1024 * 1024
          ? `${Math.max(1, Math.round(file.size / 1024))} KB`
          : `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    }));
  };

  const handleSaveMaterial = async (e: FormEvent) => {
    e.preventDefault();
    setSavingMaterial(true);
    try {
      const safeTargetId = targetOptions.some((o) => o.id === form.targetId)
        ? form.targetId
        : (targetOptions[0]?.id ?? '');

      const payload: CreateMaterialInput = {
        ...form,
        level: 'lo',
        targetId: safeTargetId,
        file: selectedFile ?? undefined,
        fileName:
          selectedFile?.name ||
          form.fileName.trim() ||
          `${form.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'material'}.txt`,
      };

      const ok = editing
        ? await updateMaterial(editing.id, payload)
        : await createMaterial(payload);
      if (ok) {
        setFormOpen(false);
        setEditing(null);
        setSelectedFile(null);
      }
    } finally {
      setSavingMaterial(false);
    }
  };

  const handleAddStudent = async (e: FormEvent) => {
    e.preventDefault();
    const created = await addStudent(studentForm);
    if (created) {
      setSelectedStudentId(created.id);
      setStudentFilter('mine');
      setStudentForm(EMPTY_STUDENT);
      setStudentDialogOpen(false);
    }
  };

  const handleGrantAllMaterials = async () => {
    if (!selectedStudent) return;
    for (const m of materials) {
      if (!hasMatGrant(m.id, selectedStudent.id)) {
        await grantAccess(m.id, selectedStudent.id);
      }
    }
  };

  const handleRevokeAllMaterials = async () => {
    if (!selectedStudent) return;
    for (const m of materials) {
      if (hasMatGrant(m.id, selectedStudent.id)) {
        await revokeAccess(m.id, selectedStudent.id);
      }
    }
  };

  const handleGrantAllQuizzes = async () => {
    if (!selectedStudent) return;
    for (const t of filteredQuizTopics) {
      if (!hasQuizGrant(t.topicKey, selectedStudent.id)) {
        await grantQuizAccess(t.topicKey, selectedStudent.id);
      }
    }
  };

  const handleRevokeAllQuizzes = async () => {
    if (!selectedStudent) return;
    for (const t of filteredQuizTopics) {
      if (hasQuizGrant(t.topicKey, selectedStudent.id)) {
        await revokeQuizAccess(t.topicKey, selectedStudent.id);
      }
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-burgundy">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>Strefa korepetytora · {currentUser.name}</span>
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink sm:text-4xl">
            Panel Korepetytora
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Zarządzaj uczniami i uprawnieniami, wgrywaj prawdziwe pliki PDF/DOCX oraz edytuj lektury,
            gramatykę i pytania w fiszkach.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setStudentDialogOpen(true)}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink hover:bg-paper-strong"
          >
            <UserPlus className="h-4 w-4 text-sage" aria-hidden="true" />
            <span>Dodaj ucznia</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-burgundy px-5 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-burgundy-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Dodaj materiał / plik</span>
          </button>
        </div>
      </div>

      {/* Statystyki */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Moi uczniowie / Wszyscy
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">
            {myStudents.length}{' '}
            <span className="text-lg font-medium text-ink-muted">/ {students.length}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-amber-border/50 bg-amber-soft/60 p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-900">
            Oczekujące prośby (pliki + fiszki)
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-amber-950">
            {pendingRequests.length}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-muted">
            Materiały / Zestawy fiszek
          </p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">
            {materials.length}{' '}
            <span className="text-lg font-medium text-ink-muted">/ {allQuizTopics.length}</span>
          </p>
        </div>
      </div>

      {/* Główne zakładki Panelu Korepetytora */}
      <div
        className="flex flex-wrap gap-2 border-b border-line pb-4"
        role="group"
        aria-label="Sekcje panelu korepetytora"
      >
        <button
          type="button"
          aria-pressed={panelTab === 'permissions'}
          onClick={() => setPanelTab('permissions')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            panelTab === 'permissions'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          <span>Uczniowie i uprawnienia</span>
        </button>
        <button
          type="button"
          aria-pressed={panelTab === 'materials'}
          onClick={() => setPanelTab('materials')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            panelTab === 'materials'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <FileText className="h-4 w-4" aria-hidden="true" />
          <span>Pliki i materiały ({materials.length})</span>
        </button>
        <button
          type="button"
          aria-pressed={panelTab === 'content'}
          onClick={() => setPanelTab('content')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-bold ${
            panelTab === 'content'
              ? 'border-ink bg-ink text-paper'
              : 'border-line bg-surface text-ink hover:bg-paper-strong'
          }`}
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span>Edytor treści ({readings.length + grammarTopics.length})</span>
        </button>
      </div>

      {/* === ZAKŁADKA 1: UCZNIOWIE, UPRAWNIENIA I PROŚBY === */}
      {panelTab === 'permissions' ? (
        <div className="space-y-8">
          <section
            aria-labelledby="permissions-heading"
            className="space-y-5 rounded-3xl border border-line bg-surface p-5 shadow-xs sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <h2
                  id="permissions-heading"
                  className="flex items-center gap-2 font-display text-2xl font-bold text-ink"
                >
                  <Users className="h-5 w-5 text-burgundy" aria-hidden="true" />
                  <span>Nadawanie uprawnień — wybierz ucznia</span>
                </h2>
                <p className="mt-1 text-xs text-ink-muted">
                  Kliknij kartę ucznia poniżej, aby sprawdzić i zmienić jego dostęp do materiałów
                  oraz fiszek. Uprawnienia zapisują się po adresie e-mail (działają też przed
                  pierwszym logowaniem Google ucznia!).
                </p>
              </div>

              <div
                className="flex items-center gap-1.5"
                role="group"
                aria-label="Zakres listy uczniów"
              >
                <button
                  type="button"
                  aria-pressed={studentFilter === 'mine'}
                  onClick={() => setStudentFilter('mine')}
                  className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-bold ${
                    studentFilter === 'mine'
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper text-ink hover:bg-paper-strong'
                  }`}
                >
                  Moi uczniowie ({myStudents.length})
                </button>
                <button
                  type="button"
                  aria-pressed={studentFilter === 'all'}
                  onClick={() => setStudentFilter('all')}
                  className={`min-h-9 rounded-full border px-3.5 py-1 text-xs font-bold ${
                    studentFilter === 'all'
                      ? 'border-ink bg-ink text-paper'
                      : 'border-line bg-paper text-ink hover:bg-paper-strong'
                  }`}
                >
                  Wszyscy uczniowie ({students.length})
                </button>
              </div>
            </div>

            {displayedStudents.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-line bg-paper p-6 text-center text-sm text-ink-muted">
                Nie masz jeszcze przypisanych uczniów. Kliknij <strong>Dodaj ucznia</strong> powyżej
                lub przełącz widok na <strong>Wszyscy uczniowie</strong>.
              </div>
            ) : (
              <div
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                role="group"
                aria-label="Lista uczniów do wyboru"
              >
                {displayedStudents.map((student) => {
                  const active = student.id === selectedStudent?.id;
                  const matCount = materials.filter((m) => hasMatGrant(m.id, student.id)).length;
                  const quizCount = allQuizTopics.filter((t) =>
                    hasQuizGrant(t.topicKey, student.id),
                  ).length;
                  const studentPending = pendingRequests.filter(
                    (r) => r.studentId === student.id,
                  ).length;

                  return (
                    <button
                      key={student.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedStudentId(student.id)}
                      className={`flex w-full min-w-0 flex-col items-start gap-2.5 rounded-2xl border-2 p-4 text-left transition-all ${
                        active
                          ? 'border-burgundy bg-burgundy-soft shadow-xs'
                          : 'border-line bg-paper hover:border-ink/40 hover:bg-paper-strong/70'
                      }`}
                    >
                      <div className="flex w-full min-w-0 items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                              active ? 'bg-burgundy text-white' : 'bg-ink text-paper'
                            }`}
                          >
                            {student.avatarInitials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-ink">{student.name}</p>
                            <p className="truncate text-xs text-ink-muted">
                              {student.classLabel ?? 'Szkoła średnia'}
                            </p>
                          </div>
                        </div>
                        {active ? (
                          <span className="shrink-0 rounded-full bg-burgundy px-2 py-0.5 text-[11px] font-bold text-white">
                            Wybrany
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                        <span className="rounded-md bg-surface px-2 py-0.5 text-ink">
                          Pliki: {matCount}/{materials.length}
                        </span>
                        <span className="rounded-md bg-surface px-2 py-0.5 text-ink">
                          Fiszki: {quizCount}/{allQuizTopics.length}
                        </span>
                        {studentPending > 0 ? (
                          <span className="rounded-md bg-amber-soft px-2 py-0.5 text-amber-950">
                            Prośby: {studentPending}
                          </span>
                        ) : null}
                      </div>

                      {studentFilter === 'all' ? (
                        <p className="text-[11px] text-ink-muted">
                          Korepetytor: <strong>{resolveTutorName(student.assignedTutorId)}</strong>
                        </p>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedStudent ? (
              <div className="space-y-4 border-t border-line pt-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-burgundy/40 bg-paper px-4 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-burgundy text-sm font-bold text-white"
                    >
                      {selectedStudent.avatarInitials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-burgundy">
                        Aktualnie wybrany uczeń
                      </p>
                      <p className="break-words font-display text-lg font-bold text-ink">
                        {selectedStudent.name}{' '}
                        <span className="font-sans text-xs font-medium text-ink-muted">
                          · {selectedStudent.email}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2" role="group" aria-label="Typ uprawnień">
                    <button
                      type="button"
                      aria-pressed={permTab === 'materials'}
                      onClick={() => setPermTab('materials')}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                        permTab === 'materials'
                          ? 'border-ink bg-ink text-paper'
                          : 'border-line bg-surface text-ink hover:bg-paper-strong'
                      }`}
                    >
                      <FileText className="h-4 w-4" aria-hidden="true" />
                      <span>Materiały ({materials.length})</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={permTab === 'quizzes'}
                      onClick={() => setPermTab('quizzes')}
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold ${
                        permTab === 'quizzes'
                          ? 'border-sage bg-sage text-white'
                          : 'border-line bg-surface text-ink hover:bg-paper-strong'
                      }`}
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>Fiszki i powtórki ({allQuizTopics.length})</span>
                    </button>
                  </div>
                </div>

                {permTab === 'materials' ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => void handleGrantAllMaterials()}
                        className="min-h-9 rounded-lg border border-sage bg-sage-soft px-3 py-1 text-xs font-bold text-sage-dark hover:bg-sage hover:text-white"
                      >
                        Odblokuj wszystkie pliki
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRevokeAllMaterials()}
                        className="min-h-9 rounded-lg border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-muted hover:border-burgundy hover:text-burgundy-dark"
                      >
                        Odbierz wszystkie
                      </button>
                    </div>

                    <ul className="grid gap-2.5 md:grid-cols-2">
                      {materials.map((m) => {
                        const granted = hasMatGrant(m.id, selectedStudent.id);
                        return (
                          <li
                            key={m.id}
                            className={`flex min-w-0 flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between ${
                              granted
                                ? 'border-sage/45 bg-sage-soft/45'
                                : 'border-line bg-paper/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="break-words text-sm font-bold text-ink">{m.title}</p>
                              <p className="break-words text-xs text-ink-muted">
                                {resolveTargetLabel(m)} · {m.scope} · {m.fileType}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-pressed={granted}
                              onClick={() =>
                                void (granted
                                  ? revokeAccess(m.id, selectedStudent.id)
                                  : grantAccess(m.id, selectedStudent.id))
                              }
                              aria-label={`${granted ? 'Odbierz dostęp' : 'Przyznaj dostęp'}: ${selectedStudent.name} do pliku ${m.title}`}
                              className={`inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-full border px-3 py-1 text-xs font-bold transition-colors sm:self-center ${
                                granted
                                  ? 'border-sage bg-sage text-white hover:bg-sage-dark'
                                  : 'border-line bg-surface text-ink hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy-dark'
                              }`}
                            >
                              {granted ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Odblokowany</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Przyznaj</span>
                                </>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div
                        className="flex flex-wrap gap-1.5"
                        role="group"
                        aria-label="Filtr zestawów fiszek"
                      >
                        {(
                          [
                            { id: 'all', label: 'Wszystkie' },
                            { id: 'reading', label: 'Lektury' },
                            { id: 'grammar', label: 'Gramatyka' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={quizFilter === opt.id}
                            onClick={() => setQuizFilter(opt.id)}
                            className={`min-h-8 rounded-full border px-3 py-1 text-xs font-semibold ${
                              quizFilter === opt.id
                                ? 'border-ink bg-ink text-paper'
                                : 'border-line bg-paper text-ink hover:bg-paper-strong'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void handleGrantAllQuizzes()}
                          className="min-h-9 rounded-lg border border-sage bg-sage-soft px-3 py-1 text-xs font-bold text-sage-dark hover:bg-sage hover:text-white"
                        >
                          Odblokuj widoczne fiszki
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRevokeAllQuizzes()}
                          className="min-h-9 rounded-lg border border-line bg-paper px-3 py-1 text-xs font-semibold text-ink-muted hover:border-burgundy hover:text-burgundy-dark"
                        >
                          Zablokuj widoczne
                        </button>
                      </div>
                    </div>

                    <ul className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
                      {filteredQuizTopics.map((topic) => {
                        const granted = hasQuizGrant(topic.topicKey, selectedStudent.id);
                        return (
                          <li
                            key={topic.topicKey}
                            className={`flex min-w-0 flex-col gap-2.5 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                              granted
                                ? 'border-sage/45 bg-sage-soft/45'
                                : 'border-line bg-paper/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="break-words text-sm font-bold text-ink">{topic.title}</p>
                              <p className="break-words text-[11px] text-ink-muted">
                                {topic.kind === 'reading' ? 'Lektura' : 'Gramatyka'} ·{' '}
                                {topic.subtitle} · {topic.scope}
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-pressed={granted}
                              onClick={() =>
                                void (granted
                                  ? revokeQuizAccess(topic.topicKey, selectedStudent.id)
                                  : grantQuizAccess(topic.topicKey, selectedStudent.id))
                              }
                              aria-label={`${granted ? 'Zablokuj fiszki' : 'Odblokuj fiszki'}: ${selectedStudent.name} — ${topic.title}`}
                              className={`inline-flex min-h-8 shrink-0 items-center justify-center gap-1 self-start rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors sm:self-center ${
                                granted
                                  ? 'border-sage bg-sage text-white hover:bg-sage-dark'
                                  : 'border-line bg-surface text-ink hover:border-burgundy hover:bg-burgundy-soft hover:text-burgundy-dark'
                              }`}
                            >
                              {granted ? (
                                <>
                                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                  <span>Ma dostęp</span>
                                </>
                              ) : (
                                <>
                                  <Lock className="h-3 w-3" aria-hidden="true" />
                                  <span>Odblokuj</span>
                                </>
                              )}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            ) : null}
          </section>

          <section aria-labelledby="requests-heading" className="space-y-4">
            <h2
              id="requests-heading"
              className="flex items-center gap-2 font-display text-2xl font-bold text-ink"
            >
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
                  const isQuiz = req.resourceType === 'quiz';
                  const targetTitle = isQuiz
                    ? resolveTopicLabel(req.topicKey)
                    : materials.find((m) => m.id === req.materialId)?.title ?? req.materialId ?? '—';

                  return (
                    <li
                      key={req.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-border/50 bg-surface p-5 shadow-xs"
                    >
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold uppercase ${
                              isQuiz
                                ? 'bg-sage-soft text-sage-dark'
                                : 'bg-burgundy-soft text-burgundy-dark'
                            }`}
                          >
                            {isQuiz ? 'Fiszki' : 'Plik'}
                          </span>
                          <p className="text-xs font-bold uppercase tracking-wide text-amber-demo">
                            {student?.name ?? req.studentId}
                          </p>
                        </div>
                        <p className="font-display text-lg font-bold text-ink">{targetTitle}</p>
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
        </div>
      ) : null}

      {/* === ZAKŁADKA 2: PLIKI I MATERIAŁY (CRUD + UPLOAD) === */}
      {panelTab === 'materials' ? (
        <section aria-labelledby="materials-crud-heading" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="materials-crud-heading" className="font-display text-2xl font-bold text-ink">
              Biblioteka materiałów i plików
            </h2>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-burgundy px-4 py-2 text-xs font-bold text-white hover:bg-burgundy-dark"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Wgraj plik / dodaj notatkę</span>
            </button>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="tutor-table-caption"
            className="table-wrapper"
          >
            <table className="responsive-table">
              <caption id="tutor-table-caption">
                Wszystkie pliki dydaktyczne dostępne w platformie LO (prywatny Supabase Storage)
              </caption>
              <thead>
                <tr>
                  <th scope="col">Materiał</th>
                  <th scope="col">Powiązanie / Zakres</th>
                  <th scope="col">Źródło</th>
                  <th scope="col">Odblokowano dla</th>
                  <th scope="col">Akcje</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => {
                  const count = accessGrants.filter((g) => g.materialId === m.id).length;
                  return (
                    <tr key={m.id}>
                      <th scope="row" className="max-w-sm">
                        <div className="space-y-0.5">
                          <p className="font-bold text-ink">{m.title}</p>
                          <p className="text-xs font-normal text-ink-muted">
                            {m.fileType} · {m.fileSizeLabel} · {m.fileName}
                          </p>
                        </div>
                      </th>
                      <td data-label="Powiązanie" className="text-xs text-ink-muted">
                        <span className="inline-block rounded bg-paper-strong px-2 py-0.5 font-bold uppercase text-ink">
                          {m.scope}
                        </span>
                        <div className="mt-1">{resolveTargetLabel(m)}</div>
                      </td>
                      <td data-label="Źródło" className="text-xs">
                        {m.storagePath ? (
                          <span className="rounded-full bg-sage-soft px-2.5 py-0.5 font-bold text-sage-dark">
                            Plik w Storage
                          </span>
                        ) : (
                          <span className="rounded-full bg-paper-strong px-2.5 py-0.5 font-semibold text-ink-muted">
                            Notatka tekstowa
                          </span>
                        )}
                      </td>
                      <td data-label="Odblokowano dla" className="text-xs font-semibold text-ink">
                        {count} / {students.length} uczniów
                      </td>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* === ZAKŁADKA 3: EDYTOR TREŚCI (LEKTURY, GRAMATYKA, FISZKI) === */}
      {panelTab === 'content' ? (
        <div className="space-y-8">
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-ink">
                Lektury ({readings.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingReading(null);
                  setReadingEditorOpen(true);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-burgundy px-4 py-2 text-xs font-bold text-white hover:bg-burgundy-dark"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Dodaj lekturę</span>
              </button>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Lista lektur do edycji"
              className="table-wrapper"
            >
              <table className="responsive-table">
                <caption>Wszystkie lektury — edytuj treść, streszczenia lub pytania do fiszek</caption>
                <thead>
                  <tr>
                    <th scope="col">Tytuł i autor</th>
                    <th scope="col">Zakres</th>
                    <th scope="col">Pytania w fiszkach</th>
                    <th scope="col">Akcje</th>
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r) => {
                    const qCount = quizQuestionsByTopic[`reading:${r.id}`]?.length ?? 0;
                    return (
                      <tr key={r.id}>
                        <th scope="row">
                          <Link
                            to={`/lektura/${r.id}`}
                            className="font-bold text-ink underline-offset-4 hover:underline"
                          >
                            {r.title}
                          </Link>
                          <p className="text-xs font-normal text-ink-muted">{r.author}</p>
                        </th>
                        <td data-label="Zakres" className="text-xs capitalize text-ink">
                          {r.scope}
                        </td>
                        <td data-label="Pytania" className="text-xs font-semibold text-ink">
                          {qCount} pytań
                        </td>
                        <td data-label="Akcje">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingReading(r);
                                setReadingEditorOpen(true);
                              }}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
                            >
                              <Edit3 className="h-3 w-3" aria-hidden="true" />
                              <span>Edytuj treść</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setQuizEditorTarget({
                                  topicKey: `reading:${r.id}`,
                                  title: r.title,
                                })
                              }
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-sage/40 bg-sage-soft px-2.5 py-1 text-xs font-bold text-sage-dark hover:bg-sage hover:text-white"
                            >
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              <span>Edytuj fiszki</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteReadingTarget(r)}
                              aria-label={`Usuń lekturę ${r.title}`}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark hover:bg-burgundy hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Usuń</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-ink">
                Gramatyka i kultura języka ({grammarTopics.length})
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingGrammar(null);
                  setGrammarEditorOpen(true);
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-sage px-4 py-2 text-xs font-bold text-white hover:bg-sage-dark"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Dodaj dział gramatyki</span>
              </button>
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-label="Lista działów gramatyki do edycji"
              className="table-wrapper"
            >
              <table className="responsive-table">
                <caption>Działy gramatyki — edytuj zasady, błędy i pytania do fiszek</caption>
                <thead>
                  <tr>
                    <th scope="col">Dział</th>
                    <th scope="col">Zakres</th>
                    <th scope="col">Pytania w fiszkach</th>
                    <th scope="col">Akcje</th>
                  </tr>
                </thead>
                <tbody>
                  {grammarTopics.map((g) => {
                    const qCount = quizQuestionsByTopic[`grammar:${g.id}`]?.length ?? 0;
                    return (
                      <tr key={g.id}>
                        <th scope="row">
                          <Link
                            to={`/gramatyka/${g.id}`}
                            className="font-bold text-ink underline-offset-4 hover:underline"
                          >
                            {g.title}
                          </Link>
                          <p className="text-xs font-normal text-ink-muted">{g.category}</p>
                        </th>
                        <td data-label="Zakres" className="text-xs capitalize text-ink">
                          {g.scope}
                        </td>
                        <td data-label="Pytania" className="text-xs font-semibold text-ink">
                          {qCount} pytań
                        </td>
                        <td data-label="Akcje">
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingGrammar(g);
                                setGrammarEditorOpen(true);
                              }}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-paper-strong"
                            >
                              <Edit3 className="h-3 w-3" aria-hidden="true" />
                              <span>Edytuj dział</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setQuizEditorTarget({
                                  topicKey: `grammar:${g.id}`,
                                  title: g.title,
                                })
                              }
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-sage/40 bg-sage-soft px-2.5 py-1 text-xs font-bold text-sage-dark hover:bg-sage hover:text-white"
                            >
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              <span>Edytuj fiszki</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteGrammarTarget(g)}
                              aria-label={`Usuń dział ${g.title}`}
                              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-burgundy/40 bg-burgundy-soft px-2.5 py-1 text-xs font-semibold text-burgundy-dark hover:bg-burgundy hover:text-white"
                            >
                              <Trash2 className="h-3 w-3" aria-hidden="true" />
                              <span>Usuń</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      ) : null}

      {/* Dialog dodawania nowego ucznia */}
      <ModalDialog
        open={studentDialogOpen}
        onClose={() => setStudentDialogOpen(false)}
        title="Dodaj ucznia do swojej listy"
        description={`Uczeń zostanie przypisany do korepetytora: ${currentUser.name}. Możesz nadawać mu dostępy jeszcze przed pierwszym logowaniem Google!`}
      >
        <form onSubmit={(e) => void handleAddStudent(e)} className="space-y-4">
          <div>
            <label htmlFor="stu-name" className="mb-1 block text-sm font-semibold text-ink">
              Imię i nazwisko
            </label>
            <input
              id="stu-name"
              type="text"
              required
              autoFocus
              value={studentForm.name}
              onChange={(e) => setStudentForm((s) => ({ ...s, name: e.target.value }))}
              placeholder="Np. Zofia Lewandowska"
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label htmlFor="stu-email" className="mb-1 block text-sm font-semibold text-ink">
              Adres e-mail (najlepiej Gmail ucznia)
            </label>
            <input
              id="stu-email"
              type="email"
              required
              value={studentForm.email}
              onChange={(e) => setStudentForm((s) => ({ ...s, email: e.target.value }))}
              placeholder="zofia.lewandowska@gmail.com"
              className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="stu-class" className="mb-1 block text-sm font-semibold text-ink">
                Klasa i zakres
              </label>
              <input
                id="stu-class"
                type="text"
                required
                value={studentForm.classLabel}
                onChange={(e) => setStudentForm((s) => ({ ...s, classLabel: e.target.value }))}
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>
            <div>
              <label htmlFor="stu-provider" className="mb-1 block text-sm font-semibold text-ink">
                Metoda logowania
              </label>
              <select
                id="stu-provider"
                value={studentForm.authProvider}
                onChange={(e) =>
                  setStudentForm((s) => ({
                    ...s,
                    authProvider: e.target.value as 'google' | 'site',
                  }))
                }
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="google">Konto Google</option>
                <option value="site">Konto strony (e-mail)</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={() => setStudentDialogOpen(false)}
              className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
            >
              Anuluj
            </button>
            <button
              type="submit"
              className="min-h-10 rounded-lg bg-sage px-5 py-2 text-sm font-bold text-white hover:bg-sage-dark"
            >
              Dodaj ucznia
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Dialog dodawania/edycji materiału z uploadem pliku */}
      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edytuj materiał dydaktyczny' : 'Dodaj nowy materiał / wgraj plik'}
        description="Możesz wgrać prawdziwy plik PDF/DOCX (do 25 MB, prywatny Supabase Storage) oraz opcjonalnie dodać notatkę tekstową."
        wide
      >
        <form onSubmit={(e) => void handleSaveMaterial(e)} className="space-y-4">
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

            <div className="sm:col-span-2 rounded-xl border border-dashed border-burgundy/40 bg-paper p-4">
              <label
                htmlFor="mat-file-upload"
                className="mb-1.5 flex items-center gap-2 text-sm font-bold text-ink"
              >
                <Upload className="h-4 w-4 text-burgundy" aria-hidden="true" />
                <span>
                  {editing?.storagePath
                    ? 'Podmień plik w prywatnym Storage (opcjonalnie)'
                    : 'Wgraj plik PDF / DOCX / TXT (maks. 25 MB)'}
                </span>
              </label>
              <input
                id="mat-file-upload"
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md,.ppt,.pptx"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-burgundy file:px-3 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-burgundy-dark"
              />
              {selectedFile ? (
                <p className="mt-2 text-xs font-semibold text-sage-dark">
                  Wybrany plik: {selectedFile.name} ({form.fileSizeLabel})
                </p>
              ) : editing?.storagePath ? (
                <p className="mt-2 text-xs text-ink-muted">
                  Aktualny plik w Storage: <strong>{editing.fileName}</strong>
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="mat-scope" className="mb-1 block text-sm font-semibold text-ink">
                Zakres maturalny
              </label>
              <select
                id="mat-scope"
                value={form.scope}
                onChange={(e) =>
                  setForm((f) => ({ ...f, scope: e.target.value as CurriculumScope }))
                }
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="podstawowy">Podstawowy</option>
                <option value="rozszerzony">Rozszerzony</option>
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

            <div className="sm:col-span-2">
              <label htmlFor="mat-target-id" className="mb-1 block text-sm font-semibold text-ink">
                Konkretny temat
              </label>
              <select
                id="mat-target-id"
                value={
                  targetOptions.some((o) => o.id === form.targetId)
                    ? form.targetId
                    : (targetOptions[0]?.id ?? '')
                }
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
                onChange={(e) =>
                  setForm((f) => ({ ...f, fileType: e.target.value as MaterialFileType }))
                }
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
                placeholder="np. motywy-wesele.pdf"
                className="min-h-11 w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="mat-content" className="mb-1 block text-sm font-semibold text-ink">
                Podgląd tekstowy / notatka (opcjonalnie, jeśli wgrywasz plik)
              </label>
              <textarea
                id="mat-content"
                rows={4}
                value={form.sampleContent}
                onChange={(e) => setForm((f) => ({ ...f, sampleContent: e.target.value }))}
                placeholder="Opcjonalne podsumowanie widoczne po kliknięciu „Podgląd notatki”."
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
              disabled={savingMaterial}
              className="min-h-10 rounded-lg bg-burgundy px-5 py-2 text-sm font-bold text-white hover:bg-burgundy-dark disabled:opacity-60"
            >
              {savingMaterial
                ? 'Zapisywanie / wysyłanie…'
                : editing
                  ? 'Zapisz zmiany'
                  : 'Dodaj materiał'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Dialogi potwierdzenia usunięcia */}
      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Usunąć ten materiał?"
        description={
          deleteTarget
            ? `Plik „${deleteTarget.title}” (również ze Storage) oraz powiązane uprawnienia uczniów zostaną usunięte.`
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

      <ModalDialog
        open={Boolean(deleteReadingTarget)}
        onClose={() => setDeleteReadingTarget(null)}
        title="Usunąć tę lekturę?"
        description={
          deleteReadingTarget
            ? `Lektura „${deleteReadingTarget.title}” oraz jej pytania do fiszek zostaną usunięte.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteReadingTarget(null)}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteReadingTarget) void deleteReading(deleteReadingTarget.id);
              setDeleteReadingTarget(null);
            }}
            className="min-h-10 rounded-lg bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            Usuń lekturę
          </button>
        </div>
      </ModalDialog>

      <ModalDialog
        open={Boolean(deleteGrammarTarget)}
        onClose={() => setDeleteGrammarTarget(null)}
        title="Usunąć ten dział gramatyki?"
        description={
          deleteGrammarTarget
            ? `Dział „${deleteGrammarTarget.title}” oraz jego pytania do fiszek zostaną usunięte.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteGrammarTarget(null)}
            className="min-h-10 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink"
          >
            Anuluj
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteGrammarTarget) void deleteGrammarTopic(deleteGrammarTarget.id);
              setDeleteGrammarTarget(null);
            }}
            className="min-h-10 rounded-lg bg-burgundy px-4 py-2 text-sm font-bold text-white hover:bg-burgundy-dark"
          >
            Usuń dział
          </button>
        </div>
      </ModalDialog>

      {/* Edytory CMS */}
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
      <QuizEditorDialog
        open={Boolean(quizEditorTarget)}
        onClose={() => setQuizEditorTarget(null)}
        topicKey={quizEditorTarget?.topicKey ?? ''}
        topicTitle={quizEditorTarget?.title ?? ''}
      />
    </div>
  );
}
