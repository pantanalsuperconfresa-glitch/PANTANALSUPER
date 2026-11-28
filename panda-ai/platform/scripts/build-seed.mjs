// Gera supabase/seed.sql a partir dos arquivos de pesquisa já produzidos (não repete pesquisas).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ci = join(here, '..', '..', 'creative-intelligence');
const refs = JSON.parse(readFileSync(join(ci, 'VISUAL_REFERENCE_CATALOG.json'), 'utf8'));
const tpls = JSON.parse(readFileSync(join(ci, 'TEMPLATE_CATALOG.json'), 'utf8'));

const q = (v) => (v === null || v === undefined ? 'null' : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => (a && a.length ? `array[${a.map(q).join(', ')}]::text[]` : `'{}'::text[]`);
const js = (o) => `${q(JSON.stringify(o ?? {}))}::jsonb`;
const cls = (c) => (c.startsWith('Premium') ? 'premium' : c.startsWith('Reprovado') ? 'reprovado' : 'profissional');

const lines = ['-- Gerado por scripts/build-seed.mjs — não editar à mão.', 'begin;'];

for (const s of refs.method.designi_queries) {
  lines.push(`insert into public.research_queries (platform, query, segment, results_reported, executed_at, notes) values ('Designi', ${q(s.query)}, 'supermercado', ${q(s.results_reported_by_site)}, '${refs.collected_at}', 'Etapa 02') on conflict (platform, query) do nothing;`);
}

const all = [
  ...refs.references.map((r) => ({ ...r, selected: true })),
  ...refs.screened_not_selected.map((r, i) => ({ ...r, code: `TRI-SUP-${String(i + 1).padStart(3, '0')}`, selected: false })),
];
for (const r of all) {
  const analysis = r.selected
    ? { ...r.analysis, automation: r.automation_compatibility, scores: r.technical_evaluation.scores_0_10 }
    : { screening_reason: r.reason };
  lines.push(`insert into public.creative_references (code, name, platform, original_url, external_id, author, preview_url, preview_policy, segment, categories, aspect, classification, score, analysis, reusable_elements, license_label, license_notes, approval_status, collected_at) values (${[
    q(r.code), q(r.name), q(r.platform), q(r.original_link), q(r.designi_id), q(r.author), q(r.thumbnail?.url), q(r.thumbnail?.policy),
    q('supermercado'), arr(r.categories ?? [r.search_category]), q(r.format?.aspect), `'${cls(r.classification)}'`,
    r.technical_evaluation ? r.technical_evaluation.average_applicable : 'null', js(analysis), arr(r.reusable_original_elements ?? []),
    q(r.license?.designi_label), q(r.license?.panda_use), r.selected ? `'pendente'` : `'rejeitada'`, `'${refs.collected_at}'`,
  ].join(', ')}) on conflict (original_url) do nothing;`);
}

const kindMap = { STORY_9X16: 'story', FEED_4X5: 'feed', SQUARE_1X1: 'feed', BANNER_3X1: 'elemento', PRINT_A4: 'encarte' };
for (const t of tpls.templates) {
  const kind = t.archetype === 'GRID_ENCARTE' ? 'encarte' : kindMap[t.format.primary] ?? 'feed';
  lines.push(`insert into public.templates (client_id, code, name, kind, segment, format, status, source, spec) values (null, ${q(t.id)}, ${q(t.name)}, '${kind}', ${q(t.segment)}, ${q(t.format.primary)}, 'rascunho', 'especificacao_gerada', ${js({ objective: t.objective, archetype: t.archetype, composition: t.composition, psd_layers: t.psd_layers.map((l) => l.name), quality_criteria: t.quality_criteria })}) on conflict (code) do nothing;`);
}
lines.push('commit;');
writeFileSync(join(here, '..', 'supabase', 'seed.sql'), lines.join('\n') + '\n');
// Cópia das referências selecionadas para a pré-visualização de layout (dados reais do catálogo).
writeFileSync(join(here, '..', 'src', 'dev', 'references.generated.json'), JSON.stringify({ references: refs.references }, null, 1));
console.log(`seed.sql: ${all.length} referências, ${refs.method.designi_queries.length} pesquisas, ${tpls.templates.length} especificações`);
