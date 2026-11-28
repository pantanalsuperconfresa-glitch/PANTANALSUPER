'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { TEMPLATE_KIND } from '@/lib/domain/labels';
import { zodFieldErrors, type FormState } from '@/lib/form-state';

export async function reviewReferenceAction(fd: FormData) {
  const s = await requireMember();
  if (!canEdit(s.role)) return;
  const p = z.object({ id: z.uuid(), decision: z.enum(['aprovada', 'rejeitada', 'pendente']) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const supabase = await createClient();
  await supabase.from('creative_references').update({
    approval_status: p.data.decision,
    approved_by: p.data.decision === 'aprovada' ? s.userId : null,
    approved_at: p.data.decision === 'aprovada' ? new Date().toISOString() : null,
  }).eq('id', p.data.id);
  revalidatePath('/referencias');
}

const keys = <T extends readonly (readonly [string, string])[]>(l: T) => l.map(([k]) => k) as [T[number][0], ...T[number][0][]];
const tplSchema = z.object({
  name: z.string().trim().min(3).max(120),
  kind: z.enum(keys(TEMPLATE_KIND)),
  client_id: z.uuid().optional().or(z.literal('')),
  segment: z.string().trim().max(60).optional(),
  format: z.string().trim().max(40).optional(),
});

/** Cadastra template próprio. Arquivo (PSD, SVG, PNG, JSON de motion) vai para o Storage privado. */
export async function createTemplateAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const p = tplSchema.safeParse(Object.fromEntries([...fd].filter(([, v]) => typeof v === 'string')));
  if (!p.success) return { ok: false, message: 'Revise os campos.', fieldErrors: zodFieldErrors(p.error.issues) };
  const supabase = await createClient();
  const clientId = p.data.client_id || null;
  let file_path: string | null = null;
  const file = fd.get('file');
  if (file instanceof File && file.size > 0) {
    if (file.size > 100 * 1024 * 1024) return { ok: false, message: 'Arquivo acima de 100 MB.' };
    const ext = (file.name.split('.').pop() ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
    const name = `${crypto.randomUUID()}.${ext}`;
    const bucket = clientId ? 'client-files' : 'agency-files';
    file_path = clientId ? `${clientId}/templates/${name}` : `templates/${name}`;
    const up = await supabase.storage.from(bucket).upload(file_path, await file.arrayBuffer(), { contentType: file.type || 'application/octet-stream' });
    if (up.error) return { ok: false, message: `Falha no envio: ${up.error.message}` };
  }
  const { error } = await supabase.from('templates').insert({ name: p.data.name, kind: p.data.kind, client_id: clientId, segment: p.data.segment || null, format: p.data.format || null, file_path, source: 'proprio' });
  if (error) return { ok: false, message: error.message };
  revalidatePath('/templates');
  return { ok: true, message: 'Template cadastrado como rascunho.' };
}
