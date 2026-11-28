import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui';
import { requireMember } from '@/lib/session';
import { getActiveClient, listAccessibleClients } from '@/lib/active-client';
import { RequestForm } from '@/features/production/request-form';

export const metadata: Metadata = { title: 'Nova demanda' };

export default async function NovaDemandaPage() {
  await requireMember();
  const [clients, active] = await Promise.all([listAccessibleClients(), getActiveClient()]);
  return (
    <>
      <PageHeader title="Nova demanda" description="Registre o pedido como chegou. O prazo é calculado pela capacidade de produção cadastrada; sem capacidade, nenhum prazo é prometido." />
      <RequestForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} defaultClientId={active?.id ?? null} />
    </>
  );
}
