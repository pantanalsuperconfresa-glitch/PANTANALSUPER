'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { requireMember, isAdmin } from '@/lib/session';
import { PRODUCTION_KIND } from '@/lib/domain/labels';

const kinds = PRODUCTION_KIND.map(([k]) => k) as [string, ...string[]];

export async function saveCapacityAction(fd: FormData) {
  const s = await requireMember();
  if (!isAdmin(s.role)) return;
  const supabase = await createClient();
  for (const kind of kinds) {
    const raw = String(fd.get(`cap_${kind}`) ?? '').trim();
    if (raw === '') { await supabase.from('production_capacity').delete().eq('kind', kind); continue; }
    const n = z.coerce.number().int().min(1).max(500).safeParse(raw);
    if (!n.success) continue;
    await supabase.from('production_capacity').upsert({ kind, units_per_day: n.data, work_on_saturday: fd.get(`sat_${kind}`) === 'on', updated_at: new Date().toISOString() });
  }
  revalidatePath('/configuracoes');
}

const providers = ['meta', 'whatsapp', 'render_engine', 'ai_text', 'ai_image'] as const;

export async function saveLimitsAction(fd: FormData) {
  const s = await requireMember();
  if (!isAdmin(s.role)) return;
  const supabase = await createClient();
  for (const p of providers) {
    const raw = String(fd.get(`limit_${p}`) ?? '').trim();
    if (raw === '') { await supabase.from('usage_limits').delete().eq('provider', p); continue; }
    const n = z.coerce.number().min(0).max(1_000_000).safeParse(raw.replace(',', '.'));
    if (!n.success) continue;
    await supabase.from('usage_limits').upsert({ provider: p, monthly_limit: n.data, unit: String(fd.get(`unit_${p}`) || 'USD'), hard_stop: true, updated_at: new Date().toISOString() });
  }
  revalidatePath('/configuracoes');
}

export async function setRoleAction(fd: FormData) {
  const s = await requireMember();
  if (!isAdmin(s.role)) return;
  const p = z.object({ id: z.uuid(), role: z.enum(['owner', 'admin', 'editor', 'viewer', 'none']) }).safeParse(Object.fromEntries(fd));
  if (!p.success || p.data.id === s.userId) return; // ninguém altera o próprio papel
  if (p.data.role === 'owner' && s.role !== 'owner') return;
  const supabase = await createClient();
  await supabase.from('profiles').update({ agency_role: p.data.role === 'none' ? null : p.data.role }).eq('id', p.data.id);
  revalidatePath('/configuracoes');
}
