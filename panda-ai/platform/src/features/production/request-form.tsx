'use client';
import { useActionState, useState } from 'react';
import { Button, Card, CardHeader, Field, FormMessage, Input, Select, Textarea } from '@/components/ui';
import { PRIORITY, PRODUCTION_KIND } from '@/lib/domain/labels';
import { parseOfferList } from '@/lib/domain/offer-list';
import { formatCents } from '@/lib/domain/money';
import { createRequestAction } from './actions';

export function RequestForm({ clients, defaultClientId }: { clients: { id: string; name: string }[]; defaultClientId: string | null }) {
  const [state, action, pending] = useActionState(createRequestAction, null);
  const [kind, setKind] = useState('encarte');
  const [text, setText] = useState('');
  const preview = parseOfferList(text);
  const err = (k: string) => state?.fieldErrors?.[k];
  return (
    <form action={action} className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_380px]">
      <Card>
        <CardHeader title="Solicitação" />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Cliente" error={err('client_id')}>
            <Select name="client_id" defaultValue={defaultClientId ?? ''} required>
              <option value="" disabled>Selecione</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Tipo de peça">
            <Select name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>{PRODUCTION_KIND.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
          </Field>
          <Field label="Título" error={err('title')} className="sm:col-span-2"><Input name="title" required placeholder="Ex.: Encarte de fim de semana" /></Field>
          <Field label="Prioridade"><Select name="priority" defaultValue="normal">{PRIORITY.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Solicitante" hint="Nome ou telefone de quem pediu"><Input name="requested_by_contact" /></Field>
          <Field label="Briefing" className="sm:col-span-2"><Textarea name="briefing" placeholder="Objetivo, formato, observações do cliente" /></Field>
          <Field label={kind === 'encarte' ? 'Lista de ofertas (obrigatória)' : 'Lista de produtos (opcional)'} error={err('items_text')} hint='Uma linha por produto: "Produto ; preço ; unidade". Ex.: Picanha ; 69,90 ; kg' className="sm:col-span-2">
            <Textarea name="items_text" value={text} onChange={(e) => setText(e.target.value)} className="min-h-44 font-mono text-[13px]" />
          </Field>
        </div>
      </Card>
      <div className="grid content-start gap-4">
        <Card>
          <CardHeader title="Conferência da lista" description="Leitura exata do que foi enviado. Nada é completado." />
          <div className="p-4 text-sm">
            {preview.items.length === 0 && preview.errors.length === 0 ? <p className="text-fg-subtle">Cole a lista para conferir.</p> : null}
            {preview.items.length ? (
              <table className="w-full"><tbody>
                {preview.items.map((i, n) => (
                  <tr key={n} className="border-b border-border last:border-0"><td className="py-1.5 pr-2">{i.name}</td><td className="tabular py-1.5 text-right font-medium">{formatCents(i.price_cents)}</td><td className="w-12 py-1.5 pl-2 text-right text-fg-subtle">{i.unit}</td></tr>
                ))}
              </tbody></table>
            ) : null}
            {preview.errors.length ? (
              <ul className="mt-3 grid gap-1 rounded-lg bg-danger-soft p-3 text-xs text-danger">
                {preview.errors.map((e) => <li key={e.line}>Linha {e.line}: {e.reason}</li>)}
              </ul>
            ) : null}
          </div>
        </Card>
        <FormMessage state={state} />
        <Button type="submit" disabled={pending}>{pending ? 'Registrando…' : 'Registrar demanda'}</Button>
      </div>
    </form>
  );
}
