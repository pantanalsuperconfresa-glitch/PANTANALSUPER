import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { FileText, ImageIcon } from 'lucide-react';
import { Badge, Card, CardHeader, EmptyState, Notice, PageHeader } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, canEdit } from '@/lib/session';
import { ClientForm, type ClientFormValues } from '@/features/clients/client-form';
import { AssetUpload } from '@/features/clients/asset-upload';
import { updateClientAction, uploadClientAssetAction } from '@/features/clients/actions';
import { segmentLabel } from '@/lib/domain/labels';
import { fmtDate } from '@/components/format';

export const metadata: Metadata = { title: 'Cliente' };

type Asset = { id: string; kind: string; title: string; storage_path: string; mime_type: string | null; size_bytes: number | null; created_at: string };

export default async function ClientePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ criado?: string }> }) {
  const [{ id }, { criado }] = await Promise.all([params, searchParams]);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const s = await requireMember();
  const supabase = await createClient();
  const { data: client } = await supabase.from('clients').select('*').eq('id', id).maybeSingle();
  if (!client) notFound();
  const [{ data: assets }, { data: campaigns }] = await Promise.all([
    supabase.from('client_assets').select('id, kind, title, storage_path, mime_type, size_bytes, created_at').eq('client_id', id).order('created_at', { ascending: false }).limit(60),
    supabase.from('campaigns').select('id, name, status, starts_on, ends_on').eq('client_id', id).order('starts_on', { ascending: false }).limit(20),
  ]);
  const images = ((assets ?? []) as Asset[]).filter((a) => a.mime_type?.startsWith('image/'));
  const signed = images.length ? (await supabase.storage.from('client-files').createSignedUrls(images.map((a) => a.storage_path), 600)).data ?? [] : [];
  const urlOf = new Map(signed.map((x) => [x.path, x.signedUrl]));
  const editable = canEdit(s.role);

  return (
    <>
      <PageHeader eyebrow={<Badge tone="accent">{segmentLabel(client.segment as string)}</Badge>} title={client.name as string} description="Cadastro completo da empresa. As alterações valem para templates, ideias e produção deste cliente." />
      {criado ? <div className="mb-4"><Notice title="Cliente cadastrado.">Envie agora o logotipo, o manual de marca e as fotos de produtos.</Notice></div> : null}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
        <ClientForm action={updateClientAction.bind(null, id)} initial={client as ClientFormValues} submitLabel="Salvar alterações" readOnly={!editable} />
        <div className="grid content-start gap-4">
          <Card>
            <CardHeader title="Biblioteca do cliente" description="Logotipo, manual, produtos e fotos. Arquivos duplicados são recusados." />
            {editable ? <AssetUpload action={uploadClientAssetAction.bind(null, id)} /> : null}
            {(assets ?? []).length === 0 ? (
              <EmptyState icon={<ImageIcon className="size-5" />} title="Biblioteca vazia" />
            ) : (
              <ul className="grid grid-cols-3 gap-2 border-t border-border p-4">
                {((assets ?? []) as Asset[]).map((a) => (
                  <li key={a.id} className="overflow-hidden rounded-lg border border-border bg-surface-2" title={a.title}>
                    {urlOf.get(a.storage_path) ? (
                      // eslint-disable-next-line @next/next/no-img-element -- URL assinada temporária do Storage privado
                      <img src={urlOf.get(a.storage_path) ?? undefined} alt={a.title} className="aspect-square w-full object-cover" loading="lazy" />
                    ) : (
                      <div className="grid aspect-square place-items-center text-fg-subtle"><FileText className="size-6" /></div>
                    )}
                    <p className="truncate px-2 py-1 text-[11px] text-fg-muted">{a.kind} · {a.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card>
            <CardHeader title="Histórico de campanhas" />
            {(campaigns ?? []).length === 0 ? (
              <EmptyState title="Nenhuma campanha registrada" />
            ) : (
              <ul className="divide-y divide-border">
                {(campaigns ?? []).map((c) => (
                  <li key={c.id as string} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span className="font-medium">{c.name as string}</span>
                    <span className="text-xs text-fg-subtle">{fmtDate(c.starts_on as string | null)} – {fmtDate(c.ends_on as string | null)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
