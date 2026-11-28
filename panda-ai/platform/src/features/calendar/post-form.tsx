'use client';
import { useActionState } from 'react';
import { Button, Card, CardHeader, Field, FormMessage, Input, Select, Textarea } from '@/components/ui';
import { NETWORK, PLACEMENT } from '@/lib/domain/labels';
import { createPostAction } from './actions';

export function PostForm({ clients, defaultClientId }: { clients: { id: string; name: string }[]; defaultClientId: string | null }) {
  const [state, action, pending] = useActionState(createPostAction, null);
  const err = (k: string) => state?.fieldErrors?.[k];
  return (
    <form action={action} className="max-w-3xl">
      <Card>
        <CardHeader title="Publicação planejada" description="Horário no fuso de Cuiabá (UTC−4)." />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <Field label="Cliente" error={err('client_id')}>
            <Select name="client_id" defaultValue={defaultClientId ?? ''} required>
              <option value="" disabled>Selecione</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
          <Field label="Data e hora" error={err('scheduled_local')}><Input type="datetime-local" name="scheduled_local" required /></Field>
          <Field label="Rede"><Select name="network">{NETWORK.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Formato"><Select name="placement">{PLACEMENT.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
          <Field label="Título interno" error={err('title')} className="sm:col-span-2"><Input name="title" required /></Field>
          <Field label="Legenda" error={err('caption')} className="sm:col-span-2"><Textarea name="caption" className="min-h-36" maxLength={2200} /></Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="submit_for_approval" className="size-4" /> Enviar direto para aprovação</label>
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-3">
          <FormMessage state={state} />
          <Button type="submit" disabled={pending}>{pending ? 'Salvando…' : 'Salvar no calendário'}</Button>
        </div>
      </Card>
    </form>
  );
}
