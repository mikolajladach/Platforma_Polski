import {
  GUEST_USER,
  SEED_ACCESS_GRANTS,
  SEED_ACCESS_REQUESTS,
  SEED_AUDIT_LOGS,
  SEED_MATERIALS,
  SEED_QUIZ_PROGRESS,
  SEED_USERS,
} from '../data/seedUsersAndMaterials';
import type {
  AccessGrant,
  AccessRequest,
  AuditLogCategory,
  AuditLogEntry,
  CreateMaterialInput,
  DemoDataSnapshot,
  Material,
  QuizProgress,
  UserProfile,
  UserRole,
} from '../types/domain';
import type { DownloadDescriptor, PlatformModeInfo, PlatformRepository } from './contracts';

const STORAGE_KEY = 'platforma_polski_demo_v1';
const SNAPSHOT_VERSION = 1;

function createSeedSnapshot(): DemoDataSnapshot {
  return {
    version: SNAPSHOT_VERSION,
    currentUserId: GUEST_USER.id,
    users: structuredClone(SEED_USERS),
    materials: structuredClone(SEED_MATERIALS),
    accessGrants: structuredClone(SEED_ACCESS_GRANTS),
    accessRequests: structuredClone(SEED_ACCESS_REQUESTS),
    quizProgress: structuredClone(SEED_QUIZ_PROGRESS),
    auditLogs: structuredClone(SEED_AUDIT_LOGS),
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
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
      if (!parsed || parsed.version !== SNAPSHOT_VERSION || !Array.isArray(parsed.users)) {
        const fresh = createSeedSnapshot();
        this.save(fresh);
        return fresh;
      }
      return parsed;
    } catch {
      const fresh = createSeedSnapshot();
      return fresh;
    }
  }

  private save(snapshot: DemoDataSnapshot): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Brak dostępu do localStorage (np. tryb prywatny) — ignorujemy zapis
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
    snapshot.auditLogs = [entry, ...snapshot.auditLogs].slice(0, 120);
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
      label: 'Tryb poglądowy (dane lokalne + seed)',
    };
  }

  async getCurrentUser(): Promise<UserProfile> {
    return this.getActor(this.load());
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

  async listMaterials(): Promise<Material[]> {
    return this.load().materials;
  }

  async createMaterial(input: CreateMaterialInput): Promise<Material> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['tutor', 'admin'], 'Brak uprawnień do dodawania materiałów.');
    const material: Material = {
      id: makeId('mat'),
      ...input,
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
      `Utworzono „${material.title}” (${material.level.toUpperCase()} / ${material.scope}).`,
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
    snapshot.accessRequests = snapshot.accessRequests.filter((r) => r.materialId !== id);
    this.pushLog(snapshot, actor, 'material', 'Usunięto materiał', `Usunięto „${target.title}” wraz z powiązanymi dostępami.`);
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

  async listAccessRequests(): Promise<AccessRequest[]> {
    return this.load().accessRequests;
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

    // Automatycznie oznacz otwarte prośby jako zaakceptowane
    snapshot.accessRequests = snapshot.accessRequests.map((req) =>
      req.materialId === materialId && req.studentId === studentId && req.status === 'pending'
        ? { ...req, status: 'approved', resolvedAt: new Date().toISOString() }
        : req,
    );

    const material = snapshot.materials.find((m) => m.id === materialId);
    const student = snapshot.users.find((u) => u.id === studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      'Przyznano dostęp',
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
      'Odebrano dostęp',
      `${student?.name ?? studentId} stracił(a) dostęp do „${material?.title ?? materialId}”.`,
    );
    this.save(snapshot);
  }

  async requestAccess(materialId: string, note?: string): Promise<AccessRequest> {
    const snapshot = this.load();
    const actor = this.getActor(snapshot);
    this.assertRole(actor, ['student'], 'Tylko zalogowany uczeń może wysłać prośbę o dostęp.');

    const existingPending = snapshot.accessRequests.find(
      (r) => r.materialId === materialId && r.studentId === actor.id && r.status === 'pending',
    );
    if (existingPending) return existingPending;

    const req: AccessRequest = {
      id: makeId('req'),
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
      'Wysłano prośbę o dostęp',
      `${actor.name} prosi o plik „${material?.title ?? materialId}”.`,
    );
    this.save(snapshot);
    return req;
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
    }

    const material = snapshot.materials.find((m) => m.id === target.materialId);
    const student = snapshot.users.find((u) => u.id === target.studentId);
    this.pushLog(
      snapshot,
      actor,
      'access',
      decision === 'approved' ? 'Zaakceptowano prośbę o dostęp' : 'Odrzucono prośbę o dostęp',
      `${student?.name ?? target.studentId} — „${material?.title ?? target.materialId}”.`,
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
    const userId = actor.id === 'guest' ? 'guest' : actor.id;
    const existing = snapshot.quizProgress.find(
      (p) => p.userId === userId && p.topicKey === topicKey,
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
        p.userId === userId && p.topicKey === topicKey ? updated : p,
      );
    } else {
      updated = {
        userId,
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
      'Ukończono sesję powtórkową',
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
