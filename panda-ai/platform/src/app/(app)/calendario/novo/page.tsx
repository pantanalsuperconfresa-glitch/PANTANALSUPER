import type { Metadata } from 'next';
import { PageHeader } from '@/components/ui';
import { requireMember } from '@/lib/session';
import { getActiveClient, listAccessibleClients } from '@/lib/active-client';
import { PostForm } from '@/features/calendar/post-form';

export const metadata: Metadata = { title: 'Planejar publicação' };

export default async function NovoPostPage() {
  await requireMember();
  const [clients, active] = await Promise.all([listAccessibleClients(), getActiveClient()]);
  return (
    <>
      <PageHeader title="Planejar publicação" description="Fica como rascunho ou aguardando aprovação. A publicação real depende da integração Meta." />
      <PostForm clients={clients.map((c) => ({ id: c.id, name: c.name }))} defaultClientId={active?.id ?? null} />
    </>
  );
}
