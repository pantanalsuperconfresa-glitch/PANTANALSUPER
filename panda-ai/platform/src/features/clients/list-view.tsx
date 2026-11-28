import Link from 'next/link';
import { Building2, Plus } from 'lucide-react';
import { Badge, ButtonLink, Card, EmptyState, PageHeader } from '@/components/ui';
import { ClientMark } from '@/components/shell/client-switcher';
import { segmentLabel } from '@/lib/domain/labels';

export type ClientRow = { id: string; name: string; segment: string; status: string; managed_by_panda: boolean; palette: { hex: string }[]; social_links: Record<string, string | null>; open_requests: number };

export function ClientsListView({ clients, canCreate, basePath = '' }: { clients: ClientRow[]; canCreate: boolean; basePath?: string }) {
  return (
    <>
      <PageHeader title="Clientes" description="Cada empresa com identidade, público, restrições e biblioteca próprios. Ao selecionar um cliente, todo o ambiente passa a mostrar só os dados dele." actions={canCreate ? <ButtonLink href={`${basePath}/clientes/novo`}><Plus className="size-4" /> Novo cliente</ButtonLink> : null} />
      {clients.length === 0 ? (
        <Card><EmptyState icon={<Building2 className="size-5" />} title="Nenhum cliente cadastrado" description="Cadastre a primeira empresa para começar a organizar produção e calendário." action={canCreate ? <ButtonLink href={`${basePath}/clientes/novo`}>Cadastrar cliente</ButtonLink> : null} /></Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clients.map((c) => (
            <Link key={c.id} href={`${basePath}/clientes/${c.id}`} className="group rounded-xl border border-border bg-surface p-4 shadow-card transition-colors hover:border-border-strong">
              <div className="flex items-center gap-3">
                <ClientMark client={c} size={40} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{c.name}</p>
                  <p className="truncate text-xs text-fg-subtle">{segmentLabel(c.segment)}{c.social_links?.instagram ? ` · ${c.social_links.instagram}` : ''}</p>
                </div>
                {c.status !== 'ativo' ? <Badge>{c.status === 'pausado' ? 'Pausado' : 'Arquivado'}</Badge> : null}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex -space-x-1">{c.palette.slice(0, 5).map((p, i) => <span key={i} className="size-5 rounded-full ring-2 ring-surface" style={{ background: p.hex }} />)}</div>
                <div className="flex items-center gap-2 text-xs text-fg-subtle">
                  {c.managed_by_panda ? <Badge tone="accent">PANDA ativo</Badge> : null}
                  <span className="tabular">{c.open_requests} em produção</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
