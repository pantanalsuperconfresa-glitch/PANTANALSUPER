import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, Field, Notice, PageHeader, Select, Textarea } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { changeStatusAction, validateItemsAction } from '@/features/production/actions';
import { PRIORITY, PRODUCTION_KIND, PRODUCTION_STATUS, labelOf } from '@/lib/domain/labels';
import { formatCents } from '@/lib/domain/money';
import { fmtDateTime, fmtDay } from '@/components/format';

export const metadata: Metadata = { title: 'Demanda' };

type Item = { name: string; price_cents: number; unit: string };

export default async function DemandaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const s = await requireMember();
  const supabase = await createClient();
  const { data: r } = await supabase.from('production_requests').select('*, clients(name)').eq('id', id).maybeSingle();
  if (!r) notFound();
  const { data: events } = await supabase.from('production_events').select('id, event, from_status, to_status, note, created_at').eq('request_id', id).order('created_at', { ascending: false });
  const items = (r.items ?? []) as Item[];
  const client = (Array.isArray(r.clients) ? r.clients[0] : r.clients) as { name: string } | null;
  const editable = canEdit(s.role);
  const blocked = r.kind === 'encarte' && !r.items_validated;

  return (
    <>
      <PageHeader
        eyebrow={<div className="flex gap-2"><Badge tone="accent">{labelOf(PRODUCTION_STATUS, r.status)}</Badge><Badge>{labelOf(PRODUCTION_KIND, r.kind)}</Badge>{r.priority !== 'normal' ? <Badge tone="warning">{labelOf(PRIORITY, r.priority)}</Badge> : null}</div>}
        title={r.title as string}
        description={`${client?.name ?? '—'} · recebida em ${fmtDateTime(r.created_at as string)} pelo ${r.channel === 'whatsapp' ? 'WhatsApp' : 'painel'}`}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-4">
          {blocked ? <Notice tone="warning" title="Lista de ofertas ainda não conferida">Confira produtos, preços e unidades com o cliente antes de iniciar a produção.</Notice> : null}
          <Card>
            <CardHeader title="Produtos e preços" description="Exatamente como enviados pelo cliente" action={r.items_validated ? <Badge tone="success"><CheckCircle2 className="size-3.5" />Conferida</Badge> : null} />
            {items.length === 0 ? <EmptyState title="Sem lista de produtos" /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border text-left text-xs text-fg-subtle"><th className="px-5 py-2 font-medium">Produto</th><th className="px-5 py-2 text-right font-medium">Preço</th><th className="px-5 py-2 text-right font-medium">Unid.</th></tr></thead>
                  <tbody>{items.map((i, n) => <tr key={n} className="border-b border-border last:border-0"><td className="px-5 py-2">{i.name}</td><td className="tabular px-5 py-2 text-right font-medium">{formatCents(i.price_cents)}</td><td className="px-5 py-2 text-right text-fg-subtle">{i.unit}</td></tr>)}</tbody>
                </table>
              </div>
            )}
            {editable && items.length && !r.items_validated ? (
              <form action={validateItemsAction} className="border-t border-border p-4"><input type="hidden" name="id" value={id} /><Button type="submit" variant="secondary">Marcar lista como conferida</Button></form>
            ) : null}
          </Card>
          <Card>
            <CardHeader title="Briefing" />
            <p className="whitespace-pre-wrap p-5 text-sm text-fg-muted">{(r.briefing as string) || 'Sem briefing.'}</p>
          </Card>
        </div>
        <div className="grid content-start gap-4">
          <Card>
            <CardHeader title="Prazo estimado" />
            <div className="p-5">
              <p className="font-display text-2xl font-bold">{r.due_estimate ? fmtDay(r.due_estimate as string) : 'Não estimado'}</p>
              <p className="mt-1 text-xs text-fg-subtle">{r.due_estimate_basis as string}</p>
            </div>
          </Card>
          {editable ? (
            <Card>
              <CardHeader title="Mover etapa" />
              <form action={changeStatusAction} className="grid gap-3 p-5">
                <input type="hidden" name="id" value={id} />
                <Field label="Nova etapa"><Select name="status" defaultValue={r.status as string}>{PRODUCTION_STATUS.map(([k, l]) => <option key={k} value={k} disabled={blocked && ['producao', 'revisao', 'aprovacao', 'entregue'].includes(k)}>{l}</option>)}</Select></Field>
                <Field label="Observação" hint="Pedido de revisão, aprovação do cliente etc."><Textarea name="note" className="min-h-20" /></Field>
                <Button type="submit">Atualizar</Button>
              </form>
            </Card>
          ) : null}
          <Card>
            <CardHeader title="Histórico" />
            <ol className="grid gap-3 p-5 text-sm">
              {(events ?? []).map((e) => (
                <li key={e.id as number} className="border-l-2 border-border pl-3">
                  <p className="font-medium">{e.event === 'criada' ? 'Demanda criada' : e.event === 'status' ? `${labelOf(PRODUCTION_STATUS, e.from_status as string)} → ${labelOf(PRODUCTION_STATUS, e.to_status as string)}` : e.event === 'lista_conferida' ? 'Lista conferida' : 'Observação'}</p>
                  {e.note ? <p className="text-fg-muted">{e.note as string}</p> : null}
                  <p className="text-xs text-fg-subtle">{fmtDateTime(e.created_at as string)}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
