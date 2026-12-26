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
  Material,
  QuizProgress,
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
  students: UserProfile[];
  materials: Material[];
  accessGrants: AccessGrant[];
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
  getStudentRequestForMaterial: (materialId: string) => AccessRequest | undefined;
  getQuizProgressForTopic: (topicKey: string) => QuizProgress | undefined;
  totalXpForCurrentUser: number;

  // Akcje delegowane do repozytorium
  switchDemoUser: (userId: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
  createMaterial: (input: CreateMaterialInput) => Promise<Material | undefined>;
  updateMaterial: (id: string, patch: Partial<CreateMaterialInput>) => Promise<Material | undefined>;
  deleteMaterial: (id: string) => Promise<void>;
  downloadMaterial: (materialId: string) => Promise<void>;
  grantAccess: (materialId: string, studentId: string) => Promise<void>;
  revokeAccess: (materialId: string, studentId: string) => Promise<void>;
  requestAccess: (materialId: string, note?: string) => Promise<void>;
  resolveAccessRequest: (requestId: string, decision: 'approved' | 'rejected') => Promise<void>;
  saveQuizResult: (topicKey: string, accuracy: number, xpEarned: number) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(GUEST_USER);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [accessGrants, setAccessGrants] = useState<AccessGrant[]>([]);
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
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const refreshState = useCallback(async () => {
    const user = await platformRepository.getCurrentUser();
    const [allUsers, allMaterials, allGrants, allRequests, allProgress] = await Promise.all([
      platformRepository.listUsers().catch(() => [user]),
      platformRepository.listMaterials().catch(() => []),
      platformRepository.listAccessGrants().catch(() => []),
      platformRepository.listAccessRequests().catch(() => []),
      platformRepository.listQuizProgress().catch(() => []),
    ]);

    setCurrentUser(user);
    setUsers(allUsers);
    setMaterials(allMaterials);
    setAccessGrants(allGrants);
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
  const canAccessTutorPanel = currentUser.role === 'tutor';
  const canAccessAdminPanel = currentUser.role === 'admin';

  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  const hasAccessToMaterial = useCallback(
    (materialId: string) => {
      if (currentUser.role === 'tutor' || currentUser.role === 'admin') return true;
      if (currentUser.role === 'guest') return false;
      return accessGrants.some((g) => g.materialId === materialId && g.studentId === currentUser.id);
    },
    [accessGrants, currentUser],
  );

  const getStudentRequestForMaterial = useCallback(
    (materialId: string) => {
      if (currentUser.role !== 'student') return undefined;
      return accessRequests.find(
        (r) => r.materialId === materialId && r.studentId === currentUser.id,
      );
    },
    [accessRequests, currentUser],
  );

  const getQuizProgressForTopic = useCallback(
    (topicKey: string) =>
      quizProgress.find((p) => p.userId === currentUser.id && p.topicKey === topicKey),
    [currentUser.id, quizProgress],
  );

  const totalXpForCurrentUser = useMemo(
    () =>
      quizProgress
        .filter((p) => p.userId === currentUser.id)
        .reduce((acc, item) => acc + item.xpEarned, 0),
    [currentUser.id, quizProgress],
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
    const user = await runAction(
      () => platformRepository.signInWithGoogle(),
      'Zalogowano przez Google (tryb demo) — połączono z profilem ucznia.',
    );
    if (user) setLoginDialogOpen(false);
  }, [runAction]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const user = await runAction(
        () => platformRepository.signInWithEmail(email, password),
        'Zalogowano kontem strony (tryb demo).',
      );
      if (user) setLoginDialogOpen(false);
    },
    [runAction],
  );

  const signOut = useCallback(async () => {
    await runAction(() => platformRepository.signOut(), 'Wylogowano. Widok przełączono na Gościa.');
  }, [runAction]);

  const updateUserRole = useCallback(
    async (userId: string, newRole: UserRole) => {
      await runAction(
        () => platformRepository.updateUserRole(userId, newRole),
        'Rola użytkownika została zaktualizowana.',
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
        'Przyznano dostęp uczniowi.',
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
        'Prośba o dostęp została wysłana do korepetytora.',
      );
    },
    [runAction],
  );

  const resolveAccessRequest = useCallback(
    async (requestId: string, decision: 'approved' | 'rejected') => {
      await runAction(
        () => platformRepository.resolveAccessRequest(requestId, decision),
        decision === 'approved' ? 'Prośba zaakceptowana — plik odblokowany!' : 'Prośba została odrzucona.',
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
      'Przywrócono początkowe dane testowe (seed).',
    );
  }, [runAction]);

  const value: PlatformContextValue = {
    modeInfo,
    isReady,
    currentUser,
    users,
    students,
    materials,
    accessGrants,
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
    getStudentRequestForMaterial,
    getQuizProgressForTopic,
    totalXpForCurrentUser,
    switchDemoUser,
    signInWithGoogle,
    signInWithEmail,
    signOut,
    updateUserRole,
    createMaterial,
    updateMaterial,
    deleteMaterial,
    downloadMaterial,
    grantAccess,
    revokeAccess,
    requestAccess,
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
