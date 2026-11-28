export type FormState = { ok: boolean; message: string; fieldErrors?: Record<string, string> } | null;

export function zodFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Record<string, string> = {};
  for (const i of issues) { const k = String(i.path[0] ?? 'form'); out[k] ??= i.message; }
  return out;
}
