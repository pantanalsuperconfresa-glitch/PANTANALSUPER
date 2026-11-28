import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { getActiveClient } from '@/lib/active-client';
import { DashboardView, type DashboardData } from '@/features/dashboard/view';

export const metadata: Metadata = { title: 'Painel' };

const OPEN = ['recebida', 'validacao', 'fila', 'producao', 'revisao', 'aprovacao'];

export default async function PainelPage() {
  const supabase = await createClient();
  const active = await getActiveClient();
  const scope: Record<string, string> = active ? { client_id: active.id } : {};
  const now = new Date();
  const in7 = new Date(now.getTime() + 7 * 86_400_000).toISOString();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();

  const [requests, delivered, posts, postsAwaiting, ideas, refs, events, integrations] = await Promise.all([
    supabase.from('production_requests').select('status').match(scope).neq('status', 'cancelada'),
    supabase.from('production_requests').select('id', { count: 'exact', head: true }).match(scope).eq('status', 'entregue').gte('updated_at', monthStart),
    supabase.from('scheduled_posts').select('id, title, network, placement, scheduled_at, status, clients(name)').match(scope).gte('scheduled_at', now.toISOString()).lt('scheduled_at', in7).neq('status', 'cancelado').order('scheduled_at').limit(8),
    supabase.from('scheduled_posts').select('id', { count: 'exact', head: true }).match(scope).eq('status', 'aguardando_aprovacao'),
    supabase.from('content_ideas').select('id', { count: 'exact', head: true }).match(scope).eq('status', 'sugerida'),
    supabase.from('creative_references').select('id', { count: 'exact', head: true }).eq('approval_status', 'pendente'),
    supabase.from('production_events').select('id, event, to_status, created_at, production_requests(title), clients(name)').match(scope).order('created_at', { ascending: false }).limit(8),
    supabase.from('integration_connections').select('provider, status').order('provider'),
  ]);

  const statusCounts: Record<string, number> = {};
  for (const r of (requests.data ?? []) as { status: string }[]) statusCounts[r.status] = (statusCounts[r.status] ?? 0) + 1;
  const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

  const data: DashboardData = {
    clientName: active?.name ?? null,
    kpis: {
      open: OPEN.reduce((s, k) => s + (statusCounts[k] ?? 0), 0),
      awaitingApproval: (statusCounts.aprovacao ?? 0) + (postsAwaiting.count ?? 0),
      postsNext7: posts.data?.length ?? 0,
      ideasPending: ideas.count ?? 0,
      deliveredMonth: delivered.count ?? 0,
      referencesPending: refs.count ?? 0,
    },
    statusCounts,
    upcoming: (posts.data ?? []).map((p) => ({ id: p.id as string, title: p.title as string, client: (one(p.clients as { name: string } | { name: string }[]))?.name ?? '—', network: p.network as string, placement: p.placement as string, scheduled_at: p.scheduled_at as string, status: p.status as string })),
    activity: (events.data ?? []).map((e) => ({ id: e.id as number, event: e.event as string, to_status: e.to_status as string | null, created_at: e.created_at as string, title: one(e.production_requests as { title: string } | { title: string }[])?.title ?? '—', client: one(e.clients as { name: string } | { name: string }[])?.name ?? '—' })),
    integrations: (integrations.data ?? []) as DashboardData['integrations'],
  };
  return <DashboardView data={data} />;
}
