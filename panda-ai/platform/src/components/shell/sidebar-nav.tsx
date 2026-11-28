'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, CalendarDays, Images, Layers, LayoutDashboard, LayoutTemplate, PlugZap, Settings2, Sparkles } from 'lucide-react';
import { NAV } from './nav';
import { cn } from '@/components/ui';

const ICONS = { LayoutDashboard, Building2, Layers, CalendarDays, Sparkles, Images, LayoutTemplate, PlugZap, Settings2 };

export function SidebarNav({ basePath = '', onNavigate }: { basePath?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="grid gap-0.5">
      {NAV.map((item) => {
        const href = `${basePath}${item.href}`;
        const active = pathname === href || pathname.startsWith(`${href}/`);
        const Icon = ICONS[item.icon];
        return (
          <Link
            key={item.href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group relative flex min-h-10 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium transition-colors',
              active ? 'bg-white/[0.07] text-white' : 'text-white/60 hover:bg-white/[0.04] hover:text-white',
            )}
          >
            <span className={cn('absolute inset-y-2 left-0 w-0.5 rounded-full transition-colors', active ? 'bg-brand-500' : 'bg-transparent')} />
            <Icon className={cn('size-[18px] shrink-0', active ? 'text-brand-400' : 'text-white/45 group-hover:text-white/70')} strokeWidth={1.75} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
