import type { PlatformRepository } from './contracts';
import { DemoRepository } from './demoRepository';
import { isSupabaseConfigured } from './supabaseClient';
import { SupabaseRepository } from './supabaseRepository';

const requestedMode = (import.meta.env.VITE_DATA_MODE as string | undefined) ?? 'demo';

/**
 * Fabryka repozytorium.
 * Domyślnie zawsze uruchamia DemoRepository, dzięki czemu projekt działa od razu
 * na dowolnym darmowym hostingu statycznym (Netlify Drop, Vercel, GitHub Pages).
 * Po skonfigurowaniu env i uruchomieniu schema.sql można przełączyć VITE_DATA_MODE=supabase.
 */
export const platformRepository: PlatformRepository =
  requestedMode === 'supabase' && isSupabaseConfigured()
    ? new SupabaseRepository()
    : new DemoRepository();
