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

export interface SignUpResult {
  user: UserProfile;
  needsEmailConfirmation: boolean;
}

/**
 * Kontrakt oddzielający warstwę danych i autoryzacji od komponentów UI.
 * W trybie poglądowym używana jest implementacja DemoRepository (localStorage + seed),
 * a w trybie produkcyjnym — SupabaseRepository (Auth Google + Postgres RLS + prywatny Storage).
 */
export interface PlatformRepository {
  getModeInfo(): PlatformModeInfo;

  // Autoryzacja i sesja
  getCurrentUser(): Promise<UserProfile>;
  onAuthChange(cb: () => void): () => void;
  switchDemoUser(userId: string): Promise<UserProfile>;
  signInWithGoogle(): Promise<UserProfile>;
  signInWithEmail(email: string, password: string): Promise<UserProfile>;
  signUpWithEmail(email: string, password: string, fullName: string): Promise<SignUpResult>;
  signOut(): Promise<UserProfile>;

  // Użytkownicy, uczniowie korepetytora i role
  listUsers(): Promise<UserProfile[]>;
  addStudent(input: CreateStudentInput): Promise<UserProfile>;
  updateUserRole(userId: string, newRole: UserRole): Promise<UserProfile>;
  upsertRoleAssignment(input: RoleAssignmentInput): Promise<UserProfile>;
  deleteRoleAssignment(email: string): Promise<void>;

  // Treści CMS (epoki, lektury, gramatyka, pytania do fiszek)
  listEpochs(): Promise<Epoch[]>;
  listReadings(): Promise<Reading[]>;
  upsertReading(input: UpsertReadingInput): Promise<Reading>;
  deleteReading(id: string): Promise<void>;
  listGrammarTopics(): Promise<GrammarTopic[]>;
  upsertGrammarTopic(input: UpsertGrammarInput): Promise<GrammarTopic>;
  deleteGrammarTopic(id: string): Promise<void>;
  listQuizQuestions(topicKey?: string): Promise<Record<string, QuizQuestion[]>>;
  upsertQuizQuestion(topicKey: string, input: UpsertQuizQuestionInput): Promise<QuizQuestion>;
  deleteQuizQuestion(id: string, topicKey?: string): Promise<void>;

  // Materiały edukacyjne (CRUD + Storage)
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
