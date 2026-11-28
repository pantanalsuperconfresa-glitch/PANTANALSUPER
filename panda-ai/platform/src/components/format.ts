const tz = 'America/Cuiaba';
export const fmtDate = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: tz }).format(new Date(iso)) : '—');
export const fmtDateTime = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(iso)) : '—';
export const fmtDay = (iso: string) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
export const fmtNumber = (n: number) => new Intl.NumberFormat('pt-BR').format(n);
