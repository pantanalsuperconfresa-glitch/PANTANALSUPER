---
name: nextjs-fullstack-architecture
description: Arquitetura full-stack do Pantanal Supermercado com Next.js (App Router), React, TypeScript estrito, Tailwind CSS, Supabase e Zod — estrutura de pastas, arquitetura de componentes, Server Actions, Route Handlers/APIs, clean code. Use ao criar o projeto, novas rotas, componentes, APIs, ou ao refatorar código da aplicação.
---

# Next.js Full-stack Architecture

**Especialidade:** arquitetura de software, React/Next.js, TypeScript, Tailwind, componentização, APIs, clean code.
**Objetivo:** base escalável, tipada e segura que suporte loja, painel administrativo e integrações.

> Antes de usar qualquer API de framework, consulte a documentação atual via **Context7** (`/vercel/next.js`, `/supabase/supabase`, `/tailwindlabs/tailwindcss.com`, `/colinhacks/zod`). Versões mudam: ex. no Next.js 16 `middleware.ts` virou `proxy.ts` (export `proxy`).

## Stack de referência (verificar versão com `npm view <pacote> version` antes de instalar)
| Camada | Pacote |
|---|---|
| Framework | `next`, `react`, `react-dom` |
| Linguagem | `typescript` (`strict: true`, `noUncheckedIndexedAccess: true`) |
| Estilo | `tailwindcss` v4 (`@tailwindcss/postcss`), tokens via `@theme` |
| Dados/Auth | `@supabase/supabase-js`, `@supabase/ssr` |
| Validação | `zod` |
| Testes | `vitest`, `@testing-library/react`, `@playwright/test` |
| Qualidade | `eslint` (config do Next), `prettier` |

Não adicionar dependências sem necessidade clara; preferir a plataforma (Web APIs, `next/image`, `next/font`, Server Actions).

## Estrutura de pastas
```
src/
  app/
    (store)/            # vitrine pública: home, [loja]/categoria, produto, carrinho, checkout
    (account)/          # área do cliente: pedidos, endereços
    admin/              # painel (protegido por papel)
    api/                # Route Handlers: webhooks, integrações externas, impressão
    layout.tsx, globals.css
  components/
    ui/                 # primitivos sem regra de negócio (Button, Input, Sheet)
    store/ admin/       # compostos por domínio
  features/<dominio>/   # catalog, cart, checkout, orders, inventory
    actions.ts          # Server Actions ('use server')
    queries.ts          # leitura no servidor
    schemas.ts          # Zod
    types.ts
  lib/
    supabase/ server.ts client.ts admin.ts(service role, só servidor)
    utils/ money.ts, format.ts
  proxy.ts              # refresh de sessão Supabase + proteção de rotas
supabase/migrations/    # SQL versionado
tests/e2e/              # Playwright
```

## Regras de arquitetura
1. **Server Components por padrão.** `'use client'` só onde há estado/efeito/evento; manter ilhas clientes pequenas e folhas da árvore.
2. **Mutação = Server Action ou Route Handler**, sempre: autenticar → autorizar → validar com Zod → executar → `revalidatePath/revalidateTag`.
3. **Fronteira de servidor:** código com `SUPABASE_SERVICE_ROLE_KEY` importa `'server-only'` e nunca é importado por client components.
4. **Dinheiro em centavos (`integer`)**; formatar com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`. Nunca `float` para preço.
5. **Tipos do banco gerados** (`supabase gen types typescript` ou MCP `generate_typescript_types`) em `src/lib/supabase/database.types.ts`; não escrever tipos de tabela à mão.
6. **Composição > props booleanas** (ver `vercel-composition-patterns`). Componentes com uma responsabilidade; arquivos < ~250 linhas.
7. **Erros:** `error.tsx`/`not-found.tsx` por segmento; Server Actions retornam `{ ok: true, data } | { ok: false, error }` tipado, sem vazar mensagens internas.
8. **Performance:** seguir `vercel-react-best-practices` (eliminar waterfalls com `Promise.all`, `Suspense` com streaming, evitar barrel imports).

## Exemplo — Server Action
```ts
'use server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const AddToCart = z.object({ productId: z.string().uuid(), qty: z.number().int().min(1).max(99) })

export async function addToCart(input: unknown) {
  const parsed = AddToCart.safeParse(input)
  if (!parsed.success) return { ok: false as const, error: 'Dados inválidos' }
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, error: 'Faça login' }
  const { error } = await supabase.rpc('cart_add_item', { p_product_id: parsed.data.productId, p_qty: parsed.data.qty })
  if (error) return { ok: false as const, error: 'Não foi possível adicionar' }
  revalidatePath('/carrinho')
  return { ok: true as const }
}
```

## APIs (Route Handlers)
- Usar para webhooks (pagamento), integrações (impressora, ERP) e consumo externo.
- Validar assinatura/segredo de webhooks; idempotência por `event_id`.
- Respostas JSON consistentes `{ data } | { error: { code, message } }`, status HTTP corretos, rate limit em endpoints públicos sensíveis.

## Clean code
- Nomes em inglês no código, textos de UI em pt-BR (centralizados para futura i18n).
- Funções puras para regra de negócio (cálculo de frete, promoções) com testes unitários.
- Sem `any`; sem código morto; comentários explicam o *porquê*.

## Critérios de qualidade / validação
```bash
npx tsc --noEmit
npx eslint .
npx vitest run
npx playwright test --trace off
npm run build
```
Todos devem passar antes de commit. Revisar com `/code-review` em mudanças relevantes.

## Restrições de segurança
- Variáveis `NEXT_PUBLIC_*` são públicas: apenas URL e publishable/anon key do Supabase.
- `.env*.local` no `.gitignore`; manter `.env.example` sem valores reais.
