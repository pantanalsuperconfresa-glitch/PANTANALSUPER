import type { Metadata } from 'next';
import { AuthFrame } from '@/components/auth-frame';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Entrar' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthFrame>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">PANDA AI</p>
      <h1 className="mt-2 font-display text-[28px] font-bold tracking-tight">Acesse a plataforma</h1>
      <p className="mb-8 mt-1 text-sm text-fg-muted">Uso exclusivo da equipe Panda Social. Contas são criadas pelo administrador.</p>
      <LoginForm next={next} />
    </AuthFrame>
  );
}
