import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl &&
      supabasePublishableKey &&
      !supabaseUrl.includes('TWOJ-PROJEKT') &&
      !supabasePublishableKey.includes('TWOJ_KLUCZ'),
  );
}

let cachedClient: SupabaseClient | null = null;

/**
 * Tworzy pojedynczą instancję klienta Supabase.
 * Używamy WYŁĄCZNIE klucza publicznego (publishable / anon) — nigdy service_role!
 * Uprawnienia produkcyjne muszą być egzekwowane po stronie serwera przez polityki RLS.
 */
export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured() || !supabaseUrl || !supabasePublishableKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
}
