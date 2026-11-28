'use server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { requireMember, isAdmin, canEdit } from '@/lib/session';
import { ACTIVE_CLIENT_COOKIE, listAccessibleClients } from '@/lib/active-client';
import { readClientForm, slugify, toClientRow } from './schema';
import { zodFieldErrors, type FormState } from '@/lib/form-state';

export async function setActiveClient(id: string | null) {
  await requireMember();
  const store = await cookies();
  if (!id) {
    store.delete(ACTIVE_CLIENT_COOKIE);
  } else {
    const allowed = (await listAccessibleClients()).some((c) => c.id === id);
    if (!allowed) return;
    store.set(ACTIVE_CLIENT_COOKIE, id, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 180 });
  }
  revalidatePath('/', 'layout');
}

export async function createClientAction(_: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!isAdmin(s.role)) return { ok: false, message: 'Apenas administradores cadastram clientes.' };
  const parsed = readClientForm(fd);
  if (!parsed.success) return { ok: false, message: 'Revise os campos destacados.', fieldErrors: zodFieldErrors(parsed.error.issues) };
  const supabase = await createClient();
  const base = slugify(parsed.data.name);
  let slug = base;
  for (let i = 2; i < 50; i++) {
    const { count } = await supabase.from('clients').select('id', { count: 'exact', head: true }).eq('slug', slug);
    if (!count) break;
    slug = `${base}-${i}`;
  }
  const { data, error } = await supabase.from('clients').insert({ ...toClientRow(parsed.data), slug }).select('id').single();
  if (error) return { ok: false, message: `Não foi possível salvar: ${error.message}` };
  revalidatePath('/clientes');
  redirect(`/clientes/${data.id}?criado=1`);
}

export async function updateClientAction(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const parsed = readClientForm(fd);
  if (!parsed.success) return { ok: false, message: 'Revise os campos destacados.', fieldErrors: zodFieldErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { error, count } = await supabase.from('clients').update(toClientRow(parsed.data), { count: 'exact' }).eq('id', id);
  if (error) return { ok: false, message: `Não foi possível salvar: ${error.message}` };
  if (!count) return { ok: false, message: 'Sem permissão para editar este cliente.' };
  revalidatePath(`/clientes/${id}`);
  revalidatePath('/', 'layout');
  return { ok: true, message: 'Cadastro atualizado.' };
}

const MAX_UPLOAD = 25 * 1024 * 1024;
const ASSET_KINDS = ['produto', 'foto', 'logo', 'manual', 'documento', 'outro'] as const;

async function sha256(buf: ArrayBuffer) {
  const h = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Envia arquivo para client-files/<client_id>/<tipo>/... — duplicatas (mesmo SHA-256) são recusadas. */
export async function uploadClientAssetAction(clientId: string, _: FormState, fd: FormData): Promise<FormState> {
  const s = await requireMember();
  if (!canEdit(s.role)) return { ok: false, message: 'Seu perfil é somente leitura.' };
  const file = fd.get('file');
  const kind = String(fd.get('kind') ?? 'outro') as (typeof ASSET_KINDS)[number];
  const title = String(fd.get('title') ?? '').trim();
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'Selecione um arquivo.' };
  if (file.size > MAX_UPLOAD) return { ok: false, message: 'Arquivo acima de 25 MB.' };
  if (!ASSET_KINDS.includes(kind)) return { ok: false, message: 'Tipo inválido.' };
  const buf = await file.arrayBuffer();
  const hash = await sha256(buf);
  const supabase = await createClient();
  const { data: dup } = await supabase.from('client_assets').select('id').eq('client_id', clientId).eq('sha256', hash).maybeSingle();
  if (dup) return { ok: false, message: 'Este arquivo já está na biblioteca do cliente.' };
  const ext = (file.name.split('.').pop() ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);
  const path = `${clientId}/${kind}/${hash.slice(0, 16)}.${ext}`;
  const up = await supabase.storage.from('client-files').upload(path, buf, { contentType: file.type || 'application/octet-stream', upsert: false });
  if (up.error) return { ok: false, message: `Falha no envio: ${up.error.message}` };
  const { error } = await supabase.from('client_assets').insert({ client_id: clientId, kind, title: title || file.name, storage_path: path, mime_type: file.type, size_bytes: file.size, sha256: hash });
  if (error) {
    await supabase.storage.from('client-files').remove([path]);
    return { ok: false, message: `Falha ao registrar: ${error.message}` };
  }
  if (kind === 'logo') await supabase.from('clients').update({ logo_path: path }).eq('id', clientId);
  if (kind === 'manual') await supabase.from('clients').update({ brand_manual_path: path }).eq('id', clientId);
  revalidatePath(`/clientes/${clientId}`);
  return { ok: true, message: 'Arquivo enviado.' };
}
