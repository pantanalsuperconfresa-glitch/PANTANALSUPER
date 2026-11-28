export const PRODUCTION_STATUS = [
  ['recebida', 'Recebida'], ['validacao', 'Validação'], ['fila', 'Na fila'], ['producao', 'Em produção'],
  ['revisao', 'Revisão'], ['aprovacao', 'Aprovação'], ['entregue', 'Entregue'], ['cancelada', 'Cancelada'],
] as const;
export const PRODUCTION_KIND = [
  ['encarte', 'Encarte'], ['feed', 'Feed'], ['story', 'Story'], ['carrossel', 'Carrossel'], ['reels', 'Reels'], ['motion', 'Motion'], ['selo', 'Selo'], ['outro', 'Outro'],
] as const;
export const PRIORITY = [['baixa', 'Baixa'], ['normal', 'Normal'], ['alta', 'Alta'], ['urgente', 'Urgente']] as const;
export const POST_STATUS = [
  ['rascunho', 'Rascunho'], ['aguardando_aprovacao', 'Aguardando aprovação'], ['aprovado', 'Aprovado'], ['agendado', 'Agendado'],
  ['publicado', 'Publicado'], ['falhou', 'Falhou'], ['cancelado', 'Cancelado'],
] as const;
export const PLACEMENT = [['feed', 'Feed'], ['story', 'Story'], ['reels', 'Reels'], ['carrossel', 'Carrossel']] as const;
export const NETWORK = [['instagram', 'Instagram'], ['facebook', 'Facebook']] as const;
export const IDEA_TYPE = [['comercial', 'Comercial'], ['institucional', 'Institucional'], ['educativo', 'Educativo'], ['interativo', 'Interativo'], ['promocional', 'Promocional']] as const;
export const IDEA_STATUS = [['sugerida', 'Sugerida'], ['aprovada', 'Aprovada'], ['rejeitada', 'Rejeitada'], ['em_producao', 'Em produção'], ['utilizada', 'Utilizada']] as const;
export const TEMPLATE_KIND = [
  ['feed', 'Feed'], ['story', 'Story'], ['carrossel', 'Carrossel'], ['encarte', 'Encarte'], ['selo_3d', 'Selo 3D'], ['lettering', 'Lettering'],
  ['etiqueta_preco', 'Etiqueta de preço'], ['fundo_textura', 'Fundo e textura'], ['elemento', 'Elemento gráfico'], ['motion', 'Motion'], ['sazonal', 'Sazonal'],
] as const;
export const INTEGRATION_STATUS = [
  ['nao_configurado', 'Não configurado'], ['aguardando_credenciais', 'Aguardando credenciais'], ['aguardando_aprovacao', 'Aguardando aprovação da plataforma'],
  ['conectado', 'Conectado'], ['erro', 'Erro'], ['desativado', 'Desativado'],
] as const;
export const SEGMENTS = [
  'supermercado', 'hamburgueria', 'churrascaria', 'doceria', 'sorveteria', 'hospital_veterinario', 'farmacia', 'loja_de_festas', 'loja_de_celulares', 'empresa_de_eventos', 'varejo', 'outro',
] as const;

export const labelOf = <T extends readonly (readonly [string, string])[]>(list: T, key: string | null | undefined) =>
  list.find(([k]) => k === key)?.[1] ?? key ?? '—';
const SEGMENT_LABEL: Record<string, string> = {
  supermercado: 'Supermercado', hamburgueria: 'Hamburgueria', churrascaria: 'Churrascaria', doceria: 'Doceria', sorveteria: 'Sorveteria',
  hospital_veterinario: 'Hospital veterinário', farmacia: 'Farmácia', loja_de_festas: 'Loja de festas', loja_de_celulares: 'Loja de celulares',
  empresa_de_eventos: 'Empresa de eventos', varejo: 'Varejo', outro: 'Outro',
};
export const segmentLabel = (s: string) => SEGMENT_LABEL[s] ?? s.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
