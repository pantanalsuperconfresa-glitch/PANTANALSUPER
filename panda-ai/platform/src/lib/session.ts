import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export type AgencyRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type Session = { userId: string; email: string | null; fullName: string | null; role: AgencyRole | null };

/** Sessão validada no servidor (getClaims valida o JWT). Uma vez por requisição. */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const { data: profile } = await supabase.from('profiles').select('full_name, agency_role').eq('id', claims.sub).maybeSingle();
  return {
    userId: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : null,
    fullName: (profile?.full_name as string | null) ?? null,
    role: (profile?.agency_role as AgencyRole | null) ?? null,
  };
});

export async function requireMember(): Promise<Session & { role: AgencyRole }> {
  const s = await getSession();
  if (!s) redirect('/login');
  if (!s.role) redirect('/acesso-pendente');
  return s as Session & { role: AgencyRole };
}

export const canEdit = (role: AgencyRole | null) => role === 'owner' || role === 'admin' || role === 'editor';
export const isAdmin = (role: AgencyRole | null) => role === 'owner' || role === 'admin';
