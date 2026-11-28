import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { PageHeader } from '@/components/ui';
import { requireMember, isAdmin } from '@/lib/session';
import { ClientForm } from '@/features/clients/client-form';
import { createClientAction } from '@/features/clients/actions';

export const metadata: Metadata = { title: 'Novo cliente' };

export default async function NovoClientePage() {
  const s = await requireMember();
  if (!isAdmin(s.role)) redirect('/clientes');
  return (
    <>
      <PageHeader title="Novo cliente" description="Logotipo, manual e biblioteca de imagens são enviados após salvar o cadastro." />
      <ClientForm action={createClientAction} submitLabel="Cadastrar cliente" />
    </>
  );
}
