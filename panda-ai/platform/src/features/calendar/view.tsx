import Link from 'next/link';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { ButtonLink, Card, Notice, PageHeader, cn } from '@/components/ui';
import { getRange, toISODate, type CalendarView } from '@/lib/domain/calendar';
import { localDateKey, localTime } from '@/lib/domain/timezone';
import { NETWORK, PLACEMENT, POST_STATUS, labelOf } from '@/lib/domain/labels';

export type CalPost = { id: string; title: string; client: string; color: string | null; network: string; placement: string; status: string; scheduled_at: string; caption: string | null };

const statusDot: Record<string, string> = { rascunho: 'bg-fg-subtle', aguardando_aprovacao: 'bg-warning', aprovado: 'bg-success', agendado: 'bg-accent', publicado: 'bg-accent', falhou: 'bg-danger', cancelado: 'bg-fg-subtle' };
const WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const monthTitle = (d: Date) => new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
const dayTitle = (d: Date) => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', timeZone: 'UTC' }).format(d);

function PostChip({ p, compact }: { p: CalPost; compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 rounded-md border border-border bg-surface px-1.5 py-1 text-[11.5px] leading-tight shadow-card" title={`${p.title} · ${p.client}`}>
      <span className="h-3.5 w-0.5 shrink-0 rounded-full" style={{ background: p.color ?? 'var(--accent)' }} />
      <span className={cn('size-1.5 shrink-0 rounded-full', statusDot[p.status])} />
      <span className="tabular shrink-0 text-fg-subtle">{localTime(p.scheduled_at)}</span>
      {!compact ? <span className="truncate font-medium">{p.title}</span> : null}
    </div>
  );
}

export function CalendarViewUI(props: { view: CalendarView; anchorISO: string; todayISO: string; posts: CalPost[]; clientName: string | null; canCreate: boolean; basePath?: string; actions?: (p: CalPost) => React.ReactNode }) {
  const { view, anchorISO, todayISO, posts, clientName, canCreate, basePath = '', actions } = props;
  const anchor = new Date(`${anchorISO}T00:00:00Z`);
  const r = getRange(view, anchor);
  const byDay = new Map<string, CalPost[]>();
  for (const p of posts) { const k = localDateKey(p.scheduled_at); byDay.set(k, [...(byDay.get(k) ?? []), p]); }
  const href = (v: CalendarView, d: Date) => `${basePath}/calendario?view=${v}&data=${toISODate(d)}`;
  const title = view === 'mes' ? monthTitle(anchor) : view === 'semana' ? `Semana de ${new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(r.days[0]!)}` : dayTitle(anchor);

  return (
    <>
      <PageHeader title="Calendário editorial" description={clientName ? `Planejamento de ${clientName}.` : 'Visão global de todos os clientes. Selecione um cliente para ver só a agenda dele.'} actions={canCreate ? <ButtonLink href={`${basePath}/calendario/novo`}><Plus className="size-4" /> Planejar publicação</ButtonLink> : null} />
      <div className="mb-4"><Notice title="Publicação automática desligada">Nenhuma postagem é enviada às redes sem a integração Meta conectada e autorização configurada. Aprovar aqui não publica.</Notice></div>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-1">
            <Link aria-label="Anterior" href={href(view, r.prev)} className="grid size-9 place-items-center rounded-lg hover:bg-surface-2"><ChevronLeft className="size-4" /></Link>
            <Link aria-label="Próximo" href={href(view, r.next)} className="grid size-9 place-items-center rounded-lg hover:bg-surface-2"><ChevronRight className="size-4" /></Link>
            <Link href={href(view, new Date(`${todayISO}T00:00:00Z`))} className="ml-1 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface-2">Hoje</Link>
          </div>
          <h2 className="font-display text-lg font-semibold first-letter:uppercase">{title}</h2>
          <div className="ml-auto inline-flex rounded-lg border border-border p-0.5" role="tablist" aria-label="Visualização">
            {(['dia', 'semana', 'mes'] as const).map((v) => (
              <Link key={v} role="tab" aria-selected={v === view} href={href(v, anchor)} className={cn('rounded-md px-3 py-1.5 text-sm font-medium', v === view ? 'bg-surface-2 text-fg' : 'text-fg-muted hover:text-fg')}>{v === 'mes' ? 'Mês' : v === 'semana' ? 'Semana' : 'Dia'}</Link>
            ))}
          </div>
        </div>

        {view === 'dia' ? (
          <ul className="divide-y divide-border">
            {(byDay.get(anchorISO) ?? []).length === 0 ? <li className="px-5 py-12 text-center text-sm text-fg-subtle">Nenhuma publicação neste dia.</li> : null}
            {(byDay.get(anchorISO) ?? []).map((p) => (
              <li key={p.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
                <span className="tabular w-14 shrink-0 font-display text-lg font-semibold">{localTime(p.scheduled_at)}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.title}</p>
                  <p className="text-xs text-fg-subtle">{p.client} · {labelOf(NETWORK, p.network)} {labelOf(PLACEMENT, p.placement)} · {labelOf(POST_STATUS, p.status)}</p>
                  {p.caption ? <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-fg-muted">{p.caption}</p> : null}
                </div>
                {actions ? <div className="flex gap-2">{actions(p)}</div> : null}
              </li>
            ))}
          </ul>
        ) : (
          <div>
            <div className="grid grid-cols-7 border-b border-border bg-surface-2/50 text-xs font-medium text-fg-subtle">
              {WEEKDAYS.map((w) => <div key={w} className="px-2 py-2">{w}</div>)}
            </div>
            <div className="grid grid-cols-7">
              {r.days.map((d) => {
                const key = toISODate(d);
                const list = byDay.get(key) ?? [];
                const outside = view === 'mes' && d.getUTCMonth() !== anchor.getUTCMonth();
                const isToday = key === todayISO;
                return (
                  <Link key={key} href={href('dia', d)} className={cn('group min-h-24 border-b border-r border-border p-1.5 transition-colors hover:bg-surface-2/60 sm:min-h-28', view === 'semana' && 'min-h-56 sm:min-h-72', outside && 'bg-surface-2/30')}>
                    <span className={cn('tabular mb-1 inline-grid size-6 place-items-center rounded-full text-xs', isToday ? 'bg-accent font-semibold text-accent-fg' : outside ? 'text-fg-subtle' : 'text-fg-muted')}>{d.getUTCDate()}</span>
                    <div className="grid gap-1">
                      {list.slice(0, view === 'semana' ? 8 : 3).map((p) => <PostChip key={p.id} p={p} compact={false} />)}
                      {list.length > (view === 'semana' ? 8 : 3) ? <span className="px-1 text-[11px] text-fg-subtle">+{list.length - (view === 'semana' ? 8 : 3)}</span> : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </Card>
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-subtle">
        {POST_STATUS.filter(([k]) => k !== 'cancelado').map(([k, l]) => <span key={k} className="inline-flex items-center gap-1.5"><span className={cn('size-1.5 rounded-full', statusDot[k])} />{l}</span>)}
      </div>
    </>
  );
}
