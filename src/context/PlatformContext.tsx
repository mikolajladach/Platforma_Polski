import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { GUEST_USER } from '../data/seedUsersAndMaterials';
import { platformRepository } from '../services';
import type { PlatformModeInfo } from '../services/contracts';
import type {
  AccessGrant,
  AccessRequest,
  AuditLogEntry,
  CreateMaterialInput,
  CreateStudentInput,
  Epoch,
  GrammarTopic,
  Material,
  QuizAccessGrant,
  QuizProgress,
  QuizQuestion,
  Reading,
  RoleAssignmentInput,
  UpsertGrammarInput,
  UpsertQuizQuestionInput,
  UpsertReadingInput,
  UserProfile,
  UserRole,
} from '../types/domain';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface PlatformContextValue {
  modeInfo: PlatformModeInfo;
  isReady: boolean;
  currentUser: UserProfile;
  users: UserProfile[];
  tutors: UserProfile[];
  students: UserProfile[];
  myStudents: UserProfile[];
  epochs: Epoch[];
  readings: Reading[];
  grammarTopics: GrammarTopic[];
  quizQuestionsByTopic: Record<string, QuizQuestion[]>;
  materials: Material[];
  accessGrants: AccessGrant[];
  quizAccessGrants: QuizAccessGrant[];
  accessRequests: AccessRequest[];
  quizProgress: QuizProgress[];
  auditLogs: AuditLogEntry[];
  loginDialogOpen: boolean;
  openLoginDialog: () => void;
  closeLoginDialog: () => void;
  toast: ToastMessage | null;
  dismissToast: () => void;

  // Pomocniki uprawnień UI
  isAuthenticated: boolean;
  canAccessTutorPanel: boolean;
  canAccessAdminPanel: boolean;
  hasAccessToMaterial: (materialId: string) => boolean;
  hasAccessToQuiz: (topicKey: string) => boolean;
  getStudentRequestForMaterial: (materialId: string) => AccessRequest | undefined;
  getStudentRequestForQuiz: (topicKey: string) => AccessRequest | undefined;
  getQuizProgressForTopic: (topicKey: string) => QuizProgress | undefined;
  totalXpForCurrentUser: number;

  // Akcje delegowane do repozytorium
  switchDemoUser: (userId: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  addStudent: (input: CreateStudentInput) => Promise<UserProfile | undefined>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  upsertTeamMember: (input: RoleAssignmentInput) => Promise<UserProfile | undefined>;
  removeTeamMember: (email: string) => Promise<void>;

  // CMS treści
  saveReading: (input: UpsertReadingInput) => Promise<Reading | undefined>;
  deleteReading: (id: string) => Promise<void>;
  saveGrammarTopic: (input: UpsertGrammarInput) => Promise<GrammarTopic | undefined>;
  deleteGrammarTopic: (id: string) => Promise<void>;
  saveQuizQuestion: (
    topicKey: string,
    input: UpsertQuizQuestionInput,
  ) => Promise<QuizQuestion | undefined>;
  deleteQuizQuestion: (id: string, topicKey?: string) => Promise<void>;

  // Pliki i uprawnienia
  createMaterial: (input: CreateMaterialInput) => Promise<Material | undefined>;
  updateMaterial: (id: string, patch: Partial<CreateMaterialInput>) => Promise<Material | undefined>;
  deleteMaterial: (id: string) => Promise<void>;
  downloadMaterial: (materialId: string) => Promise<void>;
  grantAccess: (materialId: string, studentId: string) => Promise<void>;
  revokeAccess: (materialId: string, studentId: string) => Promise<void>;
  requestAccess: (materialId: string, note?: string) => Promise<void>;
  grantQuizAccess: (topicKey: string, studentId: string) => Promise<void>;
  revokeQuizAccess: (topicKey: string, studentId: string) => Promise<void>;
  requestQuizAccess: (topicKey: string, note?: string) => Promise<void>;
  resolveAccessRequest: (requestId: string, decision: 'approved' | 'rejected') => Promise<void>;
  saveQuizResult: (topicKey: string, accuracy: number, xpEarned: number) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(GUEST_USER);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [epochs, setEpochs] = useState<Epoch[]>([]);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [grammarTopics, setGrammarTopics] = useState<GrammarTopic[]>([]);
  const [quizQuestionsByTopic, setQuizQuestionsByTopic] = useState<Record<string, QuizQuestion[]>>(
    {},
  );
  const [materials, setMaterials] = useState<Material[]>([]);
  const [accessGrants, setAccessGrants] = useState<AccessGrant[]>([]);
  const [quizAccessGrants, setQuizAccessGrants] = useState<QuizAccessGrant[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [quizProgress, setQuizProgress] = useState<QuizProgress[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const modeInfo = useMemo(() => platformRepository.getModeInfo(), []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ id, text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshState = useCallback(async () => {
    const user = await platformRepository.getCurrentUser();
    setCurrentUser(user);

    if (user.role === 'guest') {
      setUsers([GUEST_USER]);
      setEpochs([]);
      setReadings([]);
      setGrammarTopics([]);
      setQuizQuestionsByTopic({});
      setMaterials([]);
      setAccessGrants([]);
      setQuizAccessGrants([]);
      setAccessRequests([]);
      setQuizProgress([]);
      setAuditLogs([]);
      setIsReady(true);
      return;
    }

    const [
      allUsers,
      allEpochs,
      allReadings,
      allGrammar,
      allQuizBank,
      allMaterials,
      allGrants,
      allQuizGrants,
      allRequests,
      allProgress,
    ] = await Promise.all([
      platformRepository.listUsers().catch(() => [user]),
      platformRepository.listEpochs().catch(() => []),
      platformRepository.listReadings().catch(() => []),
      platformRepository.listGrammarTopics().catch(() => []),
      platformRepository.listQuizQuestions().catch(() => ({})),
      platformRepository.listMaterials().catch(() => []),
      platformRepository.listAccessGrants().catch(() => []),
      platformRepository.listQuizAccessGrants().catch(() => []),
      platformRepository.listAccessRequests().catch(() => []),
      platformRepository.listQuizProgress().catch(() => []),
    ]);

    setUsers(allUsers);
    setEpochs(allEpochs);
    setReadings(allReadings);
    setGrammarTopics(allGrammar);
    setQuizQuestionsByTopic(allQuizBank);
    setMaterials(allMaterials);
    setAccessGrants(allGrants);
    setQuizAccessGrants(allQuizGrants);
    setAccessRequests(allRequests);
    setQuizProgress(allProgress);

    if (user.role === 'admin') {
      const logs = await platformRepository.listAuditLogs().catch(() => []);
      setAuditLogs(logs);
    } else {
      setAuditLogs([]);
    }

    setIsReady(true);
  }, []);

  useEffect(() => {
    void refreshState();
    const unsubscribe = platformRepository.onAuthChange(() => {
      void refreshState();
    });
    return () => unsubscribe();
  }, [refreshState]);

  const runAction = useCallback(
    async <T,>(fn: () => Promise<T>, successMessage?: string): Promise<T | undefined> => {
      try {
        const result = await fn();
        await refreshState();
        if (successMessage) showToast(successMessage, 'success');
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Wystąpił nieoczekiwany błąd.';
        showToast(message, 'error');
        return undefined;
      }
    },
    [refreshState, showToast],
  );

  const isAuthenticated = currentUser.role !== 'guest';
  const canAccessTutorPanel = currentUser.role === 'tutor' || currentUser.role === 'admin';
  const canAccessAdminPanel = currentUser.role === 'admin';

  const progressUserKey = currentUser.authUserId ?? currentUser.id;

  const tutors = useMemo(() => users.filter((u) => u.role === 'tutor'), [users]);
  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);
  const myStudents = useMemo(
    () =>
      currentUser.role === 'tutor'
        ? students.filter((s) => s.assignedTutorId === currentUser.id)
        : students,
    [currentUser, students],
  );

  const hasAccessToMaterial = useCallback(
    (materialId: string) => {
      if (currentUser.role === 'tutor' || currentUser.role === 'admin') return true;
      if (currentUser.role === 'guest') return false;
      return accessGrants.some((g) => g.materialId === materialId && g.studentId === currentUser.id);
    },
    [accessGrants, currentUser],
  );

  const hasAccessToQuiz = useCallback(
    (topicKey: string) => {
      if (currentUser.role === 'tutor' || currentUser.role === 'admin') return true;
      if (currentUser.role === 'guest') return false;
      return quizAccessGrants.some(
        (g) => g.topicKey === topicKey && g.studentId === currentUser.id,
      );
    },
    [quizAccessGrants, currentUser],
  );

  const getStudentRequestForMaterial = useCallback(
    (materialId: string) => {
      if (currentUser.role !== 'student') return undefined;
      return accessRequests.find(
        (r) =>
          r.resourceType === 'material' &&
          r.materialId === materialId &&
          r.studentId === currentUser.id,
      );
    },
    [accessRequests, currentUser],
  );

  const getStudentRequestForQuiz = useCallback(
    (topicKey: string) => {
      if (currentUser.role !== 'student') return undefined;
      return accessRequests.find(
        (r) =>
          r.resourceType === 'quiz' &&
          r.topicKey === topicKey &&
          r.studentId === currentUser.id,
      );
    },
    [accessRequests, currentUser],
  );

  const getQuizProgressForTopic = useCallback(
    (topicKey: string) =>
      quizProgress.find((p) => p.userId === progressUserKey && p.topicKey === topicKey),
    [progressUserKey, quizProgress],
  );

  const totalXpForCurrentUser = useMemo(
    () =>
      quizProgress
        .filter((p) => p.userId === progressUserKey)
        .reduce((acc, item) => acc + item.xpEarned, 0),
    [progressUserKey, quizProgress],
  );

  const switchDemoUser = useCallback(
    async (userId: string) => {
      const target = await runAction(() => platformRepository.switchDemoUser(userId));
      if (target) {
        showToast(`Aktywne konto: ${target.name}`, 'info');
      }
    },
    [runAction, showToast],
  );

  const signInWithGoogle = useCallback(async () => {
    try {
      await platformRepository.signInWithGoogle();
      if (modeInfo.mode === 'demo') {
        await refreshState();
        setLoginDialogOpen(false);
        showToast('Zalogowano przez Google (tryb demo).', 'success');
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Nie udało się zalogować przez Google.';
      showToast(message, 'error');
    }
  }, [modeInfo.mode, refreshState, showToast]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const user = await runAction(
        () => platformRepository.signInWithEmail(email, password),
        modeInfo.mode === 'supabase' ? 'Zalogowano pomyślnie.' : 'Zalogowano kontem strony (tryb demo).',
      );
      if (user) setLoginDialogOpen(false);
    },
    [modeInfo.mode, runAction],
  );

  const signUpWithEmail = useCallback(
    async (email: string, password: string, fullName: string) => {
      try {
        const result = await platformRepository.signUpWithEmail(email, password, fullName);
        if (result.needsEmailConfirmation) {
          showToast(
            'Konto utworzone! Sprawdź skrzynkę e-mail i kliknij link potwierdzający.',
            'success',
          );
          setLoginDialogOpen(false);
        } else {
          await refreshState();
          setLoginDialogOpen(false);
          showToast('Konto zostało utworzone i zalogowane.', 'success');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Nie udało się utworzyć konta.';
        showToast(message, 'error');
      }
    },
    [refreshState, showToast],
  );

  const signOut = useCallback(async () => {
    await runAction(() => platformRepository.signOut(), 'Wylogowano pomyślnie.');
  }, [runAction]);

  const addStudent = useCallback(
    (input: CreateStudentInput) =>
      runAction(() => platformRepository.addStudent(input), 'Dodano ucznia do listy.'),
    [runAction],
  );

  const updateUserRole = useCallback(
    async (userId: string, newRole: UserRole) => {
      await runAction(
        () => platformRepository.updateUserRole(userId, newRole),
        'Rola użytkownika została zaktualizowana.',
      );
    },
    [runAction],
  );

  const upsertTeamMember = useCallback(
    (input: RoleAssignmentInput) =>
      runAction(
        () => platformRepository.upsertRoleAssignment(input),
        'Zapisano konto i uprawnienia.',
      ),
    [runAction],
  );

  const removeTeamMember = useCallback(
    async (email: string) => {
      await runAction(
        () => platformRepository.deleteRoleAssignment(email),
        'Usunięto wpis z listy kont.',
      );
    },
    [runAction],
  );

  const saveReading = useCallback(
    (input: UpsertReadingInput) =>
      runAction(
        () => platformRepository.upsertReading(input),
        input.id ? 'Zapisano zmiany w lekturze.' : 'Dodano nową lekturę.',
      ),
    [runAction],
  );

  const deleteReading = useCallback(
    async (id: string) => {
      await runAction(() => platformRepository.deleteReading(id), 'Usunięto lekturę.');
    },
    [runAction],
  );

  const saveGrammarTopic = useCallback(
    (input: UpsertGrammarInput) =>
      runAction(
        () => platformRepository.upsertGrammarTopic(input),
        input.id ? 'Zapisano zmiany w dziale gramatyki.' : 'Dodano nowy dział gramatyki.',
      ),
    [runAction],
  );

  const deleteGrammarTopic = useCallback(
    async (id: string) => {
      await runAction(() => platformRepository.deleteGrammarTopic(id), 'Usunięto dział gramatyki.');
    },
    [runAction],
  );

  const saveQuizQuestion = useCallback(
    (topicKey: string, input: UpsertQuizQuestionInput) =>
      runAction(
        () => platformRepository.upsertQuizQuestion(topicKey, input),
        input.id ? 'Zapisano pytanie w fiszkach.' : 'Dodano pytanie do fiszek.',
      ),
    [runAction],
  );

  const deleteQuizQuestion = useCallback(
    async (id: string, topicKey?: string) => {
      await runAction(
        () => platformRepository.deleteQuizQuestion(id, topicKey),
        'Usunięto pytanie z fiszek.',
      );
    },
    [runAction],
  );

  const createMaterial = useCallback(
    (input: CreateMaterialInput) =>
      runAction(() => platformRepository.createMaterial(input), 'Dodano nowy materiał dydaktyczny.'),
    [runAction],
  );

  const updateMaterial = useCallback(
    (id: string, patch: Partial<CreateMaterialInput>) =>
      runAction(() => platformRepository.updateMaterial(id, patch), 'Zapisano zmiany w materiale.'),
    [runAction],
  );

  const deleteMaterial = useCallback(
    async (id: string) => {
      await runAction(() => platformRepository.deleteMaterial(id), 'Materiał został usunięty.');
    },
    [runAction],
  );

  const downloadMaterial = useCallback(
    async (materialId: string) => {
      const descriptor = await runAction(() => platformRepository.getMaterialDownloadUrl(materialId));
      if (!descriptor) return;
      const anchor = document.createElement('a');
      anchor.href = descriptor.url;
      anchor.download = descriptor.fileName;
      if (!descriptor.isTemporaryObjectUrl) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
      }
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      if (descriptor.isTemporaryObjectUrl) {
        window.setTimeout(() => URL.revokeObjectURL(descriptor.url), 1000);
      }
      showToast(`Pobrano plik: ${descriptor.fileName}`, 'success');
    },
    [runAction, showToast],
  );

  const grantAccess = useCallback(
    async (materialId: string, studentId: string) => {
      await runAction(
        () => platformRepository.grantAccess(materialId, studentId),
        'Przyznano dostęp do materiału.',
      );
    },
    [runAction],
  );

  const revokeAccess = useCallback(
    async (materialId: string, studentId: string) => {
      await runAction(
        () => platformRepository.revokeAccess(materialId, studentId),
        'Odebrano dostęp do materiału.',
      );
    },
    [runAction],
  );

  const requestAccess = useCallback(
    async (materialId: string, note?: string) => {
      await runAction(
        () => platformRepository.requestAccess(materialId, note),
        'Prośba o dostęp do materiału została wysłana.',
      );
    },
    [runAction],
  );

  const grantQuizAccess = useCallback(
    async (topicKey: string, studentId: string) => {
      await runAction(
        () => platformRepository.grantQuizAccess(topicKey, studentId),
        'Odblokowano fiszki i powtórki dla ucznia.',
      );
    },
    [runAction],
  );

  const revokeQuizAccess = useCallback(
    async (topicKey: string, studentId: string) => {
      await runAction(
        () => platformRepository.revokeQuizAccess(topicKey, studentId),
        'Zablokowano fiszki dla ucznia.',
      );
    },
    [runAction],
  );

  const requestQuizAccess = useCallback(
    async (topicKey: string, note?: string) => {
      await runAction(
        () => platformRepository.requestQuizAccess(topicKey, note),
        'Prośba o dostęp do fiszek została wysłana.',
      );
    },
    [runAction],
  );

  const resolveAccessRequest = useCallback(
    async (requestId: string, decision: 'approved' | 'rejected') => {
      await runAction(
        () => platformRepository.resolveAccessRequest(requestId, decision),
        decision === 'approved' ? 'Prośba zaakceptowana — dostęp odblokowany!' : 'Prośba została odrzucona.',
      );
    },
    [runAction],
  );

  const saveQuizResult = useCallback(
    async (topicKey: string, accuracy: number, xpEarned: number) => {
      await runAction(() => platformRepository.saveQuizResult(topicKey, accuracy, xpEarned));
    },
    [runAction],
  );

  const resetDemoData = useCallback(async () => {
    await runAction(
      () => platformRepository.resetDemoData(),
      'Przywrócono początkowe dane testowe (seed v2).',
    );
  }, [runAction]);

  const value: PlatformContextValue = {
    modeInfo,
    isReady,
    currentUser,
    users,
    tutors,
    students,
    myStudents,
    epochs,
    readings,
    grammarTopics,
    quizQuestionsByTopic,
    materials,
    accessGrants,
    quizAccessGrants,
    accessRequests,
    quizProgress,
    auditLogs,
    loginDialogOpen,
    openLoginDialog: () => setLoginDialogOpen(true),
    closeLoginDialog: () => setLoginDialogOpen(false),
    toast,
    dismissToast: () => setToast(null),
    isAuthenticated,
    canAccessTutorPanel,
    canAccessAdminPanel,
    hasAccessToMaterial,
    hasAccessToQuiz,
    getStudentRequestForMaterial,
    getStudentRequestForQuiz,
    getQuizProgressForTopic,
    totalXpForCurrentUser,
    switchDemoUser,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    addStudent,
    updateUserRole,
    upsertTeamMember,
    removeTeamMember,
    saveReading,
    deleteReading,
    saveGrammarTopic,
    deleteGrammarTopic,
    saveQuizQuestion,
    deleteQuizQuestion,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    downloadMaterial,
    grantAccess,
    revokeAccess,
    requestAccess,
    grantQuizAccess,
    revokeQuizAccess,
    requestQuizAccess,
    resolveAccessRequest,
    saveQuizResult,
    resetDemoData,
  };

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform musi być używany wewnątrz PlatformProvider.');
  return ctx;
}
