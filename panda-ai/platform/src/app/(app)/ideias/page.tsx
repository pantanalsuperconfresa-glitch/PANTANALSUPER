import type { Metadata } from 'next';
import { Lightbulb } from 'lucide-react';
import { Badge, Button, Card, CardHeader, EmptyState, Notice, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { getActiveClient, listAccessibleClients } from '@/lib/active-client';
import { IdeaForm } from '@/features/ideas/idea-form';
import { setIdeaStatusAction } from '@/features/ideas/actions';
import { IDEA_STATUS, IDEA_TYPE, labelOf } from '@/lib/domain/labels';
import { fmtDate } from '@/components/format';

export const metadata: Metadata = { title: 'Inteligência criativa' };

export default async function IdeiasPage() {
  const s = await requireMember();
  const [active, clients] = await Promise.all([getActiveClient(), listAccessibleClients()]);
  const supabase = await createClient();
  const [{ data: ideas }, { data: ai }] = await Promise.all([
    supabase.from('content_ideas').select('id, idea_type, title, concept, caption_draft, status, origin, suggested_for, clients(name)').match(active ? { client_id: active.id } : {}).in('status', ['sugerida', 'aprovada', 'em_producao']).order('created_at', { ascending: false }).limit(100),
    supabase.from('integration_connections').select('status').eq('provider', 'ai_text').maybeSingle(),
  ]);
  const editable = canEdit(s.role);
  const agentReady = ai?.status === 'conectado';
  return (
    <>
      <PageHeader title="Inteligência criativa" description="Ideias, conceitos, legendas e roteiros para aprovação antes de qualquer produção que consuma créditos." />
      <div className="mb-4">
        <Notice tone={agentReady ? 'accent' : 'warning'} title={agentReady ? 'Agente criativo disponível' : 'Agente criativo diário ainda não ativado'}>
          {agentReady ? 'As sugestões do agente aparecem com a origem "agente".' : 'Requer provedor de IA conectado, limite mensal de custo definido (Configurações) e leitura autorizada das redes (integração Meta). Até lá, as ideias são registradas pela equipe.'}
        </Notice>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader title="Ideias em andamento" description={active ? active.name : 'Todos os clientes'} />
          {(ideas ?? []).length === 0 ? <EmptyState icon={<Lightbulb className="size-5" />} title="Nenhuma ideia registrada" description="Registre conceitos comerciais, institucionais, educativos, interativos e promocionais." /> : (
            <ul className="divide-y divide-border">
              {(ideas ?? []).map((i) => {
                const c = (Array.isArray(i.clients) ? i.clients[0] : i.clients) as { name: string } | null;
                return (
                  <li key={i.id as string} className="flex flex-col gap-3 px-5 py-4 sm:flex-row">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><Badge tone="accent">{labelOf(IDEA_TYPE, i.idea_type as string)}</Badge><Badge>{labelOf(IDEA_STATUS, i.status as string)}</Badge>{i.origin === 'agente' ? <Badge>Agente</Badge> : null}</div>
                      <p className="mt-2 font-medium">{i.title as string}</p>
                      <p className="text-xs text-fg-subtle">{c?.name}{i.suggested_for ? ` · para ${fmtDate(i.suggested_for as string)}` : ''}</p>
                      {i.concept ? <p className="mt-2 line-clamp-3 text-sm text-fg-muted">{i.concept as string}</p> : null}
                    </div>
                    {editable && i.status === 'sugerida' ? (
                      <div className="flex gap-2 sm:flex-col">
                        <form action={setIdeaStatusAction}><input type="hidden" name="id" value={i.id as string} /><input type="hidden" name="status" value="aprovada" /><Button type="submit" className="w-full">Aprovar</Button></form>
                        <form action={setIdeaStatusAction}><input type="hidden" name="id" value={i.id as string} /><input type="hidden" name="status" value="rejeitada" /><Button variant="ghost" type="submit" className="w-full">Rejeitar</Button></form>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        {editable ? <Card><CardHeader title="Nova ideia" /><IdeaForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} defaultClientId={active?.id ?? null} /></Card> : null}
      </div>
    </>
  );
}
