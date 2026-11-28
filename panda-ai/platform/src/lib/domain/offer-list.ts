import { parsePriceToCents } from './money';

export const UNITS = ['un', 'kg', '100g', 'g', 'L', 'ml', 'pct', 'cx', 'dz', 'bdj', 'combo'] as const;
export type Unit = (typeof UNITS)[number];
export type OfferItem = { name: string; price_cents: number; unit: Unit };
export type OfferLineError = { line: number; text: string; reason: string };

/**
 * Lê uma lista de ofertas enviada pelo cliente (painel ou, futuramente, WhatsApp).
 * Formato por linha: "Produto ; preço ; unidade" (unidade opcional → "un"). Separadores aceitos: ; | tab
 * Linhas inválidas são devolvidas para conferência humana — nada é completado ou inventado.
 */
export function parseOfferList(text: string): { items: OfferItem[]; errors: OfferLineError[] } {
  const items: OfferItem[] = [];
  const errors: OfferLineError[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line) return;
    const parts = line.split(/\s*[;|\t]\s*/);
    if (parts.length < 2) return errors.push({ line: i + 1, text: line, reason: 'Use "Produto ; preço ; unidade".' }) && undefined;
    const [name, priceText, unitText] = parts as [string, string, string | undefined];
    if (name.length < 2) return void errors.push({ line: i + 1, text: line, reason: 'Nome do produto ausente.' });
    const cents = parsePriceToCents(priceText);
    if (cents === null || cents <= 0) return void errors.push({ line: i + 1, text: line, reason: `Preço ilegível: "${priceText}".` });
    const unit = (unitText?.trim() || 'un') as Unit;
    if (!UNITS.includes(unit)) return void errors.push({ line: i + 1, text: line, reason: `Unidade desconhecida: "${unitText}".` });
    items.push({ name, price_cents: cents, unit });
  });
  return { items, errors };
}
