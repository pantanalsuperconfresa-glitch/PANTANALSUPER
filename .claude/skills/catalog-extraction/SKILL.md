---
name: catalog-extraction
description: Extração autorizada de catálogo de produtos com Playwright — automação de navegador, coleta de dados e imagens de fontes com permissão, normalização (nomes, unidades, EAN, preços), otimização de imagens com sharp e importação no Supabase. Use ao importar produtos de fornecedores, planilhas, sistemas do próprio mercado ou sites cujo uso esteja autorizado.
---

# Catalog Extraction (autorizada)

**Especialidade:** Playwright, browser automation, web scraping autorizado, extração/otimização de imagens, normalização de dados.
**Objetivo:** popular e atualizar o catálogo com dados limpos, rastreáveis e legalmente utilizáveis.

## Pré-condições obrigatórias (não pular)
1. **Autorização documentada**: a fonte é do próprio Pantanal (ERP, PDV, planilha), de fornecedor que autorizou, ou tem termos/licença que permitem o uso. Registrar em `scripts/catalog/SOURCES.md` (fonte, quem autorizou, data, escopo).
2. Verificar `robots.txt` e Termos de Uso; respeitar proibições.
3. Preferir, nesta ordem: **exportação/API oficial → planilha/CSV → feed → scraping**.
4. Não coletar dados pessoais. Não burlar login, captcha, paywall ou bloqueios técnicos.

## Boas práticas de coleta (Playwright)
- Rodar com `@playwright/test`/`playwright` já instalado no ambiente (Chromium em `/opt/pw-browsers` no Claude Code Web — não rodar `playwright install`).
- User-Agent identificável e honesto; **rate limit** (≥ 1–2 s entre páginas, concorrência baixa); backoff em 429/5xx.
- Seletores robustos (`getByRole`, `data-*`, JSON-LD `script[type="application/ld+json"]` com `Product`) em vez de classes CSS frágeis.
- Cache local das páginas brutas (`.cache/catalog/`, fora do Git) para reprocessar sem novas requisições.
- Saída intermediária em JSONL com `source_url` e `fetched_at` por registro.

```ts
import { chromium } from 'playwright'
const browser = await chromium.launch()
const page = await browser.newPage({ userAgent: 'PantanalCatalogBot/1.0 (+contato do mercado)' })
await page.goto(url, { waitUntil: 'domcontentloaded' })
const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
// parse Product: name, gtin13, brand, image, offers.price
await page.waitForTimeout(1500) // rate limit
await browser.close()
```

## Normalização
- **Nome:** trim, espaços únicos, capitalização consistente ("Arroz Branco Tipo 1 Camil 5kg"), remover marketing.
- **Conteúdo líquido:** extrair número + unidade com regex (`/(\d+(?:[.,]\d+)?)\s?(kg|g|l|ml|un)\b/i`), converter vírgula decimal, padronizar para `g/kg/ml/l/un`.
- **EAN/GTIN:** só dígitos, validar dígito verificador (GTIN-8/12/13/14); é a chave de deduplicação preferencial.
- **Preço:** converter "R$ 1.234,56" → `123456` centavos. Preço de fontes externas é referência; preço de venda vem do sistema do mercado.
- **Categoria:** mapear para a taxonomia interna via tabela de-para; itens sem mapeamento vão para fila de revisão.
- Validar cada registro com Zod; rejeitados vão para `rejects.jsonl` com motivo.

## Imagens
- Baixar apenas imagens com direito de uso (próprias, do fabricante com autorização, ou licenciadas).
- Processar com `sharp`: recorte/contain em quadrado 1:1 com fundo branco, 1200px máx., WebP (q≈80) e AVIF; remover metadados EXIF.
- Nome por EAN/slug (`7891234567890-1.webp`); upload para bucket do Supabase Storage `product-images`; gravar `alt` descritivo.
- Detectar duplicadas por hash; rejeitar imagens < 400px.

## Importação
- Upsert idempotente por `ean` (ou `sku`) via script com service role **executado localmente/servidor**, nunca no browser.
- Modo `--dry-run` obrigatório primeiro, com relatório (novos, atualizados, rejeitados).
- Mudanças em produção somente após aprovação do usuário.

## Critérios de qualidade
- [ ] Fonte registrada e autorizada.
- [ ] ≥ 98% dos registros válidos no Zod; rejeitados com motivo.
- [ ] Imagens 1:1, WebP/AVIF, < 150 KB típico.
- [ ] Importação reexecutável sem duplicar.

## Restrições
- Proibido: contornar proteção anti-bot, coletar de concorrentes sem autorização, usar marcas/fotos sem direito, sobrecarregar servidores, armazenar dados pessoais.
