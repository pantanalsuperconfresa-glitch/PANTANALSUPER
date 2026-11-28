/** Fuso da agência (Confresa-MT / Cuiabá, UTC−4, sem horário de verão). */
export const AGENCY_TZ = 'America/Cuiaba';
export const AGENCY_OFFSET = '-04:00';

/** Data local (YYYY-MM-DD) de um instante, no fuso da agência. */
export const localDateKey = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: AGENCY_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
export const localTime = (iso: string) => new Intl.DateTimeFormat('pt-BR', { timeZone: AGENCY_TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
/** Converte "YYYY-MM-DDTHH:mm" (input datetime-local) do fuso da agência para ISO UTC. */
export const localInputToISO = (v: string) => new Date(`${v}:00${AGENCY_OFFSET}`).toISOString();
/** Meia-noite local de uma data YYYY-MM-DD, em ISO UTC. */
export const localMidnightISO = (ymd: string) => new Date(`${ymd}T00:00:00${AGENCY_OFFSET}`).toISOString();
