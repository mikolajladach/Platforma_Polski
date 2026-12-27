export type UserRole = 'guest' | 'student' | 'tutor' | 'admin';

export type AuthProvider = 'google' | 'site' | 'none';

export type SchoolLevel = 'lo';

export type CurriculumScope = 'podstawowy' | 'rozszerzony';

export interface UserProfile {
  /** W trybie demo: lokalne ID (np. "student-a"); w trybie Supabase: e-mail lowercase */
  id: string;
  /** Prawdziwe UUID z auth.users / public.profiles (tylko gdy użytkownik zalogował się w Supabase) */
  authUserId?: string;
  name: string;
  email: string;
  role: UserRole;
  authProvider: AuthProvider;
  schoolLevel?: SchoolLevel;
  classLabel?: string;
  /** ID korepetytora prowadzącego danego ucznia (w trybie Supabase: e-mail lowercase) */
  assignedTutorId?: string;
  avatarInitials: string;
  createdAt: string;
}

export interface CreateStudentInput {
  name: string;
  email: string;
  classLabel: string;
  authProvider: 'google' | 'site';
}

export interface RoleAssignmentInput {
  email: string;
  name: string;
  role: Exclude<UserRole, 'guest'>;
  classLabel?: string;
  assignedTutorEmail?: string | null;
  authProvider?: 'google' | 'site';
}

export interface Epoch {
  id: string;
  level: SchoolLevel;
  order: number;
  name: string;
  period: string;
  description: string;
  keyCharacteristics: string[];
}

export interface ReadingCharacter {
  name: string;
  role: string;
}

export interface Reading {
  id: string;
  epochId: string;
  level: SchoolLevel;
  scope: CurriculumScope;
  title: string;
  author: string;
  genre: string;
  shortSummary: string;
  fullSummary: string;
  motifs: string[];
  characters: ReadingCharacter[];
  examContexts: string[];
}

export interface UpsertReadingInput {
  id?: string;
  epochId: string;
  scope: CurriculumScope;
  title: string;
  author: string;
  genre: string;
  shortSummary: string;
  fullSummary: string;
  motifs: string[];
  characters: ReadingCharacter[];
  examContexts: string[];
}

export interface GrammarRule {
  heading: string;
  explanation: string;
  example: string;
}

export interface GrammarMistake {
  wrong: string;
  right: string;
  why: string;
}

export interface GrammarTopic {
  id: string;
  level: SchoolLevel;
  scope: CurriculumScope;
  title: string;
  category: string;
  shortSummary: string;
  rules: GrammarRule[];
  commonMistakes: GrammarMistake[];
}

export interface UpsertGrammarInput {
  id?: string;
  scope: CurriculumScope;
  title: string;
  category: string;
  shortSummary: string;
  rules: GrammarRule[];
  commonMistakes: GrammarMistake[];
}

export type MaterialFileType = 'PDF' | 'DOCX' | 'NOTATKA';

export type MaterialTargetType = 'reading' | 'grammar';

export interface Material {
  id: string;
  title: string;
  description: string;
  fileName: string;
  fileType: MaterialFileType;
  fileSizeLabel: string;
  storagePath?: string | null;
  level: SchoolLevel;
  scope: CurriculumScope;
  targetType: MaterialTargetType;
  targetId: string;
  sampleContent: string;
  updatedAt: string;
  createdBy: string;
}

export interface CreateMaterialInput {
  title: string;
  description: string;
  fileName: string;
  fileType: MaterialFileType;
  fileSizeLabel: string;
  level: SchoolLevel;
  scope: CurriculumScope;
  targetType: MaterialTargetType;
  targetId: string;
  sampleContent: string;
  /** Prawdziwy plik do wysłania do prywatnego bucketu Supabase Storage */
  file?: File;
}

export interface AccessGrant {
  id: string;
  materialId: string;
  studentId: string;
  grantedBy: string;
  grantedAt: string;
}

export interface QuizAccessGrant {
  id: string;
  topicKey: string;
  studentId: string;
  grantedBy: string;
  grantedAt: string;
}

export type AccessRequestStatus = 'pending' | 'approved' | 'rejected';

export type AccessRequestResourceType = 'material' | 'quiz';

export interface AccessRequest {
  id: string;
  resourceType: AccessRequestResourceType;
  materialId?: string;
  topicKey?: string;
  studentId: string;
  status: AccessRequestStatus;
  note?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface ChoiceQuestion {
  id: string;
  type: 'choice';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ClozeQuestion {
  id: string;
  type: 'cloze';
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  wordBank: string[];
  correctAnswer: string;
  explanation: string;
}

export interface ErrorFixQuestion {
  id: string;
  type: 'error-fix';
  prompt: string;
  faultySentence: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type QuizQuestion = ChoiceQuestion | ClozeQuestion | ErrorFixQuestion;

export type UpsertQuizQuestionInput =
  | (Omit<ChoiceQuestion, 'id'> & { id?: string })
  | (Omit<ClozeQuestion, 'id'> & { id?: string })
  | (Omit<ErrorFixQuestion, 'id'> & { id?: string });

export interface QuizProgress {
  userId: string;
  topicKey: string;
  bestAccuracy: number;
  xpEarned: number;
  completedSessions: number;
  lastCompletedAt: string;
}

export type AuditLogCategory = 'auth' | 'access' | 'material' | 'admin' | 'quiz';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
  category: AuditLogCategory;
}

export interface DemoDataSnapshot {
  version: number;
  currentUserId: string;
  users: UserProfile[];
  epochs?: Epoch[];
  readings?: Reading[];
  grammarTopics?: GrammarTopic[];
  quizBank?: Record<string, QuizQuestion[]>;
  materials: Material[];
  accessGrants: AccessGrant[];
  quizAccessGrants: QuizAccessGrant[];
  accessRequests: AccessRequest[];
  quizProgress: QuizProgress[];
  auditLogs: AuditLogEntry[];
}
