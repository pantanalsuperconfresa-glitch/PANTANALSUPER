import type { Metadata } from 'next';
import { Badge, Button, Card, CardHeader, EmptyState, Input, Notice, PageHeader, Select } from '@/components/ui';
import { createClient } from '@/lib/supabase/server';
import { requireMember, isAdmin } from '@/lib/session';
import { saveCapacityAction, saveLimitsAction, setRoleAction } from '@/features/settings/actions';
import { PRODUCTION_KIND } from '@/lib/domain/labels';
import { fmtDateTime } from '@/components/format';

export const metadata: Metadata = { title: 'Configurações' };

const PROVIDERS: [string, string][] = [['ai_text', 'IA de texto'], ['ai_image', 'IA de imagem'], ['render_engine', 'Renderização'], ['meta', 'Meta (chamadas)'], ['whatsapp', 'WhatsApp (conversas)']];
const ROLES: [string, string][] = [['owner', 'Proprietário'], ['admin', 'Administrador'], ['editor', 'Editor'], ['viewer', 'Leitura'], ['none', 'Sem acesso']];

export default async function ConfiguracoesPage() {
  const s = await requireMember();
  const admin = isAdmin(s.role);
  const supabase = await createClient();
  const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
  const [{ data: cap }, { data: limits }, { data: usage }, { data: team }, { data: audit }] = await Promise.all([
    supabase.from('production_capacity').select('kind, units_per_day, work_on_saturday'),
    supabase.from('usage_limits').select('provider, monthly_limit, unit'),
    supabase.from('usage_events').select('provider, units').gte('created_at', monthStart),
    admin ? supabase.from('profiles').select('id, full_name, agency_role, created_at').order('created_at') : Promise.resolve({ data: [] }),
    admin ? supabase.from('audit_log').select('id, action, entity, entity_id, created_at').order('created_at', { ascending: false }).limit(25) : Promise.resolve({ data: [] }),
  ]);
  const capOf = new Map((cap ?? []).map((c) => [c.kind as string, c]));
  const limOf = new Map((limits ?? []).map((l) => [l.provider as string, l]));
  const used = new Map<string, number>();
  for (const u of usage ?? []) used.set(u.provider as string, (used.get(u.provider as string) ?? 0) + Number(u.units));

  return (
    <>
      <PageHeader title="Configurações" description="Capacidade real de produção, limites de custo, equipe e auditoria." />
      {!admin ? <div className="mb-4"><Notice title="Somente administradores alteram configurações." /></div> : null}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Capacidade de produção" description="Base do prazo estimado. Tipo sem capacidade = nenhum prazo é prometido." />
          <form action={saveCapacityAction}>
            <fieldset disabled={!admin}>
              <table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-xs text-fg-subtle"><th className="px-5 py-2 font-medium">Tipo</th><th className="px-3 py-2 font-medium">Peças/dia</th><th className="px-3 py-2 font-medium">Sábado</th></tr></thead>
                <tbody>{PRODUCTION_KIND.map(([k, l]) => (
                  <tr key={k} className="border-b border-border last:border-0">
                    <td className="px-5 py-2">{l}</td>
                    <td className="px-3 py-2"><Input name={`cap_${k}`} type="number" min={1} max={500} defaultValue={(capOf.get(k)?.units_per_day as number | undefined) ?? ''} className="w-24" placeholder="—" /></td>
                    <td className="px-3 py-2"><input type="checkbox" name={`sat_${k}`} defaultChecked={(capOf.get(k)?.work_on_saturday as boolean | undefined) ?? true} className="size-4" aria-label={`Trabalha sábado (${l})`} /></td>
                  </tr>))}</tbody></table>
              {admin ? <div className="border-t border-border px-5 py-3 text-right"><Button type="submit">Salvar capacidade</Button></div> : null}
            </fieldset>
          </form>
        </Card>
        <Card>
          <CardHeader title="Limites mensais de custo" description="Bloqueio rígido: serviços pagos só operam dentro do limite autorizado." />
          <form action={saveLimitsAction}>
            <fieldset disabled={!admin}>
              <table className="w-full text-sm"><thead><tr className="border-b border-border text-left text-xs text-fg-subtle"><th className="px-5 py-2 font-medium">Serviço</th><th className="px-3 py-2 font-medium">Limite</th><th className="px-3 py-2 font-medium">Unidade</th><th className="px-3 py-2 font-medium">Usado no mês</th></tr></thead>
                <tbody>{PROVIDERS.map(([k, l]) => (
                  <tr key={k} className="border-b border-border last:border-0">
                    <td className="px-5 py-2">{l}</td>
                    <td className="px-3 py-2"><Input name={`limit_${k}`} inputMode="decimal" defaultValue={(limOf.get(k)?.monthly_limit as number | undefined) ?? ''} placeholder="0 = bloqueado" className="w-28" /></td>
                    <td className="px-3 py-2"><Select name={`unit_${k}`} defaultValue={(limOf.get(k)?.unit as string | undefined) ?? 'USD'} className="w-24"><option>USD</option><option>BRL</option><option>créditos</option><option>minutos</option></Select></td>
                    <td className="tabular px-3 py-2 text-fg-muted">{used.get(k) ?? 0}</td>
                  </tr>))}</tbody></table>
              {admin ? <div className="border-t border-border px-5 py-3 text-right"><Button type="submit">Salvar limites</Button></div> : null}
            </fieldset>
          </form>
        </Card>
        {admin ? (
          <Card>
            <CardHeader title="Equipe" description="Novas contas entram sem acesso até receberem um papel." />
            <ul className="divide-y divide-border">
              {(team ?? []).map((m) => (
                <li key={m.id as string} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
                  <span className="min-w-0 flex-1 truncate font-medium">{(m.full_name as string) ?? 'Sem nome'}{m.id === s.userId ? <Badge className="ml-2">Você</Badge> : null}</span>
                  {m.id === s.userId ? <span className="text-fg-subtle">{ROLES.find(([k]) => k === m.agency_role)?.[1]}</span> : (
                    <form action={setRoleAction} className="flex gap-2">
                      <input type="hidden" name="id" value={m.id as string} />
                      <Select name="role" defaultValue={(m.agency_role as string) ?? 'none'} className="w-40">{ROLES.map(([k, l]) => <option key={k} value={k} disabled={k === 'owner' && s.role !== 'owner'}>{l}</option>)}</Select>
                      <Button type="submit" variant="secondary">Salvar</Button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
        {admin ? (
          <Card>
            <CardHeader title="Auditoria" description="Últimas ações registradas automaticamente" />
            {(audit ?? []).length === 0 ? <EmptyState title="Sem registros" /> : (
              <ul className="divide-y divide-border">{(audit ?? []).map((a) => <li key={a.id as number} className="flex justify-between gap-3 px-5 py-2 text-sm"><span><b className="font-medium">{a.action as string}</b> <span className="text-fg-muted">{a.entity as string}</span></span><span className="tabular text-xs text-fg-subtle">{fmtDateTime(a.created_at as string)}</span></li>)}</ul>
            )}
          </Card>
        ) : null}
      </div>
    </>
  );
}
