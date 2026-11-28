import type { ReactNode } from 'react';
import { LogOut } from 'lucide-react';
import { BrandLogo } from './brand-logo';
import { SidebarNav } from './sidebar-nav';
import { MobileNav } from './mobile-nav';
import { ThemeToggle } from './theme-toggle';
import { ClientSwitcher, type SwitcherClient } from './client-switcher';

type ShellUser = { name: string; email: string | null; role: string };
const ROLE: Record<string, string> = { owner: 'Proprietário', admin: 'Administrador', editor: 'Editor', viewer: 'Leitura' };

export function AppShell(props: {
  user: ShellUser;
  clients: SwitcherClient[];
  activeClientId: string | null;
  onSelectClient: (id: string | null) => Promise<void>;
  basePath?: string;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const { user, clients, activeClientId, onSelectClient, basePath = '', banner, children } = props;
  const initials = user.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[260px_1fr] lg:bg-[linear-gradient(to_right,var(--brand-ink)_260px,transparent_260px)]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-brand-ink px-3 pb-4 pt-5 lg:flex">
        <BrandLogo className="mx-1 mb-6 w-[200px]" priority />
        <SidebarNav basePath={basePath} />
        <div className="mt-auto rounded-xl border border-white/[0.06] bg-white/[0.03] p-3">
          <div className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-600 to-brand-400 text-xs font-bold text-brand-ink">{initials}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-white/50">{ROLE[user.role] ?? user.role}</p>
            </div>
            <form action="/auth/sair" method="post">
              <button type="submit" aria-label="Sair" className="grid size-9 place-items-center rounded-lg text-white/50 hover:bg-white/5 hover:text-white">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        {banner}
        <header className="sticky top-0 z-40 flex h-16 items-center gap-2 border-b border-border bg-bg/85 px-4 backdrop-blur-md sm:px-6">
          <MobileNav basePath={basePath} />
          <ClientSwitcher clients={clients} activeId={activeClientId} onSelect={onSelectClient} />
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1320px] animate-enter px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
