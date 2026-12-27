import { EPOCHS, READINGS } from '../data/epochsAndReadings';
import { GRAMMAR_TOPICS } from '../data/grammarTopics';
import { QUIZ_BANK } from '../data/quizzes';
import {
  GUEST_USER,
  SEED_ACCESS_GRANTS,
  SEED_ACCESS_REQUESTS,
  SEED_AUDIT_LOGS,
  SEED_MATERIALS,
  SEED_QUIZ_ACCESS_GRANTS,
  SEED_QUIZ_PROGRESS,
  SEED_USERS,
} from '../data/seedUsersAndMaterials';
import type {
  AccessGrant,
  AccessRequest,
  AuditLogCategory,
  AuditLogEntry,
  CreateMaterialInput,
  CreateStudentInput,
  DemoDataSnapshot,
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
import type {
  DownloadDescriptor,
  PlatformModeInfo,
  PlatformRepository,
  SignUpResult,
} from './contracts';

const STORAGE_KEY = 'platforma_polski_demo_v2';
const SNAPSHOT_VERSION = 2;

function createSeedSnapshot(): DemoDataSnapshot {
  return {
    version: SNAPSHOT_VERSION,
    currentUserId: GUEST_USER.id,
    users: structuredClone(SEED_USERS),
    epochs: structuredClone(EPOCHS),
    readings: structuredClone(READINGS),
    grammarTopics: structuredClone(GRAMMAR_TOPICS),
    quizBank: structuredClone(QUIZ_BANK),
    materials: structuredClone(SEED_MATERIALS),
    accessGrants: structuredClone(SEED_ACCESS_GRANTS),
    quizAccessGrants: structuredClone(SEED_QUIZ_ACCESS_GRANTS),
    accessRequests: structuredClone(SEED_ACCESS_REQUESTS),
    quizProgress: structuredClone(SEED_QUIZ_PROGRESS),
    auditLogs: structuredClone(SEED_AUDIT_LOGS),
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function buildInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

/**
 * Implementacja demo działająca w całości w przeglądarce (localStorage).
 * UWAGA: walidacja ról tutaj służy wyłącznie symulacji przepływów UX —
 * w środowisku produkcyjnym uprawnienia muszą być weryfikowane po stronie serwera (RLS w Supabase).
 */
export class DemoRepository implements PlatformRepository {
  private load(): DemoDataSnapshot {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = createSeedSnapshot();
        this.save(fresh);
        return fresh;
      }
      const parsed = JSON.parse(raw) as DemoDataSnapshot;
      if (
        !parsed ||
        parsed.version !== SNAPSHOT_VERSION ||
        !Array.isArray(parsed.users) ||
        !Array.isArray(parsed.quizAccessGrants)
      ) {
        const fresh = createSeedSnapshot();
        this.save(fresh);
        return fresh;
      }
      return parsed;
    } catch {
      return createSeedSnapshot();
    }
  }

  private save(snapshot: DemoDataSnapshot): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Brak dostępu do localStorage (np. tryb prywatny)
    }
  }

  private getActor(snapshot: DemoDataSnapshot): UserProfile {
    return snapshot.users.find((u) => u.id === snapshot.currentUserId) ?? GUEST_USER;
  }

  private pushLog(
    snapshot: DemoDataSnapshot,
    actor: UserProfile,
    category: AuditLogCategory,
    action: string,
    details: string,
  ): void {
    const entry: AuditLogEntry = {
      id: makeId('log'),
      timestamp: new Date().toISOString(),
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      details,
      category,
    };
    snapshot.auditLogs = [entry, ...snapshot.auditLogs].slice(0, 150);
  }

  private assertRole(actor: UserProfile, allowed: UserRole[], message: string): void {
    if (!allowed.includes(actor.role)) {
      throw new Error(message);
    }
  }

  getModeInfo(): PlatformModeInfo {
    return {
      mode: 'demo',
      supabaseConfigured: false,
      label: 'Tryb poglądowy (dane lokalne + seed · szkoła średnia)',
    };
  }

  async getCurrentUser(): Promise<UserProfile> {
    return this.getActor(this.load());
  }

  onAuthChange(_cb: () => void): () => void {
    return () => {};
  }

  async signUpWithEmail(email: string, _password: string, fullName: string): Promise<SignUpResult> {
    const snapshot = this.load();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim() || cleanEmail.split('@')[0];
    let existing = snapshot.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!existing) {
      existing = {
        id: makeId('student'),
        name: cleanName,
        email: cleanEmail,
        role: 'student',
        authProvider: 'site',
        schoolLevel: 'lo',
        classLabel: 'LO — matura podstawowa',
        avatarInitials: buildInitials(cleanName),
        createdAt: new Date().toISOString(),
      };
      snapshot.users = [...snapshot.users, existing];
    }
    snapshot.currentUserId = existing.id;
    this.save(snapshot);
    return { user: existing, needsEmailConfirmation: false };
  }

  async switchDemoUser(userId: string): Promise<UserProfile> {
    const snapshot = this.load();
    const target = snapshot.users.find((u) => u.id === userId) ?? GUEST_USER;
    snapshot.currentUserId = target.id;
    this.pushLog(
      snapshot,
      target,
      'auth',
      'Przełączono konto demo',
      `Aktywna sesja zmieniona na: ${target.name} (rola: ${target.role}).`,
    );
    this.save(snapshot);
    return target;
  }

  async signInWithGoogle(): Promise<UserProfile> {
    const snapshot = this.load();
    const student =
      snapshot.users.find((u) => u.id === 'student-a') ??
      snapshot.users.find((u) => u.role === 'student') ??
      GUEST_USER;
    snapshot.currentUserId = student.id;
    this.pushLog(
      snapshot,
      student,
      'auth',
      'Logowanie przez Google (demo)',
      `Symulowano OAuth Google i powiązano z profilem ucznia: ${student.email}.`,
    );
    this.save(snapshot);
    return student;
  }

  async signInWithEmail(email: string, _password: string): Promise<UserProfile> {
    const snapshot = this.load();
    const normalized = email.trim().toLowerCase();
    const matched =
      snapshot.users.find((u) => u.email.toLowerCase() === normalized) ??
      snapshot.users.find((u) => u.id === 'student-a') ??
      GUEST_USER;
    snapshot.currentUserId = matched.id;
    this.pushLog(
      snapshot,
      matched,
      'auth',
      'Logowanie kontem strony (demo)',
      `Symulowano logowanie e-mail do profilu: ${matched.name} (${matched.role}).`,
    );
    this.save(snapshot);
    return matched;
  }

  async signOut(): Promise<UserProfile> {
    const snapshot = this.load();
    const previous = this.getActor(snapshot);
    snapshot.currentUserId = GUEST_USER.id;
    this.pushLog(snapshot, previous, 'auth', 'Wylogowano (demo)', `Zakończono sesję: ${previous.name}.`);
    this.save(snapshot);
    return GUEST_USER;
  }

  async listUsers(): Promise<UserProfile[]> {
    return this.load().users;
  }

  async addStudent(input: CreateStudentInput): Promise<UserProfile> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor lub administrator może dodać ucznia.');

    const cleanName = input.name.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    if (!cleanName || !cleanEmail) {
      throw new Error('Podaj imię i nazwisko oraz adres e-mail ucznia.');
    }
    if (snapshot.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('Użytkownik z takim adresem e-mail już istnieje.');
    }

    const student: UserProfile = {
      id: makeId('student'),
      name: cleanName,
      email: cleanEmail,
      role: 'student',
      authProvider: input.authProvider,
      schoolLevel: 'lo',
      classLabel: input.classLabel.trim() || 'LO — matura podstawowa',
      assignedTutorId: actor.role === 'tutor' ? actor.id : undefined,
      avatarInitials: buildInitials(cleanName),
      createdAt: new Date().toISOString(),
    };
    snapshot.users = [...snapshot.users, student];
    this.pushLog(
      snapshot,
      actor,
      'admin',
      'Dodano nowego ucznia',
      `${student.name} (${student.classLabel}) przypisany do: ${actor.name}.`,
    );
    this.save(snapshot);
    return student;
  }

  async updateUserRole(userId: string, newRole: UserRole): Promise<UserProfile> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['admin'], 'Tylko administrator może zmieniać role użytkowników.');
    const target = snapshot.users.find((u) => u.id === userId);
    if (!target) throw new Error('Nie znaleziono użytkownika.');
    if (target.id === 'guest') throw new Error('Nie można zmienić roli konta Gość.');
    const oldRole = target.role;
    target.role = newRole;
    this.pushLog(
      snapshot,
      actor,
      'admin',
      'Zmieniono rolę użytkownika',
      `${target.name}: ${oldRole} → ${newRole}.`,
    );
    this.save(snapshot);
    return target;
  }

  async upsertRoleAssignment(input: RoleAssignmentInput): Promise<UserProfile> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['admin'], 'Tylko administrator może zarządzać kontami zespołu.');
    const cleanEmail = input.email.trim().toLowerCase();
    const existing = snapshot.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      existing.name = input.name.trim() || existing.name;
      existing.role = input.role;
      existing.classLabel = input.role === 'student' ? input.classLabel : undefined;
      existing.assignedTutorId =
        input.role === 'student' && input.assignedTutorEmail
          ? snapshot.users.find((t) => t.email.toLowerCase() === input.assignedTutorEmail?.toLowerCase())?.id
          : undefined;
      this.save(snapshot);
      return existing;
    }
    const created: UserProfile = {
      id: makeId(input.role),
      name: input.name.trim(),
      email: cleanEmail,
      role: input.role,
      authProvider: input.authProvider ?? 'google',
      schoolLevel: input.role === 'student' ? 'lo' : undefined,
      classLabel: input.role === 'student' ? input.classLabel ?? 'LO — matura podstawowa' : undefined,
      avatarInitials: buildInitials(input.name.trim()),
      createdAt: new Date().toISOString(),
    };
    snapshot.users = [...snapshot.users, created];
    this.save(snapshot);
    return created;
  }

  async deleteRoleAssignment(email: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['admin'], 'Tylko administrator może usuwać konta.');
    snapshot.users = snapshot.users.filter((u) => u.email.toLowerCase() !== email.trim().toLowerCase());
    this.save(snapshot);
  }

  async listEpochs(): Promise<Epoch[]> {
    const snapshot = this.load();
    return snapshot.epochs ?? structuredClone(EPOCHS);
  }

  async listReadings(): Promise<Reading[]> {
    const snapshot = this.load();
    return snapshot.readings ?? structuredClone(READINGS);
  }

  async upsertReading(input: UpsertReadingInput): Promise<Reading> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do edycji lektur.');
    const list = snapshot.readings ?? structuredClone(READINGS);
    const id = input.id?.trim() || makeId('lo');
    const saved: Reading = { ...input, id, level: 'lo' };
    const idx = list.findIndex((r) => r.id === id);
    snapshot.readings = idx >= 0 ? list.map((r, i) => (i === idx ? saved : r)) : [saved, ...list];
    this.pushLog(snapshot, actor, 'material', idx >= 0 ? 'Zaktualizowano lekturę' : 'Dodano lekturę', saved.title);
    this.save(snapshot);
    return saved;
  }

  async deleteReading(id: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do usuwania lektur.');
    const list = snapshot.readings ?? structuredClone(READINGS);
    snapshot.readings = list.filter((r) => r.id !== id);
    this.save(snapshot);
  }

  async listGrammarTopics(): Promise<GrammarTopic[]> {
    const snapshot = this.load();
    return snapshot.grammarTopics ?? structuredClone(GRAMMAR_TOPICS);
  }

  async upsertGrammarTopic(input: UpsertGrammarInput): Promise<GrammarTopic> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do edycji gramatyki.');
    const list = snapshot.grammarTopics ?? structuredClone(GRAMMAR_TOPICS);
    const id = input.id?.trim() || makeId('lo-gram');
    const saved: GrammarTopic = { ...input, id, level: 'lo' };
    const idx = list.findIndex((g) => g.id === id);
    snapshot.grammarTopics = idx >= 0 ? list.map((g, i) => (i === idx ? saved : g)) : [saved, ...list];
    this.pushLog(snapshot, actor, 'material', idx >= 0 ? 'Zaktualizowano dział' : 'Dodano dział', saved.title);
    this.save(snapshot);
    return saved;
  }

  async deleteGrammarTopic(id: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do usuwania działów.');
    const list = snapshot.grammarTopics ?? structuredClone(GRAMMAR_TOPICS);
    snapshot.grammarTopics = list.filter((g) => g.id !== id);
    this.save(snapshot);
  }

  async listQuizQuestions(topicKey?: string): Promise<Record<string, QuizQuestion[]>> {
    const snapshot = this.load();
    const bank = snapshot.quizBank ?? structuredClone(QUIZ_BANK);
    if (!topicKey) return bank;
    return { [topicKey]: bank[topicKey] ?? [] };
  }

  async upsertQuizQuestion(topicKey: string, input: UpsertQuizQuestionInput): Promise<QuizQuestion> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do edycji fiszek.');
    const bank = snapshot.quizBank ?? structuredClone(QUIZ_BANK);
    const id = input.id?.trim() || makeId('q');
    const saved = { ...input, id } as QuizQuestion;
    const list = bank[topicKey] ?? [];
    const idx = list.findIndex((q) => q.id === id);
    bank[topicKey] = idx >= 0 ? list.map((q, i) => (i === idx ? saved : q)) : [...list, saved];
    snapshot.quizBank = bank;
    this.save(snapshot);
    return saved;
  }

  async deleteQuizQuestion(id: string, topicKey?: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do usuwania pytań.');
    const bank = snapshot.quizBank ?? structuredClone(QUIZ_BANK);
    if (topicKey && bank[topicKey]) {
      bank[topicKey] = bank[topicKey].filter((q) => q.id !== id);
    } else {
      for (const k of Object.keys(bank)) {
        bank[k] = bank[k].filter((q) => q.id !== id);
      }
    }
    snapshot.quizBank = bank;
    this.save(snapshot);
  }

  async listMaterials(): Promise<Material[]> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    if (actor.role === 'guest') return [];
    return snapshot.materials;
  }

  async createMaterial(input: CreateMaterialInput): Promise<Material> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do dodawania materiałów.');
    const material: Material = {
      id: makeId('mat'),
      ...input,
      level: 'lo',
      fileName: input.fileName.trim() || `${input.title.toLowerCase().replace(/\s+/g, '-')}.txt`,
      fileSizeLabel: input.fileSizeLabel.trim() || '450 KB',
      updatedAt: new Date().toISOString(),
      createdBy: actor.id,
    };
    snapshot.materials = [material, ...snapshot.materials];
    this.pushLog(
      snapshot,
      actor,
      'material',
      'Dodano nowy materiał',
      `Utworzono „${material.title}” (LO / ${material.scope}).`,
    );
    this.save(snapshot);
    return material;
  }

  async updateMaterial(id: string, patch: Partial<CreateMaterialInput>): Promise<Material> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do edycji materiałów.');
    const idx = snapshot.materials.findIndex((m) => m.id === id);
    if (idx === -1) throw new Error('Nie znaleziono materiału.');
    const updated: Material = {
      ...snapshot.materials[idx],
      ...patch,
      level: 'lo',
      updatedAt: new Date().toISOString(),
    };
    snapshot.materials[idx] = updated;
    this.pushLog(snapshot, actor, 'material', 'Zaktualizowano materiał', `Zmieniono „${updated.title}”.`);
    this.save(snapshot);
    return updated;
  }

  async deleteMaterial(id: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do usuwania materiałów.');
    const target = snapshot.materials.find((m) => m.id === id);
    if (!target) return;
    snapshot.materials = snapshot.materials.filter((m) => m.id !== id);
    snapshot.accessGrants = snapshot.accessGrants.filter((g) => g.materialId !== id);
    snapshot.accessRequests = snapshot.accessRequests.filter(
      (r) => !(r.resourceType === 'material' && r.materialId === id),
    );
    this.pushLog(
      snapshot,
      actor,
      'material',
      'Usunięto materiał',
      `Usunięto „${target.title}” wraz z powiązanymi dostępami.`,
    );
    this.save(snapshot);
  }

  async getMaterialDownloadUrl(materialId: string): Promise<DownloadDescriptor> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    const material = snapshot.materials.find((m) => m.id === materialId);
    if (!material) throw new Error('Nie znaleziono materiału.');

    const canDownload =
      actor.role === 'tutor' ||
      actor.role === 'admin' ||
      snapshot.accessGrants.some((g) => g.materialId === materialId && g.studentId === actor.id);

    if (!canDownload) {
      throw new Error('Ten materiał jest zablokowany. Poproś korepetytora o przyznanie dostępu.');
    }

    const blob = new Blob([material.sampleContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    this.pushLog(
      snapshot,
      actor,
      'material',
      'Pobrano materiał (demo)',
      `Pobrano plik „${material.fileName}” (${material.title}).`,
    );
    this.save(snapshot);
    return { url, fileName: material.fileName, isTemporaryObjectUrl: true };
  }

  async listAccessGrants(): Promise<AccessGrant[]> {
    return this.load().accessGrants;
  }

  async grantAccess(materialId: string, studentId: string): Promise<AccessGrant> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor może przyznawać dostęp uczniom.');

    const existing = snapshot.accessGrants.find(
      (g) => g.materialId === materialId && g.studentId === studentId,
    );
    if (existing) return existing;

    const grant: AccessGrant = {
      id: makeId('grant'),
      materialId,
      studentId,
      grantedBy: actor.id,
      grantedAt: new Date().toISOString(),
    };
    snapshot.accessGrants = [...snapshot.accessGrants, grant];

    snapshot.accessRequests = snapshot.accessRequests.map((req) =>
      req.resourceType === 'material' &&
      req.materialId === materialId &&
      req.studentId === studentId &&
      req.status === 'pending'
        ? { ...req, status: 'approved', resolvedAt: new Date().toISOString() }
        : req,
    );

    const material = snapshot.materials.find((m) => m.id === materialId);
    const student = snapshot.users.find((u) => u.id === studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Przyznano dostęp do materiału',
      `${student?.name ?? studentId} → „${material?.title ?? materialId}”.`,
    );
    this.save(snapshot);
    return grant;
  }

  async revokeAccess(materialId: string, studentId: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor może odbierać dostęp.');
    snapshot.accessGrants = snapshot.accessGrants.filter(
      (g) => !(g.materialId === materialId && g.studentId === studentId),
    );
    const material = snapshot.materials.find((m) => m.id === materialId);
    const student = snapshot.users.find((u) => u.id === studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Odebrano dostęp do materiału',
      `${student?.name ?? studentId} stracił(a) dostęp do „${material?.title ?? materialId}”.`,
    );
    this.save(snapshot);
  }

  async requestAccess(materialId: string, note?: string): Promise<AccessRequest> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['student'], 'Tylko zalogowany uczeń może wysłać prośbę o dostęp.');

    const existingPending = snapshot.accessRequests.find(
      (r) =>
        r.resourceType === 'material' &&
        r.materialId === materialId &&
        r.studentId === actor.id &&
        r.status === 'pending',
    );
    if (existingPending) return existingPending;

    const req: AccessRequest = {
      id: makeId('req-mat'),
      resourceType: 'material',
      materialId,
      studentId: actor.id,
      status: 'pending',
      note: note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    snapshot.accessRequests = [req, ...snapshot.accessRequests];
    const material = snapshot.materials.find((m) => m.id === materialId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Wysłano prośbę o dostęp do materiału',
      `${actor.name} prosi o plik „${material?.title ?? materialId}”.`,
    );
    this.save(snapshot);
    return req;
  }

  async listQuizAccessGrants(): Promise<QuizAccessGrant[]> {
    return this.load().quizAccessGrants;
  }

  async grantQuizAccess(topicKey: string, studentId: string): Promise<QuizAccessGrant> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor może przyznawać dostęp do fiszek.');

    const existing = snapshot.quizAccessGrants.find(
      (g) => g.topicKey === topicKey && g.studentId === studentId,
    );
    if (existing) return existing;

    const grant: QuizAccessGrant = {
      id: makeId('qgrant'),
      topicKey,
      studentId,
      grantedBy: actor.id,
      grantedAt: new Date().toISOString(),
    };
    snapshot.quizAccessGrants = [...snapshot.quizAccessGrants, grant];

    snapshot.accessRequests = snapshot.accessRequests.map((req) =>
      req.resourceType === 'quiz' &&
      req.topicKey === topicKey &&
      req.studentId === studentId &&
      req.status === 'pending'
        ? { ...req, status: 'approved', resolvedAt: new Date().toISOString() }
        : req,
    );

    const student = snapshot.users.find((u) => u.id === studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Przyznano dostęp do fiszek',
      `${student?.name ?? studentId} → ${topicKey}.`,
    );
    this.save(snapshot);
    return grant;
  }

  async revokeQuizAccess(topicKey: string, studentId: string): Promise<void> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor może odbierać dostęp do fiszek.');
    snapshot.quizAccessGrants = snapshot.quizAccessGrants.filter(
      (g) => !(g.topicKey === topicKey && g.studentId === studentId),
    );
    const student = snapshot.users.find((u) => u.id === studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Odebrano dostęp do fiszek',
      `${student?.name ?? studentId} stracił(a) dostęp do fiszek: ${topicKey}.`,
    );
    this.save(snapshot);
  }

  async requestQuizAccess(topicKey: string, note?: string): Promise<AccessRequest> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['student'], 'Tylko zalogowany uczeń może wysłać prośbę o dostęp do fiszek.');

    const existingPending = snapshot.accessRequests.find(
      (r) =>
        r.resourceType === 'quiz' &&
        r.topicKey === topicKey &&
        r.studentId === actor.id &&
        r.status === 'pending',
    );
    if (existingPending) return existingPending;

    const req: AccessRequest = {
      id: makeId('req-quiz'),
      resourceType: 'quiz',
      topicKey,
      studentId: actor.id,
      status: 'pending',
      note: note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    snapshot.accessRequests = [req, ...snapshot.accessRequests];
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Wysłano prośbę o dostęp do fiszek',
      `${actor.name} prosi o odblokowanie fiszek: ${topicKey}.`,
    );
    this.save(snapshot);
    return req;
  }

  async listAccessRequests(): Promise<AccessRequest[]> {
    return this.load().accessRequests;
  }

  async resolveAccessRequest(
    requestId: string,
    decision: 'approved' | 'rejected',
  ): Promise<AccessRequest> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Tylko korepetytor może rozpatrywać prośby.');
    const target = snapshot.accessRequests.find((r) => r.id === requestId);
    if (!target) throw new Error('Nie znaleziono prośby o dostęp.');

    target.status = decision;
    target.resolvedAt = new Date().toISOString();

    if (decision === 'approved') {
      if (target.resourceType === 'material' && target.materialId) {
        const already = snapshot.accessGrants.some(
          (g) => g.materialId === target.materialId && g.studentId === target.studentId,
        );
        if (!already) {
          snapshot.accessGrants.push({
            id: makeId('grant'),
            materialId: target.materialId,
            studentId: target.studentId,
            grantedBy: actor.id,
            grantedAt: new Date().toISOString(),
          });
        }
      } else if (target.resourceType === 'quiz' && target.topicKey) {
        const already = snapshot.quizAccessGrants.some(
          (g) => g.topicKey === target.topicKey && g.studentId === target.studentId,
        );
        if (!already) {
          snapshot.quizAccessGrants.push({
            id: makeId('qgrant'),
            topicKey: target.topicKey,
            studentId: target.studentId,
            grantedBy: actor.id,
            grantedAt: new Date().toISOString(),
          });
        }
      }
    }

    const student = snapshot.users.find((u) => u.id === target.studentId);
    const what =
      target.resourceType === 'material'
        ? snapshot.materials.find((m) => m.id === target.materialId)?.title ?? target.materialId
        : `fiszki (${target.topicKey})`;

    this.pushLog(
      snapshot,
      actor,
      'access',
      decision === 'approved' ? 'Zaakceptowano prośbę o dostęp' : 'Odrzucono prośbę o dostęp',
      `${student?.name ?? target.studentId} — ${what}.`,
    );
    this.save(snapshot);
    return target;
  }

  async listQuizProgress(userId?: string): Promise<QuizProgress[]> {
    const snapshot = this.load();
    if (!userId) return snapshot.quizProgress;
    return snapshot.quizProgress.filter((p) => p.userId === userId);
  }

  async saveQuizResult(topicKey: string, accuracy: number, xpEarned: number): Promise<QuizProgress> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    if (actor.role === 'guest') {
      throw new Error('Fiszki i powtórki są dostępne wyłącznie dla zalogowanych użytkowników.');
    }
    const allowed =
      actor.role === 'tutor' ||
      actor.role === 'admin' ||
      snapshot.quizAccessGrants.some((g) => g.topicKey === topicKey && g.studentId === actor.id);
    if (!allowed) {
      throw new Error('Nie masz jeszcze przyznanego dostępu do fiszek dla tego tematu.');
    }

    const existing = snapshot.quizProgress.find(
      (p) => p.userId === actor.id && p.topicKey === topicKey,
    );

    let updated: QuizProgress;
    if (existing) {
      updated = {
        ...existing,
        bestAccuracy: Math.max(existing.bestAccuracy, accuracy),
        xpEarned: existing.xpEarned + xpEarned,
        completedSessions: existing.completedSessions + 1,
        lastCompletedAt: new Date().toISOString(),
      };
      snapshot.quizProgress = snapshot.quizProgress.map((p) =>
        p.userId === actor.id && p.topicKey === topicKey ? updated : p,
      );
    } else {
      updated = {
        userId: actor.id,
        topicKey,
        bestAccuracy: accuracy,
        xpEarned,
        completedSessions: 1,
        lastCompletedAt: new Date().toISOString(),
      };
      snapshot.quizProgress = [...snapshot.quizProgress, updated];
    }

    this.pushLog(
      snapshot,
      actor,
      'quiz',
      'Ukończono sesję fiszek',
      `Temat: ${topicKey}, wynik pierwszej próby: ${accuracy}%, zdobyte XP: +${xpEarned}.`,
    );
    this.save(snapshot);
    return updated;
  }

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['admin'], 'Podgląd logów audytowych jest dostępny tylko dla administratora.');
    return snapshot.auditLogs;
  }

  async resetDemoData(): Promise<void> {
    const fresh = createSeedSnapshot();
    this.save(fresh);
  }
}
