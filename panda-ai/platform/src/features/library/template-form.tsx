'use client';
import { useActionState } from 'react';
import { Button, Field, FormMessage, Input, Select } from '@/components/ui';
import { TEMPLATE_KIND } from '@/lib/domain/labels';
import { createTemplateAction } from './actions';

export function TemplateForm({ clients }: { clients: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState(createTemplateAction, null);
  return (
    <form action={action} className="grid gap-3 p-5">
      <Field label="Nome"><Input name="name" required /></Field>
      <Field label="Tipo"><Select name="kind">{TEMPLATE_KIND.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
      <Field label="Cliente" hint="Vazio = template global da agência"><Select name="client_id" defaultValue=""><option value="">Global (agência)</option>{clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Segmento"><Input name="segment" placeholder="supermercado" /></Field>
        <Field label="Formato"><Input name="format" placeholder="FEED_4X5" /></Field>
      </div>
      <Field label="Arquivo editável" hint="PSD, SVG, PNG ou projeto de motion (até 100 MB)"><Input type="file" name="file" className="py-1.5" /></Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Salvando…' : 'Cadastrar template'}</Button>
    </form>
  );
}
