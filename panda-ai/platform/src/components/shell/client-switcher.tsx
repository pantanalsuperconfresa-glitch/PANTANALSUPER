'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Check, ChevronsUpDown, Globe2, Search } from 'lucide-react';
import { cn } from '@/components/ui';
import { segmentLabel } from '@/lib/domain/labels';

export type SwitcherClient = { id: string; name: string; segment: string; palette: { hex: string }[] };

export function ClientMark({ client, size = 28 }: { client: SwitcherClient | null; size?: number }) {
  const color = client?.palette?.[0]?.hex ?? null;
  const initials = client ? client.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() : null;
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-md text-[11px] font-bold text-white ring-1 ring-black/5"
      style={{ width: size, height: size, background: color ?? 'linear-gradient(135deg,#1f86d6,#5cc6f2)' }}
    >
      {initials ?? <Globe2 className="size-3.5" />}
    </span>
  );
}

export function ClientSwitcher({ clients, activeId, onSelect }: { clients: SwitcherClient[]; activeId: string | null; onSelect: (id: string | null) => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [pending, start] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const active = clients.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const choose = (id: string | null) => { setOpen(false); start(() => onSelect(id)); };
  const filtered = clients.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn('flex min-h-10 w-full max-w-[280px] items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 text-left transition-colors hover:border-border-strong', pending && 'opacity-60')}
      >
        <ClientMark client={active} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold text-fg">{active?.name ?? 'Todos os clientes'}</span>
          <span className="block truncate text-[11px] text-fg-subtle">{active ? segmentLabel(active.segment) : 'Visão geral da agência'}</span>
        </span>
        <ChevronsUpDown className="size-4 text-fg-subtle" />
      </button>
      {open ? (
        <div className="absolute left-0 top-[calc(100%+6px)] z-50 w-[300px] animate-enter overflow-hidden rounded-xl border border-border bg-surface shadow-pop">
          <div className="flex items-center gap-2 border-b border-border px-3">
            <Search className="size-4 text-fg-subtle" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente" className="min-h-10 w-full bg-transparent text-sm outline-none placeholder:text-fg-subtle" />
          </div>
          <ul role="listbox" className="max-h-72 overflow-y-auto p-1">
            <li>
              <button type="button" onClick={() => choose(null)} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-surface-2">
                <ClientMark client={null} />
                <span className="flex-1">Todos os clientes</span>
                {!active ? <Check className="size-4 text-accent" /> : null}
              </button>
            </li>
            {filtered.map((c) => (
              <li key={c.id} role="option" aria-selected={c.id === activeId}>
                <button type="button" onClick={() => choose(c.id)} className="flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2 text-left text-sm hover:bg-surface-2">
                  <ClientMark client={c} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{c.name}</span>
                    <span className="block truncate text-xs text-fg-subtle">{segmentLabel(c.segment)}</span>
                  </span>
                  {c.id === activeId ? <Check className="size-4 text-accent" /> : null}
                </button>
              </li>
            ))}
            {filtered.length === 0 ? <li className="px-3 py-6 text-center text-sm text-fg-subtle">Nenhum cliente encontrado.</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
