'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { localInputToISO } from '@/lib/domain/timezone';
import { zodFieldErrors, type FormState } from '@/lib/form-state';

const schema = z.object({
  client_id: z.uuid('Selecione o cliente'),
  title: z.string().trim().min(3, 'Título muito curto').max(140),
  network: z.enum(['instagram', 'facebook']),
  placement: z.enum(['feed', 'story', 'reels', 'carrossel']),
  scheduled_local: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Data e hora inválidas'),
  caption: z.string().trim().max(2200, 'Legenda acima de 2.200 caracteres (limite do Instagram)').optional(),
  submit_for_approval: z.string().optional(),
});

export async function createPostAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revise os campos.', fieldErrors: zodFieldErrors(parsed.error.issues) };
  const v = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('scheduled_posts').insert({
    client_id: v.client_id, title: v.title, network: v.network, placement: v.placement, caption: v.caption || null,
    scheduled_at: localInputToISO(v.scheduled_local), status: v.submit_for_approval ? 'aguardando_aprovacao' : 'rascunho',
  });
  if (error) return { ok: false, message: `Não foi possível salvar: ${error.message}` };
  revalidatePath('/calendario');
  redirect(`/calendario?view=semana&data=${v.scheduled_local.slice(0, 10)}`);
}

const transition = z.object({ id: z.uuid(), to: z.enum(['aguardando_aprovacao', 'aprovado', 'rascunho', 'cancelado']) });

/** Aprovação registra quem aprovou. "Agendado"/"Publicado" só existirão com a integração Meta conectada. */
export async function transitionPostAction(fd: FormData) {
  const s = await requireMember();
  if (!canEdit(s.role)) return;
  const parsed = transition.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return;
  const supabase = await createClient();
  const patch = parsed.data.to === 'aprovado'
    ? { status: 'aprovado', approved_by: s.userId, approved_at: new Date().toISOString() }
    : { status: parsed.data.to, approved_by: null, approved_at: null };
  await supabase.from('scheduled_posts').update(patch).eq('id', parsed.data.id);
  revalidatePath('/calendario');
}
