---
name: performance-seo
description: SEO técnico e performance web para o e-commerce Pantanal Supermercado — Core Web Vitals (LCP, INP, CLS), otimização de imagens, fontes, bundle e cache no Next.js, metadata, sitemap, dados estruturados (Product, LocalBusiness/GroceryStore) e SEO local. Use ao criar páginas públicas, otimizar velocidade ou revisar indexação.
---

# Performance & Technical SEO

**Especialidade:** Core Web Vitals, performance, otimização de imagens, SEO técnico e local.
**Objetivo:** páginas rápidas em celulares intermediários com 4G e bem indexadas para buscas locais ("supermercado em <cidade>", "entrega de mercado").

Complementa `vercel-react-best-practices` (regras de React/Next) — esta skill define metas e SEO.

## Metas (p75, mobile)
| Métrica | Meta |
|---|---|
| LCP | ≤ 2,5 s |
| INP | ≤ 200 ms |
| CLS | ≤ 0,1 |
| TTFB | ≤ 0,8 s |
| JS inicial (rota de vitrine) | ≤ ~170 KB gzip |
| Lighthouse Performance / SEO | ≥ 90 / 100 |

## Performance — práticas
- **Imagens:** sempre `next/image` com `width/height` ou `fill` + `sizes` correto; `priority`/`fetchPriority="high"` só na imagem LCP; formatos AVIF/WebP; placeholders com cor/blur leve; lazy por padrão abaixo da dobra.
- **Fontes:** `next/font` (self-host, `display: swap`, subset `latin`), máximo 2 famílias/4 pesos.
- **Renderização:** catálogo com cache/ISR (`revalidate` ou tags revalidadas no update de produto); carrinho e checkout dinâmicos; streaming com `Suspense` para blocos lentos.
- **JS:** Server Components por padrão; `dynamic()` para componentes pesados (mapas, editores); evitar bibliotecas grandes no cliente; scripts de terceiros com `next/script` `strategy="lazyOnload"`.
- **Listas grandes:** paginação/infinite scroll com cursor; virtualização no admin quando > 200 linhas.
- **Banco:** índices para filtros e busca; selecionar só colunas necessárias; evitar N+1 (joins/RPC).
- **INP:** handlers leves, `useTransition` para atualizações não urgentes, debounce na busca (≈250 ms).

## SEO técnico
- `generateMetadata` por página: `title` único (≤ 60), `description` (≤ 155), `alternates.canonical`, Open Graph com imagem.
- `app/sitemap.ts` (categorias e produtos ativos) e `app/robots.ts` (bloquear `/admin`, `/carrinho`, `/checkout`, `/conta`, parâmetros de busca interna).
- URLs limpas e estáveis: `/categoria/hortifruti`, `/produto/arroz-camil-tipo-1-5kg`.
- Filtros facetados: canonical para a categoria base; `noindex` em combinações sem valor de busca.
- Dados estruturados JSON-LD: `GroceryStore` (nome, endereço, telefone, horário, área atendida) na home/loja; `Product` + `Offer` (preço BRL, disponibilidade) no produto; `BreadcrumbList` nas categorias.
- HTML semântico, um `h1`, `lang="pt-BR"`, 404 real para produtos inexistentes, 301 para slugs alterados.
- SEO local: página por loja com NAP consistente (nome, endereço, telefone) igual ao Google Business Profile.

## Validação
```bash
npm run build                      # verificar tamanho das rotas
npx lighthouse http://localhost:3000 --preset=desktop --chrome-flags="--headless --no-sandbox"   # se disponível
```
- Medir mobile com throttling (Lighthouse/PageSpeed Insights gratuito).
- Validar JSON-LD no Rich Results Test (gratuito).
- Playwright: verificar ausência de layout shift em cards (dimensões reservadas) e meta tags presentes.

## Critérios de qualidade
- [ ] Metas acima atingidas nas páginas home, categoria, produto.
- [ ] Sitemap, robots, canonical e JSON-LD válidos.
- [ ] Nenhuma imagem sem dimensões; nenhuma fonte causando CLS.

## Restrições
- Nada de cloaking, texto oculto ou conteúdo duplicado gerado em massa.
- Ferramentas de terceiros pagas (CDN de imagem, monitoramento) só com autorização.
