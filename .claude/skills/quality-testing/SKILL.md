---
name: quality-testing
description: Estratégia de qualidade do Pantanal Supermercado — testes unitários (Vitest), componentes (Testing Library), end-to-end com Playwright (@playwright/test), testes de acessibilidade e visuais responsivos, debugging sistemático e checklist de code review. Use ao escrever ou corrigir testes, investigar bugs, validar uma feature antes do commit ou revisar código.
---

# Quality & Testing

**Especialidade:** webapp testing, E2E, testes automatizados, debugging, code review.
**Objetivo:** cada feature entregue com evidência de funcionamento e sem regressões.

Para scripts Playwright ad hoc contra um servidor local, use também `webapp-testing` (Anthropic).

## Pirâmide de testes
| Nível | Ferramenta | O quê |
|---|---|---|
| Unit | `vitest` | regras puras: frete, promoções, totais, normalização, validadores (CPF/CEP/GTIN) |
| Componente | `@testing-library/react` + `vitest` (jsdom) | estados de UI: stepper de quantidade, formulário de endereço |
| Banco | SQL/RPC em Supabase local ou branch | RLS por papel, `create_order`, transições de status |
| E2E | `@playwright/test` | fluxos críticos no navegador real |

## Fluxos E2E obrigatórios
1. Buscar produto → adicionar → alterar quantidade → carrinho com subtotal correto.
2. Checkout completo (entrega e retirada) → página de confirmação.
3. Pedido aparece no admin em tempo real → mudar status → cliente vê atualização.
4. Acesso negado: cliente em `/admin`, staff de loja A em pedido da loja B.
5. Produto por peso: incremento de 0,250 kg e preço estimado.

## Convenções Playwright
- Config em `playwright.config.ts`; testes em `tests/e2e/*.spec.ts`.
- Localizadores por acessibilidade: `getByRole`, `getByLabel`, `getByText`; `data-testid` só quando não houver alternativa.
- Sem `waitForTimeout` em testes; usar asserções web-first (`await expect(locator).toBeVisible()`).
- Projetos: `chromium` desktop + `Mobile Chrome` (Pixel) para validar mobile-first.
- Rodar com `--trace off` por padrão; `--trace on` apenas para depurar uma falha.
- No Claude Code Web o Chromium já está em `/opt/pw-browsers` — **não** executar `playwright install`.
- Acessibilidade automatizada: `@axe-core/playwright` (verificar com `npm view` antes de instalar).
- Screenshots de revisão visual em 360/768/1280 px.

```ts
import { test, expect } from '@playwright/test'
test('adiciona produto ao carrinho', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('searchbox', { name: /buscar/i }).fill('arroz')
  await page.getByRole('button', { name: /adicionar arroz/i }).first().click()
  await expect(page.getByRole('link', { name: /carrinho/i })).toContainText('1')
})
```

## Debugging sistemático
1. **Reproduzir** com passos mínimos (idealmente um teste que falha).
2. **Observar**: logs do servidor, console/network do navegador (Playwright `page.on('console')`), logs do Supabase (`get_logs`/`query_logs`), advisors.
3. **Hipótese única** → experimento → confirmar/descartar. Não mudar várias coisas ao mesmo tempo.
4. **Corrigir a causa raiz**, não o sintoma; adicionar teste de regressão.
5. Nunca desabilitar teste, RLS ou validação para "passar".

## Checklist de code review
- [ ] Correção: casos de borda (vazio, estoque zero, peso decimal, concorrência).
- [ ] Segurança: entrada validada, autorização no servidor, sem segredo exposto, RLS.
- [ ] Tipos estritos, sem `any`; erros tratados.
- [ ] UI: tokens, responsividade, acessibilidade, estados de loading/erro/vazio.
- [ ] Performance: sem waterfalls, imagens otimizadas, sem JS desnecessário no cliente.
- [ ] Testes cobrindo a mudança; nomes claros; sem código morto.
Use `/code-review` e `/security-review` para revisões automatizadas.

## Gate antes de commit
```bash
npx tsc --noEmit && npx eslint . && npx vitest run && npx playwright test --trace off
```
Relatar resultados fielmente: se algo falhou ou foi pulado, dizer explicitamente.
