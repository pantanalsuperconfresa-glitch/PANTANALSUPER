import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutTemplate } from 'lucide-react';
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader, cn } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { getActiveClient, listAccessibleClients } from '@/lib/active-client';
import { TemplateForm } from '@/features/library/template-form';
import { TEMPLATE_KIND, labelOf, segmentLabel } from '@/lib/domain/labels';

export const metadata: Metadata = { title: 'Templates' };

const SOURCE: Record<string, string> = { proprio: 'Próprio', especificacao_gerada: 'Especificação (rascunho)', importado: 'Importado' };

export default async function TemplatesPage({ searchParams }: { searchParams: Promise<{ tipo?: string; origem?: string }> }) {
  const sp = await searchParams;
  const s = await requireMember();
  const [active, clients] = await Promise.all([getActiveClient(), listAccessibleClients()]);
  const supabase = await createClient();
  let q = supabase.from('templates').select('id, code, name, kind, segment, format, status, source, file_path, usage_count, client_id, clients(name)').order('source').order('code').limit(300);
  if (active) q = q.or(`client_id.is.null,client_id.eq.${active.id}`);
  if (sp.tipo) q = q.eq('kind', sp.tipo);
  if (sp.origem) q = q.eq('source', sp.origem);
  const { data } = await q;
  const rows = data ?? [];
  const link = (k: string, v?: string) => { const n = new URLSearchParams(Object.entries({ ...sp, [k]: v }).filter(([, x]) => x) as [string, string][]).toString(); return `/templates${n ? `?${n}` : ''}`; };
  return (
    <>
      <PageHeader title="Templates próprios" description="Feed, stories, carrosséis, encartes, selos, letterings, etiquetas, fundos, elementos e motion — reutilizáveis e ajustados à identidade de cada cliente." />
      <div className="mb-4"><Notice tone="warning" title="As 33 especificações importadas ainda são rascunhos">Vieram da etapa 01 (geradas por programação). Não são arquivos PSD e só viram templates oficiais após validação com as referências aprovadas.</Notice></div>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={link('tipo')} className={cn('rounded-full border px-3 py-1 text-xs font-medium', !sp.tipo ? 'border-accent bg-accent-soft text-accent' : 'border-border text-fg-muted')}>Todos</Link>
        {TEMPLATE_KIND.map(([k, l]) => <Link key={k} href={link('tipo', k)} className={cn('rounded-full border px-3 py-1 text-xs font-medium', sp.tipo === k ? 'border-accent bg-accent-soft text-accent' : 'border-border text-fg-muted')}>{l}</Link>)}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader title={`${rows.length} templates`} description={active ? `Globais + exclusivos de ${active.name}` : 'Globais e de todos os clientes'} />
          {rows.length === 0 ? <EmptyState icon={<LayoutTemplate className="size-5" />} title="Nenhum template" /> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-xs text-fg-subtle"><th className="px-5 py-2 font-medium">Template</th><th className="px-3 py-2 font-medium">Tipo</th><th className="hidden px-3 py-2 font-medium md:table-cell">Segmento</th><th className="px-3 py-2 font-medium">Origem</th><th className="hidden px-3 py-2 font-medium sm:table-cell">Arquivo</th></tr></thead>
                <tbody>
                  {rows.map((t) => {
                    const c = (Array.isArray(t.clients) ? t.clients[0] : t.clients) as { name: string } | null;
                    return (
                      <tr key={t.id as string} className="border-b border-border last:border-0">
                        <td className="px-5 py-2.5"><p className="font-medium">{t.name as string}</p><p className="text-xs text-fg-subtle">{t.code ? `${t.code as string} · ` : ''}{c?.name ?? 'Global'}{t.format ? ` · ${t.format as string}` : ''}</p></td>
                        <td className="px-3 py-2.5">{labelOf(TEMPLATE_KIND, t.kind as string)}</td>
                        <td className="hidden px-3 py-2.5 md:table-cell">{t.segment ? segmentLabel(t.segment as string) : '—'}</td>
                        <td className="px-3 py-2.5"><Badge tone={t.source === 'proprio' ? 'success' : 'warning'}>{SOURCE[t.source as string]}</Badge></td>
                        <td className="hidden px-3 py-2.5 text-xs text-fg-subtle sm:table-cell">{t.file_path ? 'Enviado' : 'Sem arquivo'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        {canEdit(s.role) ? <Card><CardHeader title="Novo template" /><TemplateForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} /></Card> : null}
      </div>
    </>
  );
}
