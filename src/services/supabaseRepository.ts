import { GUEST_USER } from '../data/seedUsersAndMaterials';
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
import type { DownloadDescriptor, PlatformModeInfo, PlatformRepository } from './contracts';
import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';

/**
 * Szkielet produkcyjny dla backendu Supabase (Auth + Postgres z RLS + prywatny Storage).
 *
 * Przełączenie aplikacji:
 * 1. Uruchom skrypt supabase/schema.sql w SQL Editor swojego projektu Supabase.
 * 2. Utwórz prywatny bucket Storage o nazwie: "tutoring-materials".
 * 3. Włącz logowanie Google w Authentication → Sign In / Providers.
 * 4. Ustaw zmienne środowiskowe w .env:
 *    VITE_DATA_MODE=supabase
 *    VITE_SUPABASE_URL=...
 *    VITE_SUPABASE_PUBLISHABLE_KEY=...
 */
export class SupabaseRepository implements PlatformRepository {
  getModeInfo(): PlatformModeInfo {
    return {
      mode: 'supabase',
      supabaseConfigured: isSupabaseConfigured(),
      label: 'Supabase (Auth + Postgres RLS + Storage)',
    };
  }

  private client() {
    const sb = getSupabaseClient();
    if (!sb) {
      throw new Error('Brak konfiguracji Supabase. Uzupełnij VITE_SUPABASE_URL i VITE_SUPABASE_PUBLISHABLE_KEY.');
    }
    return sb;
  }

  async getCurrentUser(): Promise<UserProfile> {
    const sb = this.client();
    // [SUPABASE HOOKUP]: pobierz aktualną sesję i powiązany wiersz z tabeli public.profiles
    const { data, error } = await sb.auth.getUser();
    if (error || !data.user) return GUEST_USER;

    const { data: profile } = await sb
      .from('profiles')
      .select('id, full_name, email, role, auth_provider, school_level, class_label, assigned_tutor_id, created_at')
      .eq('id', data.user.id)
      .single();

    if (!profile) return GUEST_USER;
    const initials = (profile.full_name || profile.email || 'U')
      .split(/\s+/)
      .map((part: string) => part[0]?.toUpperCase() ?? '')
      .slice(0, 2)
      .join('');

    return {
      id: profile.id,
      name: profile.full_name,
      email: profile.email,
      role: profile.role as UserRole,
      authProvider: profile.auth_provider === 'google' ? 'google' : 'site',
      schoolLevel: profile.school_level === 'lo' ? 'lo' : undefined,
      classLabel: profile.class_label ?? undefined,
      assignedTutorId: profile.assigned_tutor_id ?? undefined,
      avatarInitials: initials || 'U',
      createdAt: profile.created_at,
    };
  }

  async switchDemoUser(_userId: string): Promise<UserProfile> {
    throw new Error('Przełączanie kont demo jest wyłączone w trybie produkcyjnym Supabase.');
  }

  async signInWithGoogle(): Promise<UserProfile> {
    const sb = this.client();
    const { error } = await sb.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return this.getCurrentUser();
  }

  async signInWithEmail(email: string, password: string): Promise<UserProfile> {
    const sb = this.client();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return this.getCurrentUser();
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
    // [SUPABASE HOOKUP]: SELECT z public.profiles (RLS: tutor/admin)
    throw new Error('Metoda listUsers() wymaga dokończenia podpięcia do tabeli public.profiles w Supabase.');
  }

  async addStudent(_input: CreateStudentInput): Promise<UserProfile> {
    // [SUPABASE HOOKUP]: Edge Function zapraszająca ucznia (inviteUserByEmail) i przypisująca assigned_tutor_id
    throw new Error('Metoda addStudent() powinna być wywoływana przez bezpieczną Edge Function w Supabase.');
  }

  async updateUserRole(_userId: string, _newRole: UserRole): Promise<UserProfile> {
    // [SUPABASE HOOKUP]: Edge Function aktualizująca app_metadata + public.profiles.role (tylko dla admina)
    throw new Error('Zmiana ról w produkcji powinna odbywać się przez bezpieczną Edge Function w Supabase.');
  }

  async listMaterials(): Promise<Material[]> {
    // [SUPABASE HOOKUP]: SELECT z public.materials (RLS: tylko zalogowani)
    throw new Error('Metoda listMaterials() czeka na połączenie z tabelą public.materials w Supabase.');
  }

  async createMaterial(_input: CreateMaterialInput): Promise<Material> {
    // [SUPABASE HOOKUP]: Upload do Storage "tutoring-materials" + INSERT do public.materials
    throw new Error('Metoda createMaterial() czeka na włączenie Supabase Storage i tabeli public.materials.');
  }

  async updateMaterial(_id: string, _patch: Partial<CreateMaterialInput>): Promise<Material> {
    // [SUPABASE HOOKUP]: UPDATE public.materials (RLS: tutor/admin)
    throw new Error('Metoda updateMaterial() czeka na połączenie z Supabase.');
  }

