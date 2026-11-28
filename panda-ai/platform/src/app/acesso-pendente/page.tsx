import type { Metadata } from 'next';
import { AuthFrame } from '@/components/auth-frame';
import { Button } from '@/components/ui';

export const metadata: Metadata = { title: 'Acesso pendente' };

export default function Page() {
  return (
    <AuthFrame>
      <h1 className="font-display text-[26px] font-bold tracking-tight">Acesso aguardando liberação</h1>
      <p className="mt-2 text-sm text-fg-muted">Sua conta existe, mas ainda não recebeu um papel na agência. Peça a um administrador para liberar seu acesso.</p>
      <form action="/auth/sair" method="post" className="mt-6"><Button variant="secondary" type="submit">Sair</Button></form>
    </AuthFrame>
  );
}
