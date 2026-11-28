// Dados FICTÍCIOS apenas para pré-visualização de layout em desenvolvimento (PANDA_UI_PREVIEW=1).
// Nunca usados em produção. Nomes de clientes são genéricos de propósito.
import refsCatalog from './references.generated.json';
import type { DashboardData } from '@/features/dashboard/view';
import type { ClientRow } from '@/features/clients/list-view';
import type { BoardItem } from '@/features/production/board-view';
import type { CalPost } from '@/features/calendar/view';
import type { RefCard } from '@/features/library/references-view';

export const previewClients = [
  { id: 'a', name: 'Mercado Exemplo', segment: 'supermercado', palette: [{ hex: '#0F7A3D' }, { hex: '#F2B705' }] },
  { id: 'b', name: 'Burger Exemplo', segment: 'hamburgueria', palette: [{ hex: '#C2410C' }] },
  { id: 'c', name: 'Farmácia Exemplo', segment: 'farmacia', palette: [{ hex: '#1D4ED8' }] },
];

export const dashboard: DashboardData = {
  clientName: null,
  kpis: { open: 7, awaitingApproval: 3, postsNext7: 5, ideasPending: 4, deliveredMonth: 12, referencesPending: 15 },
  statusCounts: { recebida: 2, validacao: 1, fila: 2, producao: 1, revisao: 0, aprovacao: 1, entregue: 12 },
  upcoming: [
    { id: '1', title: 'Ofertas de fim de semana', client: 'Mercado Exemplo', network: 'instagram', placement: 'feed', scheduled_at: '2026-11-29T13:00:00Z', status: 'aprovado' },
    { id: '2', title: 'Combo da semana', client: 'Burger Exemplo', network: 'instagram', placement: 'reels', scheduled_at: '2026-11-30T22:00:00Z', status: 'aguardando_aprovacao' },
    { id: '3', title: 'Vacinação de dezembro', client: 'Farmácia Exemplo', network: 'facebook', placement: 'feed', scheduled_at: '2026-12-01T14:00:00Z', status: 'rascunho' },
  ],
  activity: [
    { id: 1, title: 'Encarte de fim de semana', client: 'Mercado Exemplo', to_status: 'aprovacao', event: 'status', created_at: '2026-11-28T18:40:00Z' },
    { id: 2, title: 'Story relâmpago', client: 'Mercado Exemplo', to_status: 'recebida', event: 'criada', created_at: '2026-11-28T16:12:00Z' },
  ],
  integrations: [
    { provider: 'meta', status: 'nao_configurado' }, { provider: 'whatsapp', status: 'nao_configurado' }, { provider: 'render_engine', status: 'nao_configurado' }, { provider: 'ai_text', status: 'nao_configurado' },
  ],
};

export const clientRows: ClientRow[] = previewClients.map((c, i) => ({ ...c, status: 'ativo', managed_by_panda: i === 0, social_links: { instagram: `@exemplo${i + 1}` }, open_requests: [4, 2, 1][i]! }));

export const board: BoardItem[] = [
  { id: '1', title: 'Encarte de fim de semana', client: 'Mercado Exemplo', kind: 'encarte', priority: 'alta', status: 'aprovacao', channel: 'whatsapp', due_estimate: '2026-11-29', items_count: 18, revision_count: 1 },
  { id: '2', title: 'Story relâmpago — açougue', client: 'Mercado Exemplo', kind: 'story', priority: 'urgente', status: 'recebida', channel: 'painel', due_estimate: null, items_count: 1, revision_count: 0 },
  { id: '3', title: 'Combo da semana', client: 'Burger Exemplo', kind: 'feed', priority: 'normal', status: 'producao', channel: 'painel', due_estimate: '2026-12-01', items_count: 0, revision_count: 0 },
  { id: '4', title: 'Carrossel institucional', client: 'Farmácia Exemplo', kind: 'carrossel', priority: 'normal', status: 'fila', channel: 'painel', due_estimate: '2026-12-02', items_count: 0, revision_count: 0 },
];

export const calPosts: CalPost[] = [
  { id: '1', title: 'Ofertas de fim de semana', client: 'Mercado Exemplo', color: '#0F7A3D', network: 'instagram', placement: 'feed', status: 'aprovado', scheduled_at: '2026-11-29T13:00:00Z', caption: null },
  { id: '2', title: 'Combo da semana', client: 'Burger Exemplo', color: '#C2410C', network: 'instagram', placement: 'reels', status: 'aguardando_aprovacao', scheduled_at: '2026-11-27T22:00:00Z', caption: null },
  { id: '3', title: 'Dica de saúde', client: 'Farmácia Exemplo', color: '#1D4ED8', network: 'facebook', placement: 'feed', status: 'rascunho', scheduled_at: '2026-11-18T14:00:00Z', caption: null },
];

// Referências: estas são REAIS (catálogo da etapa 02), não fictícias.
type CatalogRef = { code: string; name: string; platform: string; original_link: string; thumbnail: { url: string }; categories: string[]; classification: string; technical_evaluation: { average_applicable: number }; license: { designi_label: string }; format: { aspect: string } };
export const refs: RefCard[] = (refsCatalog.references as unknown as CatalogRef[]).map((r) => ({
  id: r.code, code: r.code, name: r.name, platform: r.platform, original_url: r.original_link, preview_url: r.thumbnail.url, segment: 'supermercado',
  categories: r.categories, classification: r.classification === 'Premium' ? 'premium' : 'profissional', score: r.technical_evaluation.average_applicable,
  approval_status: 'pendente', license_label: r.license.designi_label, aspect: r.format.aspect,
}));
