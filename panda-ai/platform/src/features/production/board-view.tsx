import Link from 'next/link';
import { Clock, Inbox, MessageCircle, Plus } from 'lucide-react';
import { Badge, ButtonLink, Card, EmptyState, PageHeader, cn } from '@/components/ui';
import { fmtDay } from '@/components/format';
import { PRIORITY, PRODUCTION_KIND, PRODUCTION_STATUS, labelOf } from '@/lib/domain/labels';

export type BoardItem = { id: string; title: string; client: string; kind: string; priority: string; status: string; channel: string; due_estimate: string | null; items_count: number; revision_count: number };

const COLUMNS = PRODUCTION_STATUS.filter(([k]) => k !== 'cancelada');
const prioTone = (p: string) => (p === 'urgente' ? 'danger' : p === 'alta' ? 'warning' : 'neutral') as 'danger' | 'warning' | 'neutral';

export function ProductionBoardView({ items, clientName, canCreate, basePath = '' }: { items: BoardItem[]; clientName: string | null; canCreate: boolean; basePath?: string }) {
  return (
    <>
      <PageHeader
        title="Central de produção"
        description={clientName ? `Demandas de ${clientName}.` : 'Fila de todas as demandas, por etapa. Prazos só aparecem quando calculados pela capacidade real cadastrada.'}
        actions={canCreate ? <ButtonLink href={`${basePath}/producao/nova`}><Plus className="size-4" /> Nova demanda</ButtonLink> : null}
      />
      {items.length === 0 ? (
        <Card><EmptyState icon={<Inbox className="size-5" />} title="Nenhuma demanda" description="Registre solicitações recebidas do cliente. Integração com WhatsApp: veja Integrações." /></Card>
      ) : (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
          <div className="grid min-w-max auto-cols-[272px] grid-flow-col gap-3">
            {COLUMNS.map(([status, label]) => {
              const col = items.filter((i) => i.status === status);
              return (
                <section key={status} aria-label={label} className="flex flex-col rounded-xl bg-surface-2/60 p-2">
                  <header className="flex items-center justify-between px-2 py-1.5">
                    <h2 className="text-[13px] font-semibold text-fg">{label}</h2>
                    <span className="tabular rounded-md bg-surface px-1.5 text-xs text-fg-muted">{col.length}</span>
                  </header>
                  <div className="grid gap-2">
                    {col.map((i) => (
                      <Link key={i.id} href={`${basePath}/producao/${i.id}`} className="rounded-lg border border-border bg-surface p-3 shadow-card transition-colors hover:border-border-strong">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium leading-snug">{i.title}</p>
                          {i.priority !== 'normal' ? <Badge tone={prioTone(i.priority)}>{labelOf(PRIORITY, i.priority)}</Badge> : null}
                        </div>
                        <p className="mt-1 truncate text-xs text-fg-subtle">{i.client} · {labelOf(PRODUCTION_KIND, i.kind)}{i.items_count ? ` · ${i.items_count} ${i.items_count === 1 ? 'item' : 'itens'}` : ''}</p>
                        <div className="mt-2.5 flex items-center gap-3 text-xs text-fg-muted">
                          <span className={cn('inline-flex items-center gap-1', !i.due_estimate && 'text-fg-subtle')}><Clock className="size-3.5" />{i.due_estimate ? fmtDay(i.due_estimate) : 'Sem prazo'}</span>
                          {i.channel === 'whatsapp' ? <span className="inline-flex items-center gap-1"><MessageCircle className="size-3.5" />WhatsApp</span> : null}
                          {i.revision_count ? <span>{i.revision_count} rev.</span> : null}
                        </div>
                      </Link>
                    ))}
                    {col.length === 0 ? <p className="px-2 py-4 text-center text-xs text-fg-subtle">Vazio</p> : null}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
