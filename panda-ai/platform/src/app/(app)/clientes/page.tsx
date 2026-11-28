import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { requireMember, isAdmin } from '@/lib/session';
import { ClientsListView, type ClientRow } from '@/features/clients/list-view';

export const metadata: Metadata = { title: 'Clientes' };

export default async function ClientesPage() {
  const s = await requireMember();
  const supabase = await createClient();
  const [{ data: clients }, { data: open }] = await Promise.all([
    supabase.from('clients').select('id, name, segment, status, managed_by_panda, palette, social_links').order('name'),
    supabase.from('production_requests').select('client_id').in('status', ['recebida', 'validacao', 'fila', 'producao', 'revisao', 'aprovacao']),
  ]);
  const counts = new Map<string, number>();
  for (const r of (open ?? []) as { client_id: string }[]) counts.set(r.client_id, (counts.get(r.client_id) ?? 0) + 1);
  const rows = ((clients ?? []) as Omit<ClientRow, 'open_requests'>[]).map((c) => ({ ...c, open_requests: counts.get(c.id) ?? 0 }));
  return <ClientsListView clients={rows} canCreate={isAdmin(s.role)} />;
}
