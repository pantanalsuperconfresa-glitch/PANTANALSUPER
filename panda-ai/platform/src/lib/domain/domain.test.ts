import { describe, expect, it } from 'vitest';
import { parsePriceToCents, formatCents } from './money';
import { parseOfferList } from './offer-list';
import { getRange, parseISODate, toISODate } from './calendar';

describe('parsePriceToCents', () => {
  it.each([
    ['12,99', 1299], ['R$ 1.234,56', 123456], ['7', 700], ['3.49', 349], ['1.000', 100000], ['0,99', 99],
  ])('%s → %i', (input, cents) => expect(parsePriceToCents(input)).toBe(cents));
  it.each(['', 'abc', '12,9', '1,234', '12.5', '--'])('rejeita "%s"', (input) => expect(parsePriceToCents(input)).toBeNull());
  it('formata em pt-BR', () => expect(formatCents(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56'));
});

describe('parseOfferList', () => {
  it('lê itens válidos e aponta linhas inválidas sem completar dados', () => {
    const { items, errors } = parseOfferList('Arroz 5kg ; 24,90\nPicanha ; 69,90 ; kg\nFeijão ; barato\nLeite ; 4,99 ; litro\n\nSó texto');
    expect(items).toEqual([
      { name: 'Arroz 5kg', price_cents: 2490, unit: 'un' },
      { name: 'Picanha', price_cents: 6990, unit: 'kg' },
    ]);
    expect(errors.map((e) => e.line)).toEqual([3, 4, 6]);
  });
});

describe('calendário', () => {
  it('grade mensal começa na segunda e cobre o mês', () => {
    const r = getRange('mes', parseISODate('2026-11-15', new Date()));
    expect(toISODate(r.days[0]!)).toBe('2026-10-26');
    expect(r.days.length % 7).toBe(0);
    expect(toISODate(r.next)).toBe('2026-12-01');
  });
  it('semana de segunda a domingo', () => {
    const r = getRange('semana', parseISODate('2026-11-28', new Date()));
    expect(r.days.map(toISODate)).toEqual(['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']);
  });
  it('data inválida cai no padrão', () => expect(toISODate(parseISODate('2026-13-99', new Date('2026-01-02T10:00:00Z')))).toBe('2026-01-02'));
});
