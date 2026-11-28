import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

export const ACTIVE_CLIENT_COOKIE = 'panda_client';

export type ClientSummary = { id: string; name: string; slug: string; segment: string; status: string; palette: { name?: string; hex: string }[]; logo_path: string | null };

/** Clientes visíveis ao usuário (a RLS filtra) — base do seletor global. */
export const listAccessibleClients = cache(async (): Promise<ClientSummary[]> => {
  const supabase = await createClient();
  const { data } = await supabase.from('clients').select('id, name, slug, segment, status, palette, logo_path').neq('status', 'arquivado').order('name');
  return (data ?? []) as ClientSummary[];
});

/** Cliente selecionado globalmente. Validado contra a lista acessível: um cookie forjado não dá acesso. */
export const getActiveClient = cache(async (): Promise<ClientSummary | null> => {
  const id = (await cookies()).get(ACTIVE_CLIENT_COOKIE)?.value;
  if (!id) return null;
  const clients = await listAccessibleClients();
  return clients.find((c) => c.id === id) ?? null;
});
