'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import type { FormState } from '@/lib/form-state';

const schema = z.object({ email: z.email('E-mail inválido'), password: z.string().min(8, 'Senha com no mínimo 8 caracteres') });

export async function signInAction(_: FormState, fd: FormData): Promise<FormState> {
  const parsed = schema.safeParse({ email: fd.get('email'), password: fd.get('password') });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Dados inválidos' };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { ok: false, message: 'E-mail ou senha incorretos.' };
  const next = String(fd.get('next') ?? '');
  redirect(next.startsWith('/') && !next.startsWith('//') ? next : '/painel');
}
