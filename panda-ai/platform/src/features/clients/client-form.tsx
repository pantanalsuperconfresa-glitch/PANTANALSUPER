'use client';
import { useActionState, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Card, CardHeader, Field, FormMessage, Input, Select, Textarea } from '@/components/ui';
import { SEGMENTS, segmentLabel } from '@/lib/domain/labels';
import type { FormState } from '@/lib/form-state';

export type ClientFormValues = {
  name?: string; segment?: string; status?: string; managed_by_panda?: boolean; palette?: { name?: string; hex: string }[];
  typography?: { display?: string | null; text?: string | null }; products_services?: string | null; target_audience?: string | null;
  address?: string | null; opening_hours?: string | null; social_links?: Record<string, string | null>;
  creative_preferences?: string | null; creative_restrictions?: string | null; notes?: string | null;
};

export function ClientForm({ action, initial, submitLabel, readOnly }: { action: (s: FormState, fd: FormData) => Promise<FormState>; initial?: ClientFormValues; submitLabel: string; readOnly?: boolean }) {
  const [state, formAction, pending] = useActionState(action, null);
  const [palette, setPalette] = useState(initial?.palette?.length ? initial.palette : [{ name: 'Primária', hex: '#1F86D6' }]);
  const err = (k: string) => state?.fieldErrors?.[k];
  const s = initial?.social_links ?? {};
  return (
    <form action={formAction} className="grid gap-4">
      <fieldset disabled={readOnly || pending} className="grid gap-4">
        <Card>
          <CardHeader title="Empresa" description="Dados que identificam o cliente em toda a plataforma." />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Nome da empresa" error={err('name')}><Input name="name" required defaultValue={initial?.name} /></Field>
            <Field label="Segmento comercial" error={err('segment')}>
              <Select name="segment" defaultValue={initial?.segment ?? 'supermercado'}>
                {SEGMENTS.map((sg) => <option key={sg} value={sg}>{segmentLabel(sg)}</option>)}
              </Select>
            </Field>
            <Field label="Situação">
              <Select name="status" defaultValue={initial?.status ?? 'ativo'}>
                <option value="ativo">Ativo</option><option value="pausado">Pausado</option><option value="arquivado">Arquivado</option>
              </Select>
            </Field>
            <label className="flex min-h-10 items-center gap-3 self-end rounded-lg border border-border px-3 text-sm">
              <input type="checkbox" name="managed_by_panda" defaultChecked={initial?.managed_by_panda} className="size-4 accent-[var(--accent)]" />
              Gerenciado pelo PANDA AI (redes e agenda)
            </label>
            <Field label="Endereço" className="sm:col-span-2"><Input name="address" defaultValue={initial?.address ?? ''} /></Field>
            <Field label="Horários de funcionamento" className="sm:col-span-2"><Input name="opening_hours" placeholder="Seg a sáb 7h–21h · Dom 7h–13h" defaultValue={initial?.opening_hours ?? ''} /></Field>
          </div>
        </Card>

        <Card>
          <CardHeader title="Identidade visual" description="Cores e tipografia aplicadas automaticamente aos templates do cliente." />
          <div className="grid gap-5 p-5">
            <div className="grid gap-2">
              <span className="text-[13px] font-medium">Paleta de cores</span>
              {palette.map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type="color" aria-label={`Cor ${i + 1}`} value={/^#[0-9a-f]{6}$/i.test(p.hex) ? p.hex : '#000000'} onChange={(e) => setPalette(palette.map((x, j) => (j === i ? { ...x, hex: e.target.value.toUpperCase() } : x)))} className="h-10 w-12 cursor-pointer rounded-lg border border-border bg-surface p-1" />
                  <Input name="palette_hex" value={p.hex} onChange={(e) => setPalette(palette.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="w-32 font-mono" />
                  <Input name="palette_name" placeholder="Nome (ex.: Primária)" value={p.name ?? ''} onChange={(e) => setPalette(palette.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <Button type="button" variant="ghost" aria-label="Remover cor" onClick={() => setPalette(palette.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
                </div>
              ))}
              {err('palette') ? <span className="text-xs text-danger">{err('palette')}</span> : null}
              {palette.length < 8 ? <Button type="button" variant="secondary" className="w-fit" onClick={() => setPalette([...palette, { name: '', hex: '#000000' }])}><Plus className="size-4" /> Adicionar cor</Button> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Fonte de títulos"><Input name="typography_display" defaultValue={initial?.typography?.display ?? ''} placeholder="Ex.: Archivo Black" /></Field>
              <Field label="Fonte de textos"><Input name="typography_text" defaultValue={initial?.typography?.text ?? ''} placeholder="Ex.: Inter" /></Field>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Negócio e público" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Produtos e serviços" className="sm:col-span-2"><Textarea name="products_services" defaultValue={initial?.products_services ?? ''} /></Field>
            <Field label="Público-alvo" className="sm:col-span-2"><Textarea name="target_audience" defaultValue={initial?.target_audience ?? ''} /></Field>
            <Field label="Instagram"><Input name="instagram" placeholder="@perfil" defaultValue={s.instagram ?? ''} /></Field>
            <Field label="Facebook"><Input name="facebook" defaultValue={s.facebook ?? ''} /></Field>
            <Field label="WhatsApp"><Input name="whatsapp" defaultValue={s.whatsapp ?? ''} /></Field>
            <Field label="Site"><Input name="website" defaultValue={s.website ?? ''} /></Field>
          </div>
        </Card>

        <Card>
          <CardHeader title="Direção criativa" description="Usado pela inteligência criativa e pelo controle de qualidade." />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Preferências criativas"><Textarea name="creative_preferences" defaultValue={initial?.creative_preferences ?? ''} /></Field>
            <Field label="Restrições criativas" hint="Ex.: não usar vermelho; não mostrar bebida alcoólica."><Textarea name="creative_restrictions" defaultValue={initial?.creative_restrictions ?? ''} /></Field>
            <Field label="Observações internas" className="sm:col-span-2"><Textarea name="notes" defaultValue={initial?.notes ?? ''} /></Field>
          </div>
        </Card>
      </fieldset>
      {!readOnly ? (
        <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-3 border-t border-border bg-bg/90 px-1 py-3 backdrop-blur">
          <FormMessage state={state} />
          <Button type="submit" disabled={pending}>{pending ? 'Salvando…' : submitLabel}</Button>
        </div>
      ) : null}
    </form>
  );
}
