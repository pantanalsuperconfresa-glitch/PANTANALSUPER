/** Converte texto de preço pt-BR em centavos inteiros. Retorna null se ambíguo — nunca adivinha. */
export function parsePriceToCents(input: string): number | null {
  const s = input.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  if (!s) return null;
  // Aceita: 12,99 | 1.234,56 | 12 | 1234 | 12.99 (ponto decimal só com exatamente 2 casas)
  let m = /^(\d{1,3}(?:\.\d{3})+|\d+),(\d{2})$/.exec(s);
  if (m) return Number(m[1]!.replace(/\./g, '')) * 100 + Number(m[2]);
  m = /^(\d+)\.(\d{2})$/.exec(s);
  if (m) return Number(m[1]) * 100 + Number(m[2]);
  m = /^(\d{1,3}(?:\.\d{3})+|\d+)$/.exec(s);
  if (m) return Number(m[1]!.replace(/\./g, '')) * 100;
  return null;
}

export function formatCents(cents: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
}
