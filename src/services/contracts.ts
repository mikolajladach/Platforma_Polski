import type {
  AccessGrant,
  AccessRequest,
  AuditLogEntry,
  CreateMaterialInput,
  CreateStudentInput,
  Material,
  QuizAccessGrant,
  QuizProgress,
  UserProfile,
  UserRole,
} from '../types/domain';

export interface PlatformModeInfo {
  mode: 'demo' | 'supabase';
  supabaseConfigured: boolean;
  label: string;
}

export interface DownloadDescriptor {
  url: string;
  fileName: string;
  isTemporaryObjectUrl: boolean;
}

/**
 * Kontrakt oddzielający warstwę danych i autoryzacji od komponentów UI.
 * W trybie poglądowym używana jest implementacja DemoRepository (localStorage + seed),
 * a docelowo po skonfigurowaniu Supabase — SupabaseRepository (RLS + prywatny Storage).
 */
export interface PlatformRepository {
  getModeInfo(): PlatformModeInfo;

  // Autoryzacja i sesja
  getCurrentUser(): Promise<UserProfile>;
  switchDemoUser(userId: string): Promise<UserProfile>;
  signInWithGoogle(): Promise<UserProfile>;
  signInWithEmail(email: string, password: string): Promise<UserProfile>;
  signOut(): Promise<UserProfile>;

  // Użytkownicy, uczniowie korepetytora i role
  listUsers(): Promise<UserProfile[]>;
  addStudent(input: CreateStudentInput): Promise<UserProfile>;
  updateUserRole(userId: string, newRole: UserRole): Promise<UserProfile>;

  // Materiały edukacyjne (CRUD)
  listMaterials(): Promise<Material[]>;
  createMaterial(input: CreateMaterialInput): Promise<Material>;
  updateMaterial(id: string, patch: Partial<CreateMaterialInput>): Promise<Material>;
  deleteMaterial(id: string): Promise<void>;
  getMaterialDownloadUrl(materialId: string): Promise<DownloadDescriptor>;

  // Uprawnienia do materiałów (plików)
  listAccessGrants(): Promise<AccessGrant[]>;
  grantAccess(materialId: string, studentId: string): Promise<AccessGrant>;
  revokeAccess(materialId: string, studentId: string): Promise<void>;
  requestAccess(materialId: string, note?: string): Promise<AccessRequest>;

  // Uprawnienia do fiszek i powtórek
  listQuizAccessGrants(): Promise<QuizAccessGrant[]>;
  grantQuizAccess(topicKey: string, studentId: string): Promise<QuizAccessGrant>;
  revokeQuizAccess(topicKey: string, studentId: string): Promise<void>;
  requestQuizAccess(topicKey: string, note?: string): Promise<AccessRequest>;

  // Prośby uczniów (materiały i fiszki)
  listAccessRequests(): Promise<AccessRequest[]>;
  resolveAccessRequest(requestId: string, decision: 'approved' | 'rejected'): Promise<AccessRequest>;

  // Postępy quizów / fiszek
  listQuizProgress(userId?: string): Promise<QuizProgress[]>;
  saveQuizResult(topicKey: string, accuracy: number, xpEarned: number): Promise<QuizProgress>;

  // Logi audytowe i narzędzia demo
  listAuditLogs(): Promise<AuditLogEntry[]>;
  resetDemoData(): Promise<void>;
}
