import { z } from 'zod';
import { SEGMENTS } from '@/lib/domain/labels';

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Cor no formato #RRGGBB');
const optionalText = (max: number) => z.string().trim().max(max).optional().transform((v) => (v ? v : null));

export const clientSchema = z.object({
  name: z.string().trim().min(2, 'Informe o nome da empresa').max(120),
  segment: z.enum(SEGMENTS),
  status: z.enum(['ativo', 'pausado', 'arquivado']).default('ativo'),
  managed_by_panda: z.coerce.boolean().default(false),
  palette: z.array(z.object({ name: z.string().trim().max(40).optional(), hex })).max(8).default([]),
  typography_display: optionalText(80),
  typography_text: optionalText(80),
  products_services: optionalText(4000),
  target_audience: optionalText(2000),
  address: optionalText(300),
  opening_hours: optionalText(500),
  instagram: optionalText(120),
  facebook: optionalText(200),
  whatsapp: optionalText(40),
  website: optionalText(200),
  creative_preferences: optionalText(3000),
  creative_restrictions: optionalText(3000),
  notes: optionalText(3000),
});
export type ClientInput = z.infer<typeof clientSchema>;

export const slugify = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'cliente';

/** Lê o formulário de cliente (paleta enviada como palette_hex[] e palette_name[]). */
export function readClientForm(fd: FormData) {
  const hexes = fd.getAll('palette_hex').map(String);
  const names = fd.getAll('palette_name').map(String);
  const palette = hexes.map((h, i) => ({ hex: h.trim(), name: names[i]?.trim() || undefined })).filter((p) => p.hex);
  const get = (k: string) => (fd.get(k) === null ? undefined : String(fd.get(k)));
  return clientSchema.safeParse({
    name: get('name'), segment: get('segment'), status: get('status') ?? 'ativo', managed_by_panda: fd.get('managed_by_panda') === 'on',
    palette, typography_display: get('typography_display'), typography_text: get('typography_text'),
    products_services: get('products_services'), target_audience: get('target_audience'), address: get('address'), opening_hours: get('opening_hours'),
    instagram: get('instagram'), facebook: get('facebook'), whatsapp: get('whatsapp'), website: get('website'),
    creative_preferences: get('creative_preferences'), creative_restrictions: get('creative_restrictions'), notes: get('notes'),
  });
}

export function toClientRow(v: ClientInput) {
  return {
    name: v.name, segment: v.segment, status: v.status, managed_by_panda: v.managed_by_panda, palette: v.palette,
    typography: { display: v.typography_display, text: v.typography_text },
    products_services: v.products_services, target_audience: v.target_audience, address: v.address, opening_hours: v.opening_hours,
    social_links: { instagram: v.instagram, facebook: v.facebook, whatsapp: v.whatsapp, website: v.website },
    creative_preferences: v.creative_preferences, creative_restrictions: v.creative_restrictions, notes: v.notes,
  };
}
