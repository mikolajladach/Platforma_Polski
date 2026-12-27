import { GUEST_USER } from '../data/seedUsersAndMaterials';
import type {
  AccessGrant,
  AccessRequest,
  AuditLogCategory,
  AuditLogEntry,
  ChoiceQuestion,
  ClozeQuestion,
  CreateMaterialInput,
  CreateStudentInput,
  CurriculumScope,
  Epoch,
  ErrorFixQuestion,
  GrammarMistake,
  GrammarRule,
  GrammarTopic,
  Material,
  MaterialFileType,
  MaterialTargetType,
  QuizAccessGrant,
  QuizProgress,
  QuizQuestion,
  Reading,
  ReadingCharacter,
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
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

const STORAGE_BUCKET = 'tutoring-materials';

function buildInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function slugifyId(prefix: string, text: string): string {
  const clean = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${clean || 'element'}-${suffix}`;
}

function sanitizeFileName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'L')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function redirectUrl(): string {
  return `${window.location.origin}${window.location.pathname}`;
}

function mapQuizRow(row: {
  id: string;
  question_type: string;
  payload: Record<string, unknown>;
}): QuizQuestion {
  const p = row.payload ?? {};
  if (row.question_type === 'cloze') {
    const q: ClozeQuestion = {
      id: row.id,
      type: 'cloze',
      prompt: String(p.prompt ?? ''),
      sentenceBefore: String(p.sentenceBefore ?? ''),
      sentenceAfter: String(p.sentenceAfter ?? ''),
      wordBank: Array.isArray(p.wordBank) ? p.wordBank.map(String) : [],
      correctAnswer: String(p.correctAnswer ?? ''),
      explanation: String(p.explanation ?? ''),
    };
    return q;
  }
  if (row.question_type === 'error-fix') {
    const q: ErrorFixQuestion = {
      id: row.id,
      type: 'error-fix',
      prompt: String(p.prompt ?? ''),
      faultySentence: String(p.faultySentence ?? ''),
      options: Array.isArray(p.options) ? p.options.map(String) : [],
      correctIndex: Number(p.correctIndex ?? 0),
      explanation: String(p.explanation ?? ''),
    };
    return q;
  }
  const q: ChoiceQuestion = {
    id: row.id,
    type: 'choice',
    prompt: String(p.prompt ?? ''),
    options: Array.isArray(p.options) ? p.options.map(String) : [],
    correctIndex: Number(p.correctIndex ?? 0),
    explanation: String(p.explanation ?? ''),
  };
  return q;
}

/**
 * Produkcyjna implementacja backendu Supabase:
 * - Auth Google (PKCE) + logowanie/rejestracja e-mail/hasło
 * - Postgres + RLS na wszystkich tabelach
 * - Pełny CMS (lektury, gramatyka, fiszki)
 * - Prawdziwy upload i pobieranie plików przez podpisane linki z prywatnego bucketu "tutoring-materials"
 *
 * Kluczem uprawnień (material_access, quiz_access, access_requests, role_assignments)
 * jest adres e-mail (lowercase), dzięki czemu korepetytor może nadawać dostępy
 * także uczniom, którzy nie zalogowali się jeszcze po raz pierwszy przez Google.
 */
export class SupabaseRepository implements PlatformRepository {
  getModeInfo(): PlatformModeInfo {
    return {
      mode: 'supabase',
      supabaseConfigured: isSupabaseConfigured(),
      label: 'Supabase (Auth Google + Postgres RLS + Storage)',
    };
  }

  private client() {
    const sb = getSupabaseClient();
    if (!sb) {
      throw new Error(
        'Brak konfiguracji Supabase. Uzupełnij VITE_SUPABASE_URL i VITE_SUPABASE_PUBLISHABLE_KEY.',
      );
    }
    return sb;
  }

  private async logAudit(
    category: AuditLogCategory,
    action: string,
    details: string,
    actorOverride?: UserProfile,
  ): Promise<void> {
    try {
      const sb = this.client();
      const actor = actorOverride ?? (await this.getCurrentUser());
      if (actor.role === 'guest' || !actor.email) return;
      await sb.from('audit_logs').insert({
        actor_email: actor.email.toLowerCase(),
        actor_name: actor.name,
        actor_role: actor.role,
        category,
        action,
        details,
      });
    } catch {
      // Logowanie audytowe nie powinno blokować głównej operacji użytkownika
    }
  }

  async getCurrentUser(): Promise<UserProfile> {
    const sb = this.client();
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return GUEST_USER;

    const { data: profile } = await sb
      .from('profiles')
      .select('id, full_name, email, role, auth_provider, class_label, assigned_tutor_email, created_at')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!profile) {
      const email = (data.user.email ?? '').toLowerCase();
      if (!email) return GUEST_USER;
      const name = String(
        data.user.user_metadata?.full_name ??
          data.user.user_metadata?.name ??
          email.split('@')[0],
      );
      return {
        id: email,
        authUserId: data.user.id,
        name,
        email,
        role: 'student',
        authProvider: data.user.app_metadata?.provider === 'google' ? 'google' : 'site',
        schoolLevel: 'lo',
        classLabel: 'LO — matura podstawowa',
        avatarInitials: buildInitials(name),
        createdAt: data.user.created_at ?? new Date().toISOString(),
      };
    }

    const email = String(profile.email).toLowerCase();
    const name = String(profile.full_name || email);
    return {
      id: email,
      authUserId: String(profile.id),
      name,
      email,
      role: profile.role as UserRole,
      authProvider: profile.auth_provider === 'google' ? 'google' : 'site',
      schoolLevel: profile.role === 'student' ? 'lo' : undefined,
      classLabel: profile.class_label ?? undefined,
      assignedTutorId: profile.assigned_tutor_email
        ? String(profile.assigned_tutor_email).toLowerCase()
        : undefined,
      avatarInitials: buildInitials(name),
      createdAt: String(profile.created_at),
    };
  }

  onAuthChange(cb: () => void): () => void {
    const sb = getSupabaseClient();
    if (!sb) return () => {};
    const { data } = sb.auth.onAuthStateChange((event) => {
      if (
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT' ||
        event === 'USER_UPDATED' ||
        event === 'TOKEN_REFRESHED'
      ) {
        cb();
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  }

  async switchDemoUser(_userId: string): Promise<UserProfile> {
    throw new Error('Przełączanie kont demo jest wyłączone — zaloguj się swoim kontem Google lub e-mailem.');
  }

  async signInWithGoogle(): Promise<UserProfile> {
    const sb = this.client();
    const { error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl(),
      },
    });
    if (error) {
      throw new Error(
        error.message.includes('provider is not enabled')
          ? 'Logowanie Google nie zostało jeszcze włączone w panelu Supabase (Authentication → Providers → Google).'
          : error.message,
      );
    }
    return this.getCurrentUser();
  }

  async signInWithEmail(email: string, password: string): Promise<UserProfile> {
    const sb = this.client();
    const { error } = await sb.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) throw new Error('Nieprawidłowy adres e-mail lub hasło (lub konto wymaga potwierdzenia).');
    const user = await this.getCurrentUser();
    await this.logAudit('auth', 'Logowanie e-mail', `Zalogowano: ${user.email}.`, user);
    return user;
  }

  async signUpWithEmail(email: string, password: string, fullName: string): Promise<SignUpResult> {
    const sb = this.client();
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim() || cleanEmail.split('@')[0];
    const { data, error } = await sb.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { full_name: cleanName },
        emailRedirectTo: redirectUrl(),
      },
    });
    if (error) throw new Error(error.message);
    if (!data.session) {
      return {
        user: GUEST_USER,
        needsEmailConfirmation: true,
      };
    }
    const user = await this.getCurrentUser();
    await this.logAudit('auth', 'Rejestracja konta', `Utworzono konto: ${user.email}.`, user);
    return {
      user,
      needsEmailConfirmation: false,
    };
  }

  async signOut(): Promise<UserProfile> {
    const sb = this.client();
    const { error } = await sb.auth.signOut();
    if (error) {
      await sb.auth.signOut({ scope: 'local' });
    }
    return GUEST_USER;
  }

  async listUsers(): Promise<UserProfile[]> {
    const sb = this.client();
    const me = await this.getCurrentUser();
    if (me.role === 'guest') return [GUEST_USER];

    const { data: assignments, error } = await sb
      .from('role_assignments')
      .select('email, full_name, role, class_label, assigned_tutor_email, auth_provider, created_at')
      .order('role', { ascending: true })
      .order('full_name', { ascending: true });

    if (error) throw new Error(error.message);

    // Jeśli użytkownik jest kadrą, dołączamy też authUserId z tabeli profiles
    const profileIdByEmail = new Map<string, string>();
    if (me.role === 'tutor' || me.role === 'admin') {
      const { data: profiles } = await sb.from('profiles').select('id, email');
      for (const p of profiles ?? []) {
        profileIdByEmail.set(String(p.email).toLowerCase(), String(p.id));
      }
    } else if (me.authUserId) {
      profileIdByEmail.set(me.email.toLowerCase(), me.authUserId);
    }

    return (assignments ?? []).map((row) => {
      const email = String(row.email).toLowerCase();
      const name = String(row.full_name || email);
      return {
        id: email,
        authUserId: profileIdByEmail.get(email),
        name,
        email,
        role: row.role as UserRole,
        authProvider: row.auth_provider === 'google' ? 'google' : 'site',
        schoolLevel: row.role === 'student' ? 'lo' : undefined,
        classLabel: row.class_label ?? undefined,
        assignedTutorId: row.assigned_tutor_email
          ? String(row.assigned_tutor_email).toLowerCase()
          : undefined,
        avatarInitials: buildInitials(name),
        createdAt: String(row.created_at),
      };
    });
  }

  async addStudent(input: CreateStudentInput): Promise<UserProfile> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const email = input.email.trim().toLowerCase();
    const fullName = input.name.trim();
    if (!fullName || !email) {
      throw new Error('Podaj imię i nazwisko oraz adres e-mail ucznia.');
    }

    const row = {
      email,
      full_name: fullName,
      role: 'student',
      class_label: input.classLabel.trim() || 'LO — matura podstawowa',
      assigned_tutor_email: actor.role === 'tutor' ? actor.email.toLowerCase() : null,
      auth_provider: input.authProvider,
    };

    const { error } = await sb.from('role_assignments').upsert(row, { onConflict: 'email' });
    if (error) throw new Error(error.message);

    await this.logAudit(
      'admin',
      'Dodano ucznia',
      `${fullName} (${email}) przypisany do: ${actor.name}.`,
      actor,
    );

    return {
      id: email,
      name: fullName,
      email,
      role: 'student',
      authProvider: input.authProvider,
      schoolLevel: 'lo',
      classLabel: row.class_label,
      assignedTutorId: row.assigned_tutor_email ?? undefined,
      avatarInitials: buildInitials(fullName),
      createdAt: new Date().toISOString(),
    };
  }

  async updateUserRole(userId: string, newRole: UserRole): Promise<UserProfile> {
    if (newRole === 'guest') throw new Error('Nie można ustawić roli Gość dla zapisanego konta.');
    const sb = this.client();
    const email = userId.trim().toLowerCase();
    const { data, error } = await sb
      .from('role_assignments')
      .update({
        role: newRole,
        assigned_tutor_email: newRole === 'student' ? undefined : null,
      })
      .eq('email', email)
      .select('email, full_name, role, class_label, assigned_tutor_email, auth_provider, created_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się zmienić roli.');

    await this.logAudit('admin', 'Zmieniono rolę', `${email} → ${newRole}.`);

    return {
      id: email,
      name: String(data.full_name),
      email,
      role: data.role as UserRole,
      authProvider: data.auth_provider === 'google' ? 'google' : 'site',
      schoolLevel: data.role === 'student' ? 'lo' : undefined,
      classLabel: data.class_label ?? undefined,
      assignedTutorId: data.assigned_tutor_email
        ? String(data.assigned_tutor_email).toLowerCase()
        : undefined,
      avatarInitials: buildInitials(String(data.full_name)),
      createdAt: String(data.created_at),
    };
  }

  async upsertRoleAssignment(input: RoleAssignmentInput): Promise<UserProfile> {
    const sb = this.client();
    const email = input.email.trim().toLowerCase();
    const fullName = input.name.trim();
    if (!email || !fullName) {
      throw new Error('Podaj imię/nazwisko oraz adres e-mail.');
    }

    const row = {
      email,
      full_name: fullName,
      role: input.role,
      class_label:
        input.role === 'student' ? (input.classLabel?.trim() || 'LO — matura podstawowa') : null,
      assigned_tutor_email:
        input.role === 'student' && input.assignedTutorEmail
          ? input.assignedTutorEmail.trim().toLowerCase()
          : null,
      auth_provider: input.authProvider ?? 'google',
    };

    const { data, error } = await sb
      .from('role_assignments')
      .upsert(row, { onConflict: 'email' })
      .select('email, full_name, role, class_label, assigned_tutor_email, auth_provider, created_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się zapisać konta.');

    await this.logAudit(
      'admin',
      'Zapisano konto / uprawnienia',
      `${fullName} (${email}) — rola: ${input.role}.`,
    );

    return {
      id: email,
      name: String(data.full_name),
      email,
      role: data.role as UserRole,
      authProvider: data.auth_provider === 'google' ? 'google' : 'site',
      schoolLevel: data.role === 'student' ? 'lo' : undefined,
      classLabel: data.class_label ?? undefined,
      assignedTutorId: data.assigned_tutor_email
        ? String(data.assigned_tutor_email).toLowerCase()
        : undefined,
      avatarInitials: buildInitials(String(data.full_name)),
      createdAt: String(data.created_at),
    };
  }

  async deleteRoleAssignment(email: string): Promise<void> {
    const sb = this.client();
    const normalized = email.trim().toLowerCase();
    const { error } = await sb.from('role_assignments').delete().eq('email', normalized);
    if (error) throw new Error(error.message);
    await this.logAudit('admin', 'Usunięto wpis z listy kont', normalized);
  }

  // === CMS: epoki, lektury, gramatyka, fiszki ===
  async listEpochs(): Promise<Epoch[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('epochs')
      .select('id, sort_order, name, period, description, key_characteristics')
      .order('sort_order', { ascending: true });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      level: 'lo',
      order: Number(row.sort_order),
      name: String(row.name),
      period: String(row.period),
      description: String(row.description ?? ''),
      keyCharacteristics: Array.isArray(row.key_characteristics)
        ? row.key_characteristics.map(String)
        : [],
    }));
  }

  async listReadings(): Promise<Reading[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('readings')
      .select(
        'id, epoch_id, scope, title, author, genre, short_summary, full_summary, motifs, characters, exam_contexts',
      )
      .order('title', { ascending: true });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      epochId: String(row.epoch_id),
      level: 'lo',
      scope: row.scope as CurriculumScope,
      title: String(row.title),
      author: String(row.author),
      genre: String(row.genre ?? ''),
      shortSummary: String(row.short_summary ?? ''),
      fullSummary: String(row.full_summary ?? ''),
      motifs: Array.isArray(row.motifs) ? row.motifs.map(String) : [],
      characters: Array.isArray(row.characters) ? (row.characters as ReadingCharacter[]) : [],
      examContexts: Array.isArray(row.exam_contexts) ? row.exam_contexts.map(String) : [],
    }));
  }

  async upsertReading(input: UpsertReadingInput): Promise<Reading> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const id = input.id?.trim() || slugifyId('lo', input.title);
    const payload = {
      id,
      epoch_id: input.epochId,
      scope: input.scope,
      title: input.title.trim(),
      author: input.author.trim(),
      genre: input.genre.trim(),
      short_summary: input.shortSummary.trim(),
      full_summary: input.fullSummary.trim(),
      motifs: input.motifs.filter((m) => m.trim().length > 0),
      characters: input.characters.filter((c) => c.name.trim().length > 0),
      exam_contexts: input.examContexts.filter((c) => c.trim().length > 0),
      updated_at: new Date().toISOString(),
      updated_by: actor.authUserId ?? null,
    };

    const { error } = await sb.from('readings').upsert(payload, { onConflict: 'id' });
    if (error) throw new Error(error.message);

    await this.logAudit(
      'material',
      input.id ? 'Zaktualizowano lekturę' : 'Dodano lekturę',
      `„${payload.title}” (${payload.author}).`,
      actor,
    );

    return {
      id,
      epochId: payload.epoch_id,
      level: 'lo',
      scope: payload.scope,
      title: payload.title,
      author: payload.author,
      genre: payload.genre,
      shortSummary: payload.short_summary,
      fullSummary: payload.full_summary,
      motifs: payload.motifs,
      characters: payload.characters,
      examContexts: payload.exam_contexts,
    };
  }

  async deleteReading(id: string): Promise<void> {
    const sb = this.client();
    const { error } = await sb.from('readings').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await sb.from('quiz_questions').delete().eq('topic_key', `reading:${id}`);
    await sb.from('quiz_access').delete().eq('topic_key', `reading:${id}`);
    await this.logAudit('material', 'Usunięto lekturę', id);
  }

  async listGrammarTopics(): Promise<GrammarTopic[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('grammar_topics')
      .select('id, scope, title, category, short_summary, rules, common_mistakes')
      .order('title', { ascending: true });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      level: 'lo',
      scope: row.scope as CurriculumScope,
      title: String(row.title),
      category: String(row.category ?? ''),
      shortSummary: String(row.short_summary ?? ''),
      rules: Array.isArray(row.rules) ? (row.rules as GrammarRule[]) : [],
      commonMistakes: Array.isArray(row.common_mistakes)
        ? (row.common_mistakes as GrammarMistake[])
        : [],
    }));
  }

  async upsertGrammarTopic(input: UpsertGrammarInput): Promise<GrammarTopic> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const id = input.id?.trim() || slugifyId('lo-gram', input.title);
    const payload = {
      id,
      scope: input.scope,
      title: input.title.trim(),
      category: input.category.trim(),
      short_summary: input.shortSummary.trim(),
      rules: input.rules.filter((r) => r.heading.trim().length > 0),
      common_mistakes: input.commonMistakes.filter((m) => m.wrong.trim().length > 0),
      updated_at: new Date().toISOString(),
      updated_by: actor.authUserId ?? null,
    };

    const { error } = await sb.from('grammar_topics').upsert(payload, { onConflict: 'id' });
    if (error) throw new Error(error.message);

    await this.logAudit(
      'material',
      input.id ? 'Zaktualizowano dział gramatyki' : 'Dodano dział gramatyki',
      `„${payload.title}”.`,
      actor,
    );

    return {
      id,
      level: 'lo',
      scope: payload.scope,
      title: payload.title,
      category: payload.category,
      shortSummary: payload.short_summary,
      rules: payload.rules,
      commonMistakes: payload.common_mistakes,
    };
  }

  async deleteGrammarTopic(id: string): Promise<void> {
    const sb = this.client();
    const { error } = await sb.from('grammar_topics').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await sb.from('quiz_questions').delete().eq('topic_key', `grammar:${id}`);
    await sb.from('quiz_access').delete().eq('topic_key', `grammar:${id}`);
    await this.logAudit('material', 'Usunięto dział gramatyki', id);
  }

  async listQuizQuestions(topicKey?: string): Promise<Record<string, QuizQuestion[]>> {
    const sb = this.client();
    let query = sb
      .from('quiz_questions')
      .select('id, topic_key, sort_order, question_type, payload')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (topicKey) {
      query = query.eq('topic_key', topicKey);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);

    const grouped: Record<string, QuizQuestion[]> = {};
    for (const row of data ?? []) {
      const key = String(row.topic_key);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(
        mapQuizRow({
          id: String(row.id),
          question_type: String(row.question_type),
          payload: (row.payload ?? {}) as Record<string, unknown>,
        }),
      );
    }
    return grouped;
  }

  async upsertQuizQuestion(
    topicKey: string,
    input: UpsertQuizQuestionInput,
  ): Promise<QuizQuestion> {
    const sb = this.client();
    const id = input.id?.trim() || slugifyId('q', topicKey);
    const { id: _ignored, type, ...rest } = input;
    void _ignored;

    let sortOrder = 0;
    if (!input.id) {
      const { count } = await sb
        .from('quiz_questions')
        .select('id', { count: 'exact', head: true })
        .eq('topic_key', topicKey);
      sortOrder = count ?? 0;
    }

    const row: Record<string, unknown> = {
      id,
      topic_key: topicKey,
      question_type: type,
      payload: rest,
      updated_at: new Date().toISOString(),
    };
    if (!input.id) row.sort_order = sortOrder;

    const { error } = await sb.from('quiz_questions').upsert(row, { onConflict: 'id' });
    if (error) throw new Error(error.message);

    await this.logAudit(
      'quiz',
      input.id ? 'Zaktualizowano pytanie w fiszkach' : 'Dodano pytanie do fiszek',
      `Temat: ${topicKey} (${id}).`,
    );

    return {
      ...input,
      id,
    } as QuizQuestion;
  }

  async deleteQuizQuestion(id: string): Promise<void> {
    const sb = this.client();
    const { error } = await sb.from('quiz_questions').delete().eq('id', id);
    if (error) throw new Error(error.message);
    await this.logAudit('quiz', 'Usunięto pytanie z fiszek', id);
  }

  // === Materiały i prywatny Storage ===
  async listMaterials(): Promise<Material[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('materials')
      .select(
        'id, title, description, file_name, file_type, file_size_label, storage_path, sample_content, scope, target_type, target_id, created_by_email, updated_at',
      )
      .order('updated_at', { ascending: false });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      description: String(row.description ?? ''),
      fileName: String(row.file_name),
      fileType: row.file_type as MaterialFileType,
      fileSizeLabel: String(row.file_size_label ?? ''),
      storagePath: row.storage_path ? String(row.storage_path) : null,
      level: 'lo',
      scope: row.scope as CurriculumScope,
      targetType: row.target_type as MaterialTargetType,
      targetId: String(row.target_id),
      sampleContent: String(row.sample_content ?? ''),
      updatedAt: String(row.updated_at),
      createdBy: String(row.created_by_email ?? ''),
    }));
  }

  async createMaterial(input: CreateMaterialInput): Promise<Material> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const id = slugifyId('mat', input.title);

    let storagePath: string | null = null;
    let fileName = input.fileName.trim() || `${sanitizeFileName(input.title) || 'material'}.txt`;
    let fileSizeLabel = input.fileSizeLabel.trim() || '—';

    if (input.file) {
      const safeName = sanitizeFileName(input.file.name) || 'plik';
      storagePath = `${id}/${safeName}`;
      fileName = input.file.name;
      fileSizeLabel = formatFileSize(input.file.size);

      const { error: uploadError } = await sb.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, input.file, { upsert: true });
      if (uploadError) {
        throw new Error(`Nie udało się wgrać pliku do Storage: ${uploadError.message}`);
      }
    }

    const row = {
      id,
      title: input.title.trim(),
      description: input.description.trim(),
      file_name: fileName,
      file_type: input.fileType,
      file_size_label: fileSizeLabel,
      storage_path: storagePath,
      sample_content: input.sampleContent,
      scope: input.scope,
      target_type: input.targetType,
      target_id: input.targetId,
      created_by_email: actor.email.toLowerCase(),
      updated_at: new Date().toISOString(),
    };

    const { error } = await sb.from('materials').insert(row);
    if (error) {
      if (storagePath) {
        await sb.storage.from(STORAGE_BUCKET).remove([storagePath]);
      }
      throw new Error(error.message);
    }

    await this.logAudit(
      'material',
      'Dodano materiał',
      `„${row.title}” (${storagePath ? 'plik w Storage' : 'notatka tekstowa'}).`,
      actor,
    );

    return {
      id,
      title: row.title,
      description: row.description,
      fileName: row.file_name,
      fileType: row.file_type,
      fileSizeLabel: row.file_size_label,
      storagePath,
      level: 'lo',
      scope: row.scope,
      targetType: row.target_type,
      targetId: row.target_id,
      sampleContent: row.sample_content,
      updatedAt: row.updated_at,
      createdBy: row.created_by_email,
    };
  }

  async updateMaterial(id: string, patch: Partial<CreateMaterialInput>): Promise<Material> {
    const sb = this.client();
    const { data: existing, error: fetchErr } = await sb
      .from('materials')
      .select(
        'id, title, description, file_name, file_type, file_size_label, storage_path, sample_content, scope, target_type, target_id, created_by_email',
      )
      .eq('id', id)
      .single();

    if (fetchErr || !existing) throw new Error('Nie znaleziono materiału.');

    let storagePath: string | null = existing.storage_path ? String(existing.storage_path) : null;
    let fileName = patch.fileName?.trim() || String(existing.file_name);
    let fileSizeLabel = patch.fileSizeLabel?.trim() || String(existing.file_size_label ?? '');

    if (patch.file) {
      const safeName = sanitizeFileName(patch.file.name) || 'plik';
      const newPath = `${id}/${safeName}`;
      const { error: uploadError } = await sb.storage
        .from(STORAGE_BUCKET)
        .upload(newPath, patch.file, { upsert: true });
      if (uploadError) {
        throw new Error(`Nie udało się wgrać nowego pliku: ${uploadError.message}`);
      }
      if (storagePath && storagePath !== newPath) {
        await sb.storage.from(STORAGE_BUCKET).remove([storagePath]);
      }
      storagePath = newPath;
      fileName = patch.file.name;
      fileSizeLabel = formatFileSize(patch.file.size);
    }

    const updatedRow = {
      title: patch.title?.trim() ?? String(existing.title),
      description: patch.description?.trim() ?? String(existing.description ?? ''),
      file_name: fileName,
      file_type: (patch.fileType ?? existing.file_type) as MaterialFileType,
      file_size_label: fileSizeLabel,
      storage_path: storagePath,
      sample_content: patch.sampleContent ?? String(existing.sample_content ?? ''),
      scope: (patch.scope ?? existing.scope) as CurriculumScope,
      target_type: (patch.targetType ?? existing.target_type) as MaterialTargetType,
      target_id: patch.targetId ?? String(existing.target_id),
      updated_at: new Date().toISOString(),
    };

    const { error } = await sb.from('materials').update(updatedRow).eq('id', id);
    if (error) throw new Error(error.message);

    await this.logAudit('material', 'Zaktualizowano materiał', `„${updatedRow.title}”.`);

    return {
      id,
      title: updatedRow.title,
      description: updatedRow.description,
      fileName: updatedRow.file_name,
      fileType: updatedRow.file_type,
      fileSizeLabel: updatedRow.file_size_label,
      storagePath,
      level: 'lo',
      scope: updatedRow.scope,
      targetType: updatedRow.target_type,
      targetId: updatedRow.target_id,
      sampleContent: updatedRow.sample_content,
      updatedAt: updatedRow.updated_at,
      createdBy: String(existing.created_by_email ?? ''),
    };
  }

  async deleteMaterial(id: string): Promise<void> {
    const sb = this.client();
    const { data: existing } = await sb
      .from('materials')
      .select('title, storage_path')
      .eq('id', id)
      .maybeSingle();

    if (existing?.storage_path) {
      await sb.storage.from(STORAGE_BUCKET).remove([String(existing.storage_path)]);
    }

    const { error } = await sb.from('materials').delete().eq('id', id);
    if (error) throw new Error(error.message);

    await this.logAudit('material', 'Usunięto materiał', String(existing?.title ?? id));
  }

  async getMaterialDownloadUrl(materialId: string): Promise<DownloadDescriptor> {
    const sb = this.client();
    const { data: meta, error: metaError } = await sb
      .from('materials')
      .select('storage_path, file_name, sample_content')
      .eq('id', materialId)
      .single();

    if (metaError || !meta) {
      throw new Error('Nie udało się odnaleźć pliku materiału.');
    }

    if (meta.storage_path) {
      const { data, error } = await sb.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(String(meta.storage_path), 60, {
          download: String(meta.file_name),
        });

      if (error || !data?.signedUrl) {
        throw new Error('Brak uprawnień do pobrania pliku (RLS / podpisany link).');
      }

      return {
        url: data.signedUrl,
        fileName: String(meta.file_name),
        isTemporaryObjectUrl: false,
      };
    }

    // Fallback dla materiałów seedowych zapisanych jako notatka tekstowa
    const blob = new Blob([String(meta.sample_content ?? '')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    return {
      url,
      fileName: String(meta.file_name),
      isTemporaryObjectUrl: true,
    };
  }

  // === Uprawnienia do materiałów ===
  async listAccessGrants(): Promise<AccessGrant[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('material_access')
      .select('id, material_id, student_email, granted_by_email, granted_at');
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      materialId: String(row.material_id),
      studentId: String(row.student_email).toLowerCase(),
      grantedBy: String(row.granted_by_email ?? ''),
      grantedAt: String(row.granted_at),
    }));
  }

  async grantAccess(materialId: string, studentId: string): Promise<AccessGrant> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const studentEmail = studentId.trim().toLowerCase();

    const { data, error } = await sb
      .from('material_access')
      .upsert(
        {
          material_id: materialId,
          student_email: studentEmail,
          granted_by_email: actor.email.toLowerCase(),
        },
        { onConflict: 'material_id,student_email' },
      )
      .select('id, material_id, student_email, granted_by_email, granted_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się nadać dostępu.');

    await sb
      .from('access_requests')
      .update({ status: 'approved', resolved_at: new Date().toISOString() })
      .eq('resource_type', 'material')
      .eq('material_id', materialId)
      .eq('student_email', studentEmail)
      .eq('status', 'pending');

    await this.logAudit(
      'access',
      'Przyznano dostęp do materiału',
      `${studentEmail} → ${materialId}.`,
      actor,
    );

    return {
      id: String(data.id),
      materialId: String(data.material_id),
      studentId: String(data.student_email).toLowerCase(),
      grantedBy: String(data.granted_by_email ?? ''),
      grantedAt: String(data.granted_at),
    };
  }

  async revokeAccess(materialId: string, studentId: string): Promise<void> {
    const sb = this.client();
    const studentEmail = studentId.trim().toLowerCase();
    const { error } = await sb
      .from('material_access')
      .delete()
      .eq('material_id', materialId)
      .eq('student_email', studentEmail);
    if (error) throw new Error(error.message);

    await this.logAudit('access', 'Odebrano dostęp do materiału', `${studentEmail} ← ${materialId}.`);
  }

  async requestAccess(materialId: string, note?: string): Promise<AccessRequest> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const studentEmail = actor.email.toLowerCase();

    const { data: existing } = await sb
      .from('access_requests')
      .select('id, resource_type, material_id, topic_key, student_email, status, note, created_at, resolved_at')
      .eq('resource_type', 'material')
      .eq('material_id', materialId)
      .eq('student_email', studentEmail)
      .eq('status', 'pending')
      .maybeSingle();

    if (existing) {
      return {
        id: String(existing.id),
        resourceType: 'material',
        materialId: existing.material_id ? String(existing.material_id) : undefined,
        studentId: String(existing.student_email).toLowerCase(),
        status: existing.status as AccessRequest['status'],
        note: existing.note ? String(existing.note) : undefined,
        createdAt: String(existing.created_at),
        resolvedAt: existing.resolved_at ? String(existing.resolved_at) : undefined,
      };
    }

    const { data, error } = await sb
      .from('access_requests')
      .insert({
        resource_type: 'material',
        material_id: materialId,
        student_email: studentEmail,
        status: 'pending',
        note: note?.trim() || null,
      })
      .select('id, resource_type, material_id, topic_key, student_email, status, note, created_at, resolved_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się wysłać prośby.');

    await this.logAudit('access', 'Prośba o materiał', `${studentEmail} → ${materialId}.`, actor);

    return {
      id: String(data.id),
      resourceType: 'material',
      materialId: data.material_id ? String(data.material_id) : undefined,
      studentId: String(data.student_email).toLowerCase(),
      status: data.status as AccessRequest['status'],
      note: data.note ? String(data.note) : undefined,
      createdAt: String(data.created_at),
    };
  }

  // === Uprawnienia do fiszek ===
  async listQuizAccessGrants(): Promise<QuizAccessGrant[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('quiz_access')
      .select('id, topic_key, student_email, granted_by_email, granted_at');
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      topicKey: String(row.topic_key),
      studentId: String(row.student_email).toLowerCase(),
      grantedBy: String(row.granted_by_email ?? ''),
      grantedAt: String(row.granted_at),
    }));
  }

  async grantQuizAccess(topicKey: string, studentId: string): Promise<QuizAccessGrant> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const studentEmail = studentId.trim().toLowerCase();

    const { data, error } = await sb
      .from('quiz_access')
      .upsert(
        {
          topic_key: topicKey,
          student_email: studentEmail,
          granted_by_email: actor.email.toLowerCase(),
        },
        { onConflict: 'topic_key,student_email' },
      )
      .select('id, topic_key, student_email, granted_by_email, granted_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się odblokować fiszek.');

    await sb
      .from('access_requests')
      .update({ status: 'approved', resolved_at: new Date().toISOString() })
      .eq('resource_type', 'quiz')
      .eq('topic_key', topicKey)
      .eq('student_email', studentEmail)
      .eq('status', 'pending');

    await this.logAudit('access', 'Odblokowano fiszki', `${studentEmail} → ${topicKey}.`, actor);

    return {
      id: String(data.id),
      topicKey: String(data.topic_key),
      studentId: String(data.student_email).toLowerCase(),
      grantedBy: String(data.granted_by_email ?? ''),
      grantedAt: String(data.granted_at),
    };
  }

  async revokeQuizAccess(topicKey: string, studentId: string): Promise<void> {
    const sb = this.client();
    const studentEmail = studentId.trim().toLowerCase();
    const { error } = await sb
      .from('quiz_access')
      .delete()
      .eq('topic_key', topicKey)
      .eq('student_email', studentEmail);
    if (error) throw new Error(error.message);

    await this.logAudit('access', 'Zablokowano fiszki', `${studentEmail} ← ${topicKey}.`);
  }

  async requestQuizAccess(topicKey: string, note?: string): Promise<AccessRequest> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    const studentEmail = actor.email.toLowerCase();

    const { data: existing } = await sb
      .from('access_requests')
      .select('id, resource_type, material_id, topic_key, student_email, status, note, created_at, resolved_at')
      .eq('resource_type', 'quiz')
      .eq('topic_key', topicKey)
      .eq('student_email', studentEmail)
      .eq('status', 'pending')
      .maybeSingle();

    if (existing) {
      return {
        id: String(existing.id),
        resourceType: 'quiz',
        topicKey: existing.topic_key ? String(existing.topic_key) : undefined,
        studentId: String(existing.student_email).toLowerCase(),
        status: existing.status as AccessRequest['status'],
        note: existing.note ? String(existing.note) : undefined,
        createdAt: String(existing.created_at),
      };
    }

    const { data, error } = await sb
      .from('access_requests')
      .insert({
        resource_type: 'quiz',
        topic_key: topicKey,
        student_email: studentEmail,
        status: 'pending',
        note: note?.trim() || null,
      })
      .select('id, resource_type, material_id, topic_key, student_email, status, note, created_at, resolved_at')
      .single();

    if (error || !data) throw new Error(error?.message ?? 'Nie udało się wysłać prośby o fiszki.');

    await this.logAudit('access', 'Prośba o fiszki', `${studentEmail} → ${topicKey}.`, actor);

    return {
      id: String(data.id),
      resourceType: 'quiz',
      topicKey: data.topic_key ? String(data.topic_key) : undefined,
      studentId: String(data.student_email).toLowerCase(),
      status: data.status as AccessRequest['status'],
      note: data.note ? String(data.note) : undefined,
      createdAt: String(data.created_at),
    };
  }

  // === Prośby uczniów ===
  async listAccessRequests(): Promise<AccessRequest[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('access_requests')
      .select('id, resource_type, material_id, topic_key, student_email, status, note, created_at, resolved_at')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      resourceType: row.resource_type as AccessRequest['resourceType'],
      materialId: row.material_id ? String(row.material_id) : undefined,
      topicKey: row.topic_key ? String(row.topic_key) : undefined,
      studentId: String(row.student_email).toLowerCase(),
      status: row.status as AccessRequest['status'],
      note: row.note ? String(row.note) : undefined,
      createdAt: String(row.created_at),
      resolvedAt: row.resolved_at ? String(row.resolved_at) : undefined,
    }));
  }

  async resolveAccessRequest(
    requestId: string,
    decision: 'approved' | 'rejected',
  ): Promise<AccessRequest> {
    const sb = this.client();
    const { data: req, error: reqErr } = await sb
      .from('access_requests')
      .select('id, resource_type, material_id, topic_key, student_email, note, created_at')
      .eq('id', requestId)
      .single();

    if (reqErr || !req) throw new Error('Nie znaleziono prośby o dostęp.');

    const resolvedAt = new Date().toISOString();
    const { error: updErr } = await sb
      .from('access_requests')
      .update({ status: decision, resolved_at: resolvedAt })
      .eq('id', requestId);
    if (updErr) throw new Error(updErr.message);

    if (decision === 'approved') {
      if (req.resource_type === 'material' && req.material_id) {
        await this.grantAccess(String(req.material_id), String(req.student_email));
      } else if (req.resource_type === 'quiz' && req.topic_key) {
        await this.grantQuizAccess(String(req.topic_key), String(req.student_email));
      }
    } else {
      await this.logAudit(
        'access',
        'Odrzucono prośbę',
        `${req.student_email} (${req.material_id ?? req.topic_key}).`,
      );
    }

    return {
      id: String(req.id),
      resourceType: req.resource_type as AccessRequest['resourceType'],
      materialId: req.material_id ? String(req.material_id) : undefined,
      topicKey: req.topic_key ? String(req.topic_key) : undefined,
      studentId: String(req.student_email).toLowerCase(),
      status: decision,
      note: req.note ? String(req.note) : undefined,
      createdAt: String(req.created_at),
      resolvedAt,
    };
  }

  // === Postępy fiszek ===
  async listQuizProgress(userId?: string): Promise<QuizProgress[]> {
    const sb = this.client();
    let query = sb
      .from('quiz_progress')
      .select('user_id, topic_key, best_accuracy, xp_earned, completed_sessions, last_completed_at');
    if (userId) query = query.eq('user_id', userId);
    const { data, error } = await query;
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      userId: String(row.user_id),
      topicKey: String(row.topic_key),
      bestAccuracy: Number(row.best_accuracy),
      xpEarned: Number(row.xp_earned),
      completedSessions: Number(row.completed_sessions),
      lastCompletedAt: String(row.last_completed_at),
    }));
  }

  async saveQuizResult(topicKey: string, accuracy: number, xpEarned: number): Promise<QuizProgress> {
    const sb = this.client();
    const actor = await this.getCurrentUser();
    if (!actor.authUserId) {
      throw new Error('Musisz być zalogowany, aby zapisać wynik fiszek.');
    }

    const { data: existing } = await sb
      .from('quiz_progress')
      .select('best_accuracy, xp_earned, completed_sessions')
      .eq('user_id', actor.authUserId)
      .eq('topic_key', topicKey)
      .maybeSingle();

    const row = {
      user_id: actor.authUserId,
      topic_key: topicKey,
      best_accuracy: existing ? Math.max(Number(existing.best_accuracy), accuracy) : accuracy,
      xp_earned: existing ? Number(existing.xp_earned) + xpEarned : xpEarned,
      completed_sessions: existing ? Number(existing.completed_sessions) + 1 : 1,
      last_completed_at: new Date().toISOString(),
    };

    const { error } = await sb
      .from('quiz_progress')
      .upsert(row, { onConflict: 'user_id,topic_key' });
    if (error) throw new Error(error.message);

    await this.logAudit(
      'quiz',
      'Ukończono sesję fiszek',
      `${topicKey}: ${accuracy}%, +${xpEarned} XP.`,
      actor,
    );

    return {
      userId: row.user_id,
      topicKey: row.topic_key,
      bestAccuracy: row.best_accuracy,
      xpEarned: row.xp_earned,
      completedSessions: row.completed_sessions,
      lastCompletedAt: row.last_completed_at,
    };
  }

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from('audit_logs')
      .select('id, created_at, actor_email, actor_name, actor_role, category, action, details')
      .order('created_at', { ascending: false })
      .limit(150);
    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => ({
      id: String(row.id),
      timestamp: String(row.created_at),
      actorId: String(row.actor_email ?? ''),
      actorName: String(row.actor_name ?? ''),
      actorRole: (row.actor_role as UserRole) ?? 'student',
      category: row.category as AuditLogCategory,
      action: String(row.action),
      details: String(row.details ?? ''),
    }));
  }

  async resetDemoData(): Promise<void> {
    throw new Error('Reset danych demo jest wyłączony w trybie produkcyjnym Supabase.');
  }
}
