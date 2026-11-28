'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { IDEA_STATUS, IDEA_TYPE } from '@/lib/domain/labels';
import { zodFieldErrors, type FormState } from '@/lib/form-state';

const keys = <T extends readonly (readonly [string, string])[]>(l: T) => l.map(([k]) => k) as [T[number][0], ...T[number][0][]];
const schema = z.object({
  client_id: z.uuid('Selecione o cliente'),
  idea_type: z.enum(keys(IDEA_TYPE)),
  title: z.string().trim().min(3).max(160),
  concept: z.string().trim().max(4000).optional(),
  caption_draft: z.string().trim().max(2200).optional(),
  video_script: z.string().trim().max(6000).optional(),
  suggested_for: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal('')),
});

export async function createIdeaAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const parsed = schema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revise os campos.', fieldErrors: zodFieldErrors(parsed.error.issues) };
  const v = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from('content_ideas').insert({ ...v, suggested_for: v.suggested_for || null, origin: 'manual' });
  if (error) return { ok: false, message: error.message };
  revalidatePath('/ideias');
  return { ok: true, message: 'Ideia registrada para avaliação.' };
}

export async function setIdeaStatusAction(fd: FormData) {
  const s = await requireMember();
  if (!canEdit(s.role)) return;
  const p = z.object({ id: z.uuid(), status: z.enum(keys(IDEA_STATUS)) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const supabase = await createClient();
  await supabase.from('content_ideas').update({ status: p.data.status }).eq('id', p.data.id);
  revalidatePath('/ideias');
}
