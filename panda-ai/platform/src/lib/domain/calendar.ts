export type CalendarView = 'mes' | 'semana' | 'dia';

const pad = (n: number) => String(n).padStart(2, '0');
export const toISODate = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;

export function parseISODate(s: string | undefined, fallback: Date): Date {
  if (s && /^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(Date.UTC(fallback.getUTCFullYear(), fallback.getUTCMonth(), fallback.getUTCDate()));
}

const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);
/** Semana começa na segunda-feira (padrão brasileiro de agenda comercial). */
export const startOfWeek = (d: Date) => addDays(d, -((d.getUTCDay() + 6) % 7));

/** Intervalo [início, fim) e os dias exibidos para cada visualização. */
export function getRange(view: CalendarView, anchor: Date): { start: Date; end: Date; days: Date[]; prev: Date; next: Date } {
  if (view === 'dia') return { start: anchor, end: addDays(anchor, 1), days: [anchor], prev: addDays(anchor, -1), next: addDays(anchor, 1) };
  if (view === 'semana') {
    const s = startOfWeek(anchor);
    return { start: s, end: addDays(s, 7), days: Array.from({ length: 7 }, (_, i) => addDays(s, i)), prev: addDays(anchor, -7), next: addDays(anchor, 7) };
  }
  const first = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1));
  const gridStart = startOfWeek(first);
  const nextMonth = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 1));
  const weeks = Math.ceil(((nextMonth.getTime() - gridStart.getTime()) / 86_400_000) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(gridStart, i));
  const prev = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() - 1, 1));
  return { start: days[0]!, end: addDays(days[days.length - 1]!, 1), days, prev, next: nextMonth };
}
