import type { Metadata } from 'next';
import { Button } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { ReferencesView, type RefCard, type RefFilters } from '@/features/library/references-view';
import { reviewReferenceAction } from '@/features/library/actions';

export const metadata: Metadata = { title: 'Referências' };

export default async function ReferenciasPage({ searchParams }: { searchParams: Promise<RefFilters> }) {
  const f = await searchParams;
  const s = await requireMember();
  const supabase = await createClient();
  let q = supabase.from('creative_references').select('id, code, name, platform, original_url, preview_url, segment, categories, classification, score, approval_status, license_label, aspect').order('classification').order('score', { ascending: false, nullsFirst: false });
  if (f.classe && ['premium', 'profissional', 'reprovado'].includes(f.classe)) q = q.eq('classification', f.classe);
  if (f.status && ['pendente', 'aprovada', 'rejeitada'].includes(f.status)) q = q.eq('approval_status', f.status);
  if (f.categoria) q = q.contains('categories', [f.categoria]);
  if (f.segmento) q = q.eq('segment', f.segmento);
  const [{ data }, { data: all }, { data: queries }] = await Promise.all([
    q.limit(300),
    supabase.from('creative_references').select('categories, platform'),
    supabase.from('research_queries').select('id'),
  ]);
  const categories = [...new Set((all ?? []).flatMap((r) => r.categories as string[]))].sort();
  const platforms = [...new Set((all ?? []).map((r) => r.platform as string))];
  const editable = canEdit(s.role);
  const review = editable
    ? (r: RefCard) => r.approval_status === 'pendente' ? (
        <>
          <form action={reviewReferenceAction} className="flex-1"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="aprovada" /><Button type="submit" className="w-full">Aprovar</Button></form>
          <form action={reviewReferenceAction} className="flex-1"><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value="rejeitada" /><Button variant="secondary" type="submit" className="w-full">Rejeitar</Button></form>
        </>
      ) : null
    : undefined;
  return <ReferencesView refs={(data ?? []) as RefCard[]} filters={f} categories={categories} stats={{ total: all?.length ?? 0, queries: queries?.length ?? 0, platforms }} review={review} />;
}
