import Link from 'next/link';
import { ArrowUpRight, CalendarClock, CheckCircle2, Inbox, Lightbulb, PlugZap } from 'lucide-react';
import { Badge, Card, CardHeader, EmptyState, PageHeader, cn } from '@/components/ui';
import { fmtDateTime, fmtNumber } from '@/components/format';
import { INTEGRATION_STATUS, NETWORK, PLACEMENT, POST_STATUS, PRODUCTION_STATUS, labelOf } from '@/lib/domain/labels';

export type DashboardData = {
  clientName: string | null;
  kpis: { open: number; awaitingApproval: number; postsNext7: number; ideasPending: number; deliveredMonth: number; referencesPending: number };
  statusCounts: Record<string, number>;
  upcoming: { id: string; title: string; client: string; network: string; placement: string; scheduled_at: string; status: string }[];
  activity: { id: number; title: string; client: string; to_status: string | null; event: string; created_at: string }[];
  integrations: { provider: string; status: string }[];
};

const PROVIDER: Record<string, string> = { meta: 'Meta (Facebook/Instagram)', whatsapp: 'WhatsApp Business', render_engine: 'Motor de renderização', ai_text: 'IA de texto', ai_image: 'IA de imagem' };

function Kpi({ label, value, hint, icon: Icon, href }: { label: string; value: number; hint: string; icon: typeof Inbox; href: string }) {
  return (
    <Link href={href} className="group rounded-xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-border-strong">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-fg-muted">{label}</span>
        <Icon className="size-4 text-fg-subtle transition-colors group-hover:text-accent" strokeWidth={1.75} />
      </div>
      <p className="tabular mt-3 font-display text-[32px] font-bold leading-none tracking-tight text-fg">{fmtNumber(value)}</p>
      <p className="mt-2 text-xs text-fg-subtle">{hint}</p>
    </Link>
  );
}

const FLOW = PRODUCTION_STATUS.filter(([k]) => k !== 'cancelada');

export function DashboardView({ data }: { data: DashboardData }) {
  const total = FLOW.reduce((s, [k]) => s + (data.statusCounts[k] ?? 0), 0);
  return (
    <>
      <PageHeader
        eyebrow={data.clientName ? <Badge tone="accent">Cliente selecionado</Badge> : <Badge>Visão da agência</Badge>}
        title={data.clientName ?? 'Painel'}
        description={data.clientName ? 'Indicadores, produção e agenda exclusivos deste cliente.' : 'Indicadores reais de produção e agenda de todos os clientes que você acessa.'}
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Demandas abertas" value={data.kpis.open} hint="Recebidas até aprovação" icon={Inbox} href="/producao" />
        <Kpi label="Aguardando aprovação" value={data.kpis.awaitingApproval} hint="Demandas e posts" icon={CheckCircle2} href="/producao?status=aprovacao" />
        <Kpi label="Posts nos próximos 7 dias" value={data.kpis.postsNext7} hint="Planejados no calendário" icon={CalendarClock} href="/calendario?view=semana" />
        <Kpi label="Ideias para avaliar" value={data.kpis.ideasPending} hint="Sugestões pendentes" icon={Lightbulb} href="/ideias" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Fluxo de produção" description={`${fmtNumber(total)} demandas ativas e entregues · ${fmtNumber(data.kpis.deliveredMonth)} entregues no mês`} action={<Link href="/producao" className="inline-flex items-center gap-1 text-sm font-medium text-accent">Abrir <ArrowUpRight className="size-4" /></Link>} />
          <div className="p-5">
            {total === 0 ? (
              <EmptyState title="Nenhuma demanda registrada" description="Quando chegarem solicitações, o fluxo aparece aqui por etapa." />
            ) : (
              <>
                <div className="flex h-2.5 overflow-hidden rounded-full bg-surface-2">
                  {FLOW.map(([k], i) => {
                    const n = data.statusCounts[k] ?? 0;
                    return n ? <div key={k} title={`${labelOf(PRODUCTION_STATUS, k)}: ${n}`} style={{ width: `${(n / total) * 100}%`, opacity: 0.35 + (i / FLOW.length) * 0.65 }} className="bg-accent" /> : null;
                  })}
                </div>
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
                  {FLOW.map(([k, label]) => (
                    <div key={k} className="flex items-baseline justify-between gap-2 border-b border-border pb-2">
                      <dt className="text-[13px] text-fg-muted">{label}</dt>
                      <dd className="tabular font-semibold text-fg">{data.statusCounts[k] ?? 0}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Próximas publicações" action={<Link href="/calendario" className="inline-flex items-center gap-1 text-sm font-medium text-accent">Calendário <ArrowUpRight className="size-4" /></Link>} />
          {data.upcoming.length === 0 ? (
            <EmptyState title="Nada agendado" description="Planeje publicações no calendário editorial." />
          ) : (
            <ul className="divide-y divide-border">
              {data.upcoming.map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{p.title}</p>
                    <p className="truncate text-xs text-fg-subtle">{p.client} · {labelOf(NETWORK, p.network)} {labelOf(PLACEMENT, p.placement)} · {fmtDateTime(p.scheduled_at)}</p>
                  </div>
                  <Badge tone={p.status === 'aprovado' || p.status === 'agendado' ? 'success' : p.status === 'falhou' ? 'danger' : p.status === 'aguardando_aprovacao' ? 'warning' : 'neutral'}>{labelOf(POST_STATUS, p.status)}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="Atividade recente" description="Mudanças de etapa registradas automaticamente" />
          {data.activity.length === 0 ? (
            <EmptyState title="Sem atividade ainda" />
          ) : (
            <ol className="divide-y divide-border">
              {data.activity.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="size-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="min-w-0 flex-1 truncate"><b className="font-medium">{a.title}</b> <span className="text-fg-subtle">· {a.client}</span></span>
                  <span className="hidden text-fg-muted sm:inline">{a.event === 'criada' ? 'Criada' : `→ ${labelOf(PRODUCTION_STATUS, a.to_status)}`}</span>
                  <span className="tabular w-28 text-right text-xs text-fg-subtle">{fmtDateTime(a.created_at)}</span>
                </li>
              ))}
            </ol>
          )}
        </Card>
        <Card>
          <CardHeader title="Integrações" description="Estado real das conexões" action={<Link href="/integracoes" className="inline-flex items-center gap-1 text-sm font-medium text-accent">Detalhes <ArrowUpRight className="size-4" /></Link>} />
          <ul className="divide-y divide-border">
            {data.integrations.map((i) => (
              <li key={i.provider} className="flex items-center gap-3 px-5 py-3 text-sm">
                <PlugZap className="size-4 text-fg-subtle" strokeWidth={1.75} />
                <span className="flex-1">{PROVIDER[i.provider] ?? i.provider}</span>
                <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium', i.status === 'conectado' ? 'text-success' : i.status === 'erro' ? 'text-danger' : 'text-fg-subtle')}>
                  <span className={cn('size-1.5 rounded-full', i.status === 'conectado' ? 'bg-success' : i.status === 'erro' ? 'bg-danger' : 'bg-fg-subtle/50')} />
                  {labelOf(INTEGRATION_STATUS, i.status)}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-border px-5 py-3 text-xs text-fg-subtle">{data.kpis.referencesPending} referências criativas aguardam sua aprovação.</p>
        </Card>
      </div>
    </>
  );
}
