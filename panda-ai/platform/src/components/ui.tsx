import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors duration-150 disabled:pointer-events-none disabled:opacity-50 min-h-10 px-4 whitespace-nowrap';
const buttonVariant: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-fg hover:brightness-110 shadow-card',
  secondary: 'border border-border bg-surface text-fg hover:bg-surface-2',
  ghost: 'text-fg-muted hover:bg-surface-2 hover:text-fg',
  danger: 'bg-danger text-white hover:brightness-110',
};
export function Button({ variant = 'primary', className, ...p }: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return <button className={cn(buttonBase, buttonVariant[variant], className)} {...p} />;
}
export function ButtonLink({ variant = 'primary', className, ...p }: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={cn(buttonBase, buttonVariant[variant], className)} {...p} />;
}

export function Card({ className, ...p }: ComponentProps<'div'>) {
  return <div className={cn('rounded-xl border border-border bg-surface shadow-card', className)} {...p} />;
}
export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
      <div>
        <h2 className="font-display text-[15px] font-semibold text-fg">{title}</h2>
        {description ? <p className="mt-0.5 text-sm text-fg-subtle">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
const toneClass: Record<Tone, string> = {
  neutral: 'bg-surface-2 text-fg-muted',
  accent: 'bg-accent-soft text-accent',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
};
export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cn('inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium', toneClass[tone], className)}>{children}</span>;
}

const fieldBase =
  'w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle transition-colors focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25';
export function Input({ className, ...p }: ComponentProps<'input'>) {
  return <input className={cn(fieldBase, 'min-h-10', className)} {...p} />;
}
export function Textarea({ className, ...p }: ComponentProps<'textarea'>) {
  return <textarea className={cn(fieldBase, 'min-h-24 py-2', className)} {...p} />;
}
export function Select({ className, children, ...p }: ComponentProps<'select'>) {
  return (
    <select className={cn(fieldBase, 'min-h-10 pr-8', className)} {...p}>
      {children}
    </select>
  );
}
export function Field({ label, hint, error, children, className }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn('grid gap-1.5', className)}>
      <span className="text-[13px] font-medium text-fg">{label}</span>
      {children}
      {error ? <span className="text-xs text-danger">{error}</span> : hint ? <span className="text-xs text-fg-subtle">{hint}</span> : null}
    </label>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: string; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? <div className="mb-1.5">{eyebrow}</div> : null}
        <h1 className="font-display text-2xl font-bold tracking-tight text-fg sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-fg-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({ title, description, action, icon }: { title: string; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      {icon ? <div className="mb-1 grid size-10 place-items-center rounded-full bg-surface-2 text-fg-subtle">{icon}</div> : null}
      <p className="font-medium text-fg">{title}</p>
      {description ? <p className="max-w-sm text-sm text-fg-subtle">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Notice({ tone = 'accent', title, children }: { tone?: Tone; title: string; children?: ReactNode }) {
  return (
    <div className={cn('rounded-xl border px-4 py-3 text-sm', tone === 'warning' ? 'border-warning/30 bg-warning-soft' : tone === 'danger' ? 'border-danger/30 bg-danger-soft' : 'border-accent/25 bg-accent-soft')}>
      <p className="font-medium text-fg">{title}</p>
      {children ? <div className="mt-0.5 text-fg-muted">{children}</div> : null}
    </div>
  );
}

export function FormMessage({ state }: { state?: { ok?: boolean; message?: string } | null }) {
  if (!state?.message) return null;
  return (
    <p role="status" className={cn('text-sm', state.ok ? 'text-success' : 'text-danger')}>
      {state.message}
    </p>
  );
}
