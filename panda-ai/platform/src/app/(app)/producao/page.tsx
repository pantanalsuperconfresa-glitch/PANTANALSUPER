import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { getActiveClient } from '@/lib/active-client';
import { ProductionBoardView, type BoardItem } from '@/features/production/board-view';

export const metadata: Metadata = { title: 'Produção' };

export default async function ProducaoPage() {
  const s = await requireMember();
  const active = await getActiveClient();
  const supabase = await createClient();
  const { data } = await supabase
    .from('production_requests')
    .select('id, title, kind, priority, status, channel, due_estimate, items, revision_count, clients(name)')
    .match(active ? { client_id: active.id } : {})
    .neq('status', 'cancelada')
    .order('priority', { ascending: false })
    .order('created_at')
    .limit(300);
  const items: BoardItem[] = (data ?? []).map((r) => {
    const c = r.clients as { name: string } | { name: string }[] | null;
    return {
      id: r.id as string, title: r.title as string, kind: r.kind as string, priority: r.priority as string, status: r.status as string,
      channel: r.channel as string, due_estimate: r.due_estimate as string | null, revision_count: r.revision_count as number,
      items_count: Array.isArray(r.items) ? r.items.length : 0, client: (Array.isArray(c) ? c[0]?.name : c?.name) ?? '—',
    };
  });
  return <ProductionBoardView items={items} clientName={active?.name ?? null} canCreate={canEdit(s.role)} />;
}
