export type SupabaseEnv = { url: string; key: string };

/** Lê as variáveis públicas do Supabase. Retorna null quando o projeto ainda não foi conectado. */
export function getSupabaseEnv(): SupabaseEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

export const isUiPreview = () => process.env.NODE_ENV === 'development' && process.env.PANDA_UI_PREVIEW === '1';
