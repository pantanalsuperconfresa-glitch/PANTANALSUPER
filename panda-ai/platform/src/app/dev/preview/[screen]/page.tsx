import { notFound } from 'next/navigation';
import { isUiPreview } from '@/lib/supabase/env';
import { AppShell } from '@/components/shell/app-shell';
import { DashboardView } from '@/features/dashboard/view';
import { ClientsListView } from '@/features/clients/list-view';
import { ProductionBoardView } from '@/features/production/board-view';
import { CalendarViewUI } from '@/features/calendar/view';
import { ReferencesView } from '@/features/library/references-view';
import * as fx from '@/dev/fixtures';

async function noop() { 'use server'; }

export default async function PreviewPage({ params, searchParams }: { params: Promise<{ screen: string }>; searchParams: Promise<{ view?: string }> }) {
  if (!isUiPreview()) notFound();
  const [{ screen }, sp] = await Promise.all([params, searchParams]);
  const base = '/dev/preview';
  const views: Record<string, React.ReactNode> = {
    painel: <DashboardView data={fx.dashboard} />,
    clientes: <ClientsListView clients={fx.clientRows} canCreate basePath={base} />,
    producao: <ProductionBoardView items={fx.board} clientName={null} canCreate basePath={base} />,
    calendario: <CalendarViewUI view={sp.view === 'semana' ? 'semana' : 'mes'} anchorISO="2026-11-28" todayISO="2026-11-28" posts={fx.calPosts} clientName={null} canCreate basePath={base} />,
    referencias: <ReferencesView refs={fx.refs} filters={{}} categories={[...new Set(fx.refs.flatMap((r) => r.categories))].sort()} stats={{ total: 29, queries: 8, platforms: ['Designi'] }} basePath={base} />,
  };
  const view = views[screen];
  if (!view) notFound();
  return (
    <AppShell
      user={{ name: 'Pré-visualização', email: null, role: 'owner' }}
      clients={fx.previewClients}
      activeClientId={null}
      onSelectClient={noop}
      basePath={base}
      banner={<div className="bg-warning px-4 py-1.5 text-center text-xs font-semibold text-black">Pré-visualização de layout com dados fictícios (somente desenvolvimento) — não é o sistema conectado</div>}
    >
      {view}
    </AppShell>
  );
}
