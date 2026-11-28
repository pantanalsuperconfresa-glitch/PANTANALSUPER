import type { Metadata } from 'next';
import { AuthFrame } from '@/components/auth-frame';

export const metadata: Metadata = { title: 'Configuração pendente' };

export default function Page() {
  return (
    <AuthFrame>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-warning">Configuração pendente</p>
      <h1 className="mt-2 font-display text-[26px] font-bold tracking-tight">Banco de dados não conectado</h1>
      <p className="mt-2 text-sm text-fg-muted">
        O PANDA AI ainda não está ligado a um projeto Supabase. Nenhum dado é exibido ou simulado até a conexão.
      </p>
      <ol className="mt-6 grid gap-3 text-sm text-fg-muted">
        <li><b className="text-fg">1.</b> Criar ou escolher o projeto Supabase do PANDA AI.</li>
        <li><b className="text-fg">2.</b> Aplicar as migrations de <code className="rounded bg-surface-2 px-1">supabase/migrations</code> e o <code className="rounded bg-surface-2 px-1">seed.sql</code>.</li>
        <li><b className="text-fg">3.</b> Definir <code className="rounded bg-surface-2 px-1">NEXT_PUBLIC_SUPABASE_URL</code> e <code className="rounded bg-surface-2 px-1">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.</li>
        <li><b className="text-fg">4.</b> Criar o primeiro usuário e promovê-lo a proprietário (ver README).</li>
      </ol>
    </AuthFrame>
  );
}
