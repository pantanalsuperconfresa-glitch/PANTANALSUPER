'use client';
import { useActionState } from 'react';
import { Button, Field, FormMessage, Input, Select, Textarea } from '@/components/ui';
import { IDEA_TYPE } from '@/lib/domain/labels';
import { createIdeaAction } from './actions';

export function IdeaForm({ clients, defaultClientId }: { clients: { id: string; name: string }[]; defaultClientId: string | null }) {
  const [state, action, pending] = useActionState(createIdeaAction, null);
  return (
    <form action={action} className="grid gap-3 p-5">
      <Field label="Cliente">
        <Select name="client_id" defaultValue={defaultClientId ?? ''} required>
          <option value="" disabled>Selecione</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tipo"><Select name="idea_type">{IDEA_TYPE.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select></Field>
        <Field label="Sugerida para"><Input type="date" name="suggested_for" /></Field>
      </div>
      <Field label="Título"><Input name="title" required /></Field>
      <Field label="Conceito"><Textarea name="concept" /></Field>
      <Field label="Legenda / chamada"><Textarea name="caption_draft" /></Field>
      <Field label="Roteiro de vídeo"><Textarea name="video_script" /></Field>
      <FormMessage state={state} />
      <Button type="submit" disabled={pending}>{pending ? 'Salvando…' : 'Registrar ideia'}</Button>
    </form>
  );
}
