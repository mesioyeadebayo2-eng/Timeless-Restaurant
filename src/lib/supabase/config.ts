export interface SupabaseConfigStatus {
  url: string | null;
  anonKey: string | null;
  hasServiceRoleKey: boolean;
  isConfigured: boolean;
  isServerReady: boolean;
}

/**
 * Inspects Supabase integration readiness without exposing privileged keys to client bundles
 * or making unrequested external connections before official credentials are added.
 */
export function getSupabaseConfig(): SupabaseConfigStatus {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());

  return {
    url,
    anonKey,
    hasServiceRoleKey,
    isConfigured: Boolean(url && anonKey),
    isServerReady: Boolean(url && anonKey && hasServiceRoleKey),
  };
}