  async deleteMaterial(_id: string): Promise<void> {
    // [SUPABASE HOOKUP]: DELETE pliku ze Storage + DELETE z public.materials
    throw new Error('Metoda deleteMaterial() czeka na połączenie z Supabase.');
  }

  async getMaterialDownloadUrl(materialId: string): Promise<DownloadDescriptor> {
    const sb = this.client();
    const { data: meta, error: metaError } = await sb
      .from('materials')
      .select('storage_path, file_name')
      .eq('id', materialId)
      .single();

    if (metaError || !meta) {
      throw new Error('Nie udało się odnaleźć pliku materiału.');
    }

    const { data, error } = await sb.storage
      .from('tutoring-materials')
      .createSignedUrl(meta.storage_path, 60);

    if (error || !data?.signedUrl) {
      throw new Error('Brak uprawnień do pobrania pliku (RLS / podpisany link).');
    }

    return {
      url: data.signedUrl,
      fileName: meta.file_name,
      isTemporaryObjectUrl: false,
    };
  }

  async listAccessGrants(): Promise<AccessGrant[]> {
    // [SUPABASE HOOKUP]: SELECT z public.material_access
    throw new Error('Metoda listAccessGrants() czeka na połączenie z Supabase.');
  }

  async grantAccess(_materialId: string, _studentId: string): Promise<AccessGrant> {
    // [SUPABASE HOOKUP]: INSERT INTO public.material_access (RLS: tutor/admin)
    throw new Error('Metoda grantAccess() czeka na połączenie z Supabase.');
  }

  async revokeAccess(_materialId: string, _studentId: string): Promise<void> {
    // [SUPABASE HOOKUP]: DELETE FROM public.material_access (RLS: tutor/admin)
    throw new Error('Metoda revokeAccess() czeka na połączenie z Supabase.');
  }

  async requestAccess(_materialId: string, _note?: string): Promise<AccessRequest> {
    // [SUPABASE HOOKUP]: INSERT INTO public.access_requests (resource_type='material')
    throw new Error('Metoda requestAccess() czeka na połączenie z Supabase.');
  }

  async listQuizAccessGrants(): Promise<QuizAccessGrant[]> {
    // [SUPABASE HOOKUP]: SELECT z public.quiz_access
    throw new Error('Metoda listQuizAccessGrants() czeka na połączenie z tabelą public.quiz_access w Supabase.');
  }

  async grantQuizAccess(_topicKey: string, _studentId: string): Promise<QuizAccessGrant> {
    // [SUPABASE HOOKUP]: INSERT INTO public.quiz_access (RLS: tutor/admin)
    throw new Error('Metoda grantQuizAccess() czeka na połączenie z Supabase.');
  }

  async revokeQuizAccess(_topicKey: string, _studentId: string): Promise<void> {
    // [SUPABASE HOOKUP]: DELETE FROM public.quiz_access (RLS: tutor/admin)
    throw new Error('Metoda revokeQuizAccess() czeka na połączenie z Supabase.');
  }

  async requestQuizAccess(_topicKey: string, _note?: string): Promise<AccessRequest> {
    // [SUPABASE HOOKUP]: INSERT INTO public.access_requests (resource_type='quiz')
    throw new Error('Metoda requestQuizAccess() czeka na połączenie z Supabase.');
  }

  async listAccessRequests(): Promise<AccessRequest[]> {
    // [SUPABASE HOOKUP]: SELECT z public.access_requests
    throw new Error('Metoda listAccessRequests() czeka na połączenie z Supabase.');
  }

  async resolveAccessRequest(_requestId: string, _decision: 'approved' | 'rejected'): Promise<AccessRequest> {
    // [SUPABASE HOOKUP]: UPDATE public.access_requests + INSERT do material_access lub quiz_access
    throw new Error('Metoda resolveAccessRequest() czeka na połączenie z Supabase.');
  }

  async listQuizProgress(_userId?: string): Promise<QuizProgress[]> {
    // [SUPABASE HOOKUP]: SELECT z public.quiz_progress
    throw new Error('Metoda listQuizProgress() czeka na połączenie z Supabase.');
  }

  async saveQuizResult(_topicKey: string, _accuracy: number, _xpEarned: number): Promise<QuizProgress> {
    // [SUPABASE HOOKUP]: UPSERT do public.quiz_progress (RLS sprawdza quiz_access lub rolę tutor/admin)
    throw new Error('Metoda saveQuizResult() czeka na połączenie z Supabase.');
  }

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    // [SUPABASE HOOKUP]: SELECT z public.audit_logs (RLS wyłącznie dla admina)
    throw new Error('Metoda listAuditLogs() czeka na połączenie z Supabase.');
  }

  async resetDemoData(): Promise<void> {
    throw new Error('Reset danych demo nie jest dostępny w trybie Supabase.');
  }
}
