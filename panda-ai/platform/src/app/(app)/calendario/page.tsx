import type { Metadata } from 'next';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { getActiveClient } from '@/lib/active-client';
import { getRange, parseISODate, toISODate, type CalendarView } from '@/lib/domain/calendar';
import { localDateKey, localMidnightISO } from '@/lib/domain/timezone';
import { CalendarViewUI, type CalPost } from '@/features/calendar/view';
import { transitionPostAction } from '@/features/calendar/actions';

export const metadata: Metadata = { title: 'Calendário' };

export default async function CalendarioPage({ searchParams }: { searchParams: Promise<{ view?: string; data?: string }> }) {
  const sp = await searchParams;
  const s = await requireMember();
  const active = await getActiveClient();
  const view: CalendarView = sp.view === 'semana' || sp.view === 'dia' ? sp.view : 'mes';
  const todayISO = localDateKey(new Date().toISOString());
  const anchor = parseISODate(sp.data, new Date(`${todayISO}T00:00:00Z`));
  const r = getRange(view, anchor);
  const supabase = await createClient();
  const { data } = await supabase
    .from('scheduled_posts')
    .select('id, title, network, placement, status, scheduled_at, caption, clients(name, palette)')
    .match(active ? { client_id: active.id } : {})
    .gte('scheduled_at', localMidnightISO(toISODate(r.start)))
    .lt('scheduled_at', localMidnightISO(toISODate(r.end)))
    .neq('status', 'cancelado')
    .order('scheduled_at')
    .limit(1000);
  const posts: CalPost[] = (data ?? []).map((p) => {
    const c = (Array.isArray(p.clients) ? p.clients[0] : p.clients) as { name: string; palette: { hex: string }[] } | null;
    return { id: p.id as string, title: p.title as string, network: p.network as string, placement: p.placement as string, status: p.status as string, scheduled_at: p.scheduled_at as string, caption: p.caption as string | null, client: c?.name ?? '—', color: c?.palette?.[0]?.hex ?? null };
  });
  const editable = canEdit(s.role);
  const actions = editable
    ? (p: CalPost) => (
        <>
          {p.status === 'rascunho' ? <form action={transitionPostAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value="aguardando_aprovacao" /><Button variant="secondary" type="submit">Enviar p/ aprovação</Button></form> : null}
          {p.status === 'aguardando_aprovacao' ? <form action={transitionPostAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value="aprovado" /><Button type="submit">Aprovar</Button></form> : null}
          {p.status !== 'publicado' ? <form action={transitionPostAction}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="to" value="cancelado" /><Button variant="ghost" type="submit">Cancelar</Button></form> : null}
        </>
      )
    : undefined;
  return <CalendarViewUI view={view} anchorISO={toISODate(anchor)} todayISO={todayISO} posts={posts} clientName={active?.name ?? null} canCreate={editable} actions={actions} />;
}
