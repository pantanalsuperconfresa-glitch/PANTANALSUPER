'use client';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SidebarNav } from './sidebar-nav';
import { BrandLogo } from './brand-logo';

export function MobileNav({ basePath = '' }: { basePath?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-fg-muted hover:bg-surface-2 lg:hidden">
        <Menu className="size-5" />
      </button>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] animate-enter flex-col bg-brand-ink px-3 py-4">
            <div className="mb-4 flex items-center justify-between pl-1">
              <BrandLogo className="w-[150px]" />
              <button type="button" aria-label="Fechar menu" onClick={() => setOpen(false)} className="grid size-10 place-items-center rounded-lg text-white/70 hover:bg-white/5">
                <X className="size-5" />
              </button>
            </div>
            <SidebarNav basePath={basePath} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
