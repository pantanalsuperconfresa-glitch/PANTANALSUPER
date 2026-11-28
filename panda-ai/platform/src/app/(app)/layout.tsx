import type { ReactNode } from 'react';
import { AppShell } from '@/components/shell/app-shell';
import { requireMember } from '@/lib/session';
import { getActiveClient, listAccessibleClients } from '@/lib/active-client';
import { setActiveClient } from '@/features/clients/actions';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireMember();
  const [clients, active] = await Promise.all([listAccessibleClients(), getActiveClient()]);
  return (
    <AppShell
      user={{ name: session.fullName ?? session.email ?? 'Usuário', email: session.email, role: session.role }}
      clients={clients}
      activeClientId={active?.id ?? null}
      onSelectClient={setActiveClient}
    >
      {children}
    </AppShell>
  );
}
