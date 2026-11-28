import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSupabaseEnv } from './env';

export async function createClient() {
  const cookieStore = await cookies(); // torna a rota dinâmica (nunca pré-renderiza dados de sessão)
  const env = getSupabaseEnv();
  if (!env) redirect('/configuracao-pendente');
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components não gravam cookies; o proxy renova a sessão.
        }
      },
    },
  });
}
