'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { parseOfferList } from '@/lib/domain/offer-list';
import { PRIORITY, PRODUCTION_KIND, PRODUCTION_STATUS } from '@/lib/domain/labels';
import { zodFieldErrors, type FormState } from '@/lib/form-state';

const keys = <T extends readonly (readonly [string, string])[]>(l: T) => l.map(([k]) => k) as [T[number][0], ...T[number][0][]];

const createSchema = z.object({
  client_id: z.uuid('Selecione o cliente'),
  title: z.string().trim().min(3, 'Título muito curto').max(160),
  kind: z.enum(keys(PRODUCTION_KIND)),
  priority: z.enum(keys(PRIORITY)),
  briefing: z.string().trim().max(5000).optional(),
  items_text: z.string().max(20000).optional(),
  requested_by_contact: z.string().trim().max(120).optional(),
});

export async function createRequestAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const parsed = createSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, message: 'Revise os campos.', fieldErrors: zodFieldErrors(parsed.error.issues) };
  const v = parsed.data;
  const { items, errors } = parseOfferList(v.items_text ?? '');
  if (errors.length) {
    return { ok: false, message: `Lista de ofertas com ${errors.length} linha(s) a conferir: ${errors.slice(0, 3).map((e) => `linha ${e.line} (${e.reason})`).join('; ')}`, fieldErrors: { items_text: 'Corrija as linhas indicadas. Nada é completado automaticamente.' } };
  }
  if (v.kind === 'encarte' && items.length === 0) return { ok: false, message: 'Encarte precisa da lista de produtos e preços enviada pelo cliente.', fieldErrors: { items_text: 'Obrigatório para encarte.' } };
  const supabase = await createClient();
  const { data: due } = await supabase.rpc('estimate_due_date', { p_kind: v.kind });
  const { data, error } = await supabase.from('production_requests').insert({
    client_id: v.client_id, title: v.title, kind: v.kind, priority: v.priority, briefing: v.briefing || null, items,
    requested_by_contact: v.requested_by_contact || null, channel: 'painel',
    due_estimate: due ?? null,
    due_estimate_basis: due ? 'Capacidade cadastrada × fila aberta no momento do pedido' : 'Sem capacidade cadastrada para este tipo — prazo não estimado',
  }).select('id').single();
  if (error) return { ok: false, message: `Não foi possível registrar: ${error.message}` };
  revalidatePath('/producao');
  redirect(`/producao/${data.id}`);
}

const statusSchema = z.object({ id: z.uuid(), status: z.enum(keys(PRODUCTION_STATUS)), note: z.string().trim().max(2000).optional() });

export async function changeStatusAction(fd: FormData) {
  const s = await requireMember();
  if (!canEdit(s.role)) return;
  const parsed = statusSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return;
  const supabase = await createClient();
  const { data: req } = await supabase.from('production_requests').select('client_id, kind, items_validated, items').eq('id', parsed.data.id).maybeSingle();
  if (!req) return;
  // Encarte só avança para produção com a lista conferida por uma pessoa.
  if (req.kind === 'encarte' && !req.items_validated && ['producao', 'revisao', 'aprovacao', 'entregue'].includes(parsed.data.status)) return;
  await supabase.from('production_requests').update({ status: parsed.data.status }).eq('id', parsed.data.id);
  if (parsed.data.note) await supabase.from('production_events').insert({ request_id: parsed.data.id, client_id: req.client_id, event: 'nota', note: parsed.data.note });
  revalidatePath('/producao');
  revalidatePath(`/producao/${parsed.data.id}`);
}

export async function validateItemsAction(fd: FormData) {
  const s = await requireMember();
  if (!canEdit(s.role)) return;
  const id = z.uuid().safeParse(fd.get('id'));
  if (!id.success) return;
  const supabase = await createClient();
  const { data: req } = await supabase.from('production_requests').select('client_id').eq('id', id.data).maybeSingle();
  if (!req) return;
  await supabase.from('production_requests').update({ items_validated: true }).eq('id', id.data);
  await supabase.from('production_events').insert({ request_id: id.data, client_id: req.client_id, event: 'lista_conferida', note: 'Produtos e preços conferidos com o cliente.' });
  revalidatePath(`/producao/${id.data}`);
}
