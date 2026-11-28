'use client';
import { useActionState } from 'react';
import { signInAction } from '@/features/auth/actions';
import { Button, Field, FormMessage, Input } from '@/components/ui';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signInAction, null);
  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label="E-mail">
        <Input name="email" type="email" autoComplete="email" required placeholder="voce@pandasocial.com.br" />
      </Field>
      <Field label="Senha">
        <Input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending} className="mt-1 w-full">{pending ? 'Entrando…' : 'Entrar'}</Button>
    </form>
  );
}
