import type { Metadata } from 'next';
import { Clapperboard, MessageCircle, Sparkles } from 'lucide-react';
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember } from '@/lib/session';
import { INTEGRATION_STATUS, labelOf } from '@/lib/domain/labels';

export const metadata: Metadata = { title: 'Integrações' };

type Conn = { provider: string; status: string; required_scopes: string[]; granted_scopes: string[]; pending_requirements: string[]; last_error: string | null };
const META = {
  meta: { title: 'Meta Business · Facebook · Instagram', desc: 'Portfólios, páginas, contas profissionais do Instagram e contas de anúncios — via Graph API e Marketing API oficiais.' },
  whatsapp: { title: 'WhatsApp Business Platform', desc: 'Receber pedidos e listas de ofertas, informar prazos, pedir aprovação e entregar artes — via Cloud API oficial.' },
  render_engine: { title: 'Motor de renderização', desc: 'Geração de PNG/JPG/MP4 a partir de templates (Remotion em worker na nuvem).' },
  ai_text: { title: 'IA de texto', desc: 'Agente criativo diário: ideias, legendas, roteiros.' },
  ai_image: { title: 'IA de imagem', desc: 'Apoio a composição — nunca para criar produtos, preços ou embalagens.' },
} as Record<string, { title: string; desc: string }>;

const CAPABILITIES = [
  ['Conectar portfólios empresariais', 'business_management'],
  ['Listar páginas autorizadas do Facebook', 'pages_show_list'],
  ['Identificar contas profissionais do Instagram', 'instagram_basic'],
  ['Importar publicações e métricas', 'pages_read_engagement · instagram_manage_insights'],
  ['Publicar conteúdo aprovado (Feed, Reels, Stories*)', 'pages_manage_posts · instagram_content_publish'],
  ['Acompanhar campanhas de tráfego pago', 'ads_read'],
];

export default async function IntegracoesPage() {
  await requireMember();
  const supabase = await createClient();
  const [{ data: conns }, { data: assets }] = await Promise.all([
    supabase.from('integration_connections').select('provider, status, required_scopes, granted_scopes, pending_requirements, last_error'),
    supabase.from('meta_assets').select('id, asset_type, name, external_id, managed, clients(name)').order('asset_type'),
  ]);
  const list = (conns ?? []) as Conn[];
  const meta = list.find((c) => c.provider === 'meta');
  const anyConnected = list.some((c) => c.status === 'conectado');
  return (
    <>
      <PageHeader title="Central de integrações" description="Somente APIs oficiais e permissões autorizadas. O estado abaixo é lido do banco — nada é simulado." />
      {!anyConnected ? <div className="mb-4"><Notice tone="warning" title="Nenhuma integração real está conectada">A estrutura está pronta; cada conexão depende das credenciais e aprovações listadas.</Notice></div> : null}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader title={META.meta!.title} description={META.meta!.desc} action={<Badge tone={meta?.status === 'conectado' ? 'success' : 'neutral'}>{labelOf(INTEGRATION_STATUS, meta?.status)}</Badge>} />
          <div className="grid gap-5 p-5 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-[13px] font-semibold">O que será possível</h3>
              <ul className="grid gap-2 text-sm">
                {CAPABILITIES.map(([label, scope]) => <li key={label}><p>{label}</p><p className="font-mono text-[11px] text-fg-subtle">{scope}</p></li>)}
              </ul>
              <p className="mt-3 text-xs text-fg-subtle">* Suporte a Stories e Reels depende do tipo de conta e da versão da API no momento da integração.</p>
            </div>
            <div>
              <h3 className="mb-2 text-[13px] font-semibold">Pendências para conectar</h3>
              <ol className="grid gap-2 text-sm">{(meta?.pending_requirements ?? []).map((p, i) => <li key={p} className="flex gap-2"><span className="tabular text-fg-subtle">{i + 1}.</span>{p}</li>)}</ol>
            </div>
          </div>
          <div className="border-t border-border">
            <CardHeader title="Ativos Meta vinculados" description="Página, Instagram e conta de anúncios de cada cliente" />
            {(assets ?? []).length === 0 ? <EmptyState title="Nenhum ativo descoberto" description="Após conectar o portfólio, os ativos autorizados aparecem aqui para vincular a cada cliente." /> : (
              <ul className="divide-y divide-border">{(assets ?? []).map((a) => <li key={a.id as string} className="flex justify-between px-5 py-2.5 text-sm"><span>{a.name as string}</span><span className="text-fg-subtle">{a.asset_type as string}</span></li>)}</ul>
            )}
          </div>
        </Card>
        <div className="grid content-start gap-4">
          {list.filter((c) => c.provider !== 'meta').map((c) => {
            const Icon = c.provider === 'whatsapp' ? MessageCircle : c.provider === 'render_engine' ? Clapperboard : Sparkles;
            return (
              <Card key={c.provider}>
                <CardHeader title={<span className="inline-flex items-center gap-2"><Icon className="size-4 text-fg-subtle" />{META[c.provider]?.title}</span>} description={META[c.provider]?.desc} action={<Badge tone={c.status === 'conectado' ? 'success' : 'neutral'}>{labelOf(INTEGRATION_STATUS, c.status)}</Badge>} />
                <ul className="grid gap-1.5 p-5 text-sm text-fg-muted">{c.pending_requirements.map((p) => <li key={p}>· {p}</li>)}</ul>
              </Card>
            );
          })}
          <Card>
            <CardHeader title="Fluxo planejado: encarte via WhatsApp" />
            <ol className="grid gap-2 p-5 text-sm text-fg-muted">
              <li>1. Mensagem chega no webhook (assinatura verificada, idempotente).</li>
              <li>2. Número identificado → cliente cadastrado.</li>
              <li>3. Lista lida pelo mesmo validador do painel; linhas ilegíveis voltam ao cliente.</li>
              <li>4. Prazo calculado pela capacidade real; sem capacidade, não promete prazo.</li>
              <li>5. Demanda entra na fila; equipe confere a lista antes de produzir.</li>
              <li>6. Arte aprovada é entregue pelo próprio WhatsApp.</li>
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
