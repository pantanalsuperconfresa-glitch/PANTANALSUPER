# CLAUDE.md — Pantanal Supermercado

Diretrizes permanentes para qualquer agente ou desenvolvedor que trabalhe neste repositório.

## Projeto
E-commerce do **Pantanal Supermercado** (Confresa‑MT — localização a confirmar): loja virtual multi‑loja de supermercado, painel administrativo, gestão de catálogo/estoque/pedidos, notificações em tempo real e impressão térmica de pedidos.
Status: **ambiente preparado; aplicação ainda não iniciada.**

## Stack definida
Next.js (App Router) · React · TypeScript estrito · Tailwind CSS v4 · Supabase (Postgres 17, Auth, Storage, Realtime) · Zod · Vitest · Playwright.
Antes de usar uma API de biblioteca, **consulte o Context7** (`/vercel/next.js`, `/supabase/supabase`, etc.) — não confie em memória. Exemplo: no Next.js 16 `middleware.ts` passou a ser `proxy.ts`.
Antes de instalar um pacote, confirme que ele existe com `npm view <pacote> version`. Nunca invente nomes de pacotes.

## Skills do projeto (`.claude/skills/`)
Consulte `.claude/skills/README.md` para o inventário completo. Mapa rápido:
| Tarefa | Skills |
|---|---|
| UI, telas, componentes | `pantanal-design-standards` + `DESIGN.md` → `direcao-de-arte` → `ui-ux-pro-max` → `frontend-design` → `design-system` → auditoria `web-design-guidelines` |
| Código React/Next | `nextjs-fullstack-architecture`, `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions` |
| Domínio e-commerce | `grocery-ecommerce-architecture` |
| Banco e segurança | `supabase`, `supabase-postgres-best-practices`, `supabase-security-lgpd`, `banco-de-dados`* |
| APIs/backend | `nextjs-fullstack-architecture`, `backend`* |
| Catálogo/importação | `catalog-extraction` |
| Pedidos em tempo real/impressora | `escpos-order-printing` |
| Velocidade e SEO | `performance-seo`, `seo-google`* |
| Testes, debug, review | `quality-testing`, `webapp-testing` |
| Git/PR/CI | `github-workflow` |
| Textos de interface | `writing-guidelines` (escrever a UI em pt-BR) |
| Criar novas skills / MCP | `skill-creator`, `mcp-builder` |
Em conflito, as skills `pantanal-*`/personalizadas e este arquivo prevalecem sobre as genéricas.
\* Skills do Profitize Build fora do Git (licença): reinstalar em sessão nova conforme `.claude/skills/README.md`. Nunca consumir cópias do Profitize (`pegar_prompt`/`pegar_secoes` com `confirmar: true`) sem autorização expressa.

## Arquitetura (resumo — detalhes em `nextjs-fullstack-architecture`)
- `src/app` (rotas), `src/features/<domínio>` (actions, queries, schemas, types), `src/components/ui` (primitivos), `src/lib` (supabase, utils), `supabase/migrations`, `tests/e2e`.
- Server Components por padrão; `'use client'` apenas em ilhas interativas.
- Mutação: autenticar → autorizar → validar (Zod) → executar → revalidar.
- Dinheiro sempre em **centavos (integer)**. Pedidos guardam snapshot de nome/preço.
- Totais, frete, estoque e promoções **sempre recalculados no servidor**.

## Segurança (inegociável)
- RLS habilitado em **todas** as tabelas do schema `public`; policies por operação; rodar advisors do Supabase após cada migration.
- `SUPABASE_SERVICE_ROLE_KEY` só no servidor (`server-only`); nunca no cliente, nunca no Git.
- Papéis de acesso em tabela (`profiles`/`user_store_roles`), nunca em `user_metadata`.
- Validar toda entrada com Zod no servidor. Webhooks com assinatura e idempotência.
- LGPD: minimização, consentimento separado para marketing, exportação/exclusão de dados pelo titular, política de privacidade.
- Nunca commitar `.env*`, tokens, senhas ou chaves. Use `.env.example` sem valores.
- Alterações no projeto Supabase de produção (`pantanalsuperconfresa`) só com aprovação explícita do usuário; preferir branch/dev.

## Padrão visual (resumo — detalhes em `pantanal-design-standards` e `DESIGN.md`)
Cores institucionais: **verde** (marca/navegação), **laranja** (só ação de compra, texto escuro sobre ele) e **branco** (fundo). Tokens e regras em `DESIGN.md`.
**Evitar:** aparência genérica de IA, excesso de gradientes, animações desnecessárias, cards repetitivos, tipografia inadequada, poluição visual, quebras de responsividade.
**Priorizar:** hierarquia refinada, no máx. 2 famílias tipográficas, grade de 4px, tokens (sem hex solto), mobile‑first (360px), alvos ≥ 44px, contraste AA, foco visível, `prefers-reduced-motion`, fotografia de produto como protagonista, CTAs claros e checkout curto.

## Qualidade
Gate antes de commit (quando o app existir):
```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npx playwright test --trace off
```
- Fluxos críticos cobertos por E2E (busca → carrinho → checkout → admin).
- Metas mobile: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1; Lighthouse A11y ≥ 95, SEO 100.
- Relatar resultados de testes com fidelidade; nunca desabilitar testes/RLS para passar.

## Ambiente Claude Code Web
- Chromium e Playwright pré‑instalados (`/opt/pw-browsers`): **não** rodar `playwright install` aqui.
- Contêiner efêmero: commitar e fazer push do que deve ser mantido.
- Integrações MCP disponíveis: GitHub, Supabase, Context7, Frontend Design.

## Restrições financeiras
Não contratar serviços pagos, não ativar assinaturas, não usar APIs pagas sem autorização expressa. Priorizar ferramentas gratuitas/open source respeitando licenças.

## Convenções
- Código e identificadores em inglês; textos de UI, commits e documentação em português.
- Conventional Commits (`feat(carrinho): ...`). Não criar PR/merge sem pedido explícito.
