'use client';
import { useActionState } from 'react';
import { Upload } from 'lucide-react';
import { Button, Field, FormMessage, Input, Select } from '@/components/ui';
import type { FormState } from '@/lib/form-state';

export function AssetUpload({ action }: { action: (s: FormState, fd: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="grid gap-3 p-5 sm:grid-cols-[1fr_160px_1fr_auto] sm:items-end">
      <Field label="Arquivo"><Input type="file" name="file" required className="py-1.5" /></Field>
      <Field label="Tipo">
        <Select name="kind" defaultValue="produto">
          <option value="produto">Produto</option><option value="foto">Foto</option><option value="logo">Logotipo</option>
          <option value="manual">Manual de marca</option><option value="documento">Documento</option><option value="outro">Outro</option>
        </Select>
      </Field>
      <Field label="Título"><Input name="title" placeholder="Opcional" /></Field>
      <Button type="submit" disabled={pending}><Upload className="size-4" />{pending ? 'Enviando…' : 'Enviar'}</Button>
      <div className="sm:col-span-4"><FormMessage state={state} /></div>
    </form>
  );
}
