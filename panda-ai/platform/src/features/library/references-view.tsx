import Link from 'next/link';
import { ExternalLink, Images } from 'lucide-react';
import { Badge, Card, EmptyState, PageHeader, cn } from '@/components/ui';

export type RefCard = { id: string; code: string; name: string; platform: string; original_url: string; preview_url: string | null; segment: string; categories: string[]; classification: string; score: number | null; approval_status: string; license_label: string | null; aspect: string | null };
export type RefFilters = { segmento?: string; classe?: string; status?: string; categoria?: string };

const CLS: Record<string, { label: string; tone: 'success' | 'warning' | 'danger' }> = { premium: { label: 'Premium', tone: 'success' }, profissional: { label: 'Profissional', tone: 'warning' }, reprovado: { label: 'Reprovado', tone: 'danger' } };
const STATUS: Record<string, string> = { pendente: 'Pendente', aprovada: 'Aprovada', rejeitada: 'Rejeitada' };

function FilterLink({ label, param, value, filters, basePath }: { label: string; param: keyof RefFilters; value: string | undefined; filters: RefFilters; basePath: string }) {
  const next = { ...filters, [param]: value };
  const qs = new URLSearchParams(Object.entries(next).filter(([, v]) => v) as [string, string][]).toString();
  const active = filters[param] === value;
  return <Link href={`${basePath}/referencias${qs ? `?${qs}` : ''}`} className={cn('rounded-full border px-3 py-1 text-xs font-medium transition-colors', active ? 'border-accent bg-accent-soft text-accent' : 'border-border text-fg-muted hover:text-fg')}>{label}</Link>;
}

export function ReferencesView({ refs, filters, categories, stats, basePath = '', review }: { refs: RefCard[]; filters: RefFilters; categories: string[]; stats: { total: number; queries: number; platforms: string[] }; basePath?: string; review?: (r: RefCard) => React.ReactNode }) {
  return (
    <>
      <PageHeader title="Biblioteca de referências" description={`${stats.total} referências catalogadas a partir de ${stats.queries} pesquisas registradas (${stats.platforms.join(', ')}). Pesquisas já feitas ficam registradas para não serem repetidas.`} />
      <div className="mb-4 grid gap-2">
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-xs text-fg-subtle">Classe</span><FilterLink label="Todas" param="classe" value={undefined} filters={filters} basePath={basePath} />{Object.entries(CLS).map(([k, v]) => <FilterLink key={k} label={v.label} param="classe" value={k} filters={filters} basePath={basePath} />)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-xs text-fg-subtle">Aprovação</span><FilterLink label="Todas" param="status" value={undefined} filters={filters} basePath={basePath} />{Object.entries(STATUS).map(([k, v]) => <FilterLink key={k} label={v} param="status" value={k} filters={filters} basePath={basePath} />)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="w-20 text-xs text-fg-subtle">Categoria</span><FilterLink label="Todas" param="categoria" value={undefined} filters={filters} basePath={basePath} />{categories.map((c) => <FilterLink key={c} label={c} param="categoria" value={c} filters={filters} basePath={basePath} />)}</div>
      </div>
      {refs.length === 0 ? <Card><EmptyState icon={<Images className="size-5" />} title="Nenhuma referência com esses filtros" /></Card> : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {refs.map((r) => (
            <li key={r.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card">
              <div className="relative aspect-[4/5] bg-surface-2">
                {r.preview_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- prévia pública da plataforma de origem (hotlink); não é copiada
                  <img src={r.preview_url} alt={r.name} loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-contain" />
                ) : <div className="grid size-full place-items-center text-fg-subtle"><Images className="size-6" /></div>}
                <div className="absolute left-2 top-2 flex gap-1"><Badge tone={CLS[r.classification]?.tone}>{CLS[r.classification]?.label}</Badge>{r.score ? <Badge className="tabular">{r.score.toFixed(1).replace('.', ',')}</Badge> : null}</div>
              </div>
              <div className="flex flex-1 flex-col p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-fg-subtle">{r.code} · {r.platform}</p>
                <p className="mt-1 line-clamp-2 text-sm font-medium">{r.name}</p>
                <p className="mt-1 text-xs text-fg-subtle">{r.categories.join(' · ')}{r.license_label ? ` · Licença ${r.license_label}` : ''}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                  <a href={r.original_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-accent">Link original <ExternalLink className="size-3" /></a>
                  <Badge tone={r.approval_status === 'aprovada' ? 'success' : r.approval_status === 'rejeitada' ? 'danger' : 'neutral'}>{STATUS[r.approval_status]}</Badge>
                </div>
                {review ? <div className="mt-2 flex gap-2">{review(r)}</div> : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-fg-subtle">Prévias exibidas diretamente da plataforma de origem, com a marca d&apos;água original, apenas para avaliação interna. Nenhum arquivo de terceiros é armazenado.</p>
    </>
  );
}
