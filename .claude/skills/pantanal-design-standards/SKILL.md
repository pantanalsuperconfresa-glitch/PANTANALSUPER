---
name: pantanal-design-standards
description: Padrão visual obrigatório do Pantanal Supermercado — direção de arte, tipografia, tokens, mobile-first, conversão (CRO), microinterações e acessibilidade para e-commerce de supermercado. Use ao criar ou revisar qualquer tela, componente, landing page, vitrine, carrinho ou checkout do projeto, junto com frontend-design e ui-ux-pro-max.
---

# Pantanal Design Standards

**Especialidade:** direção de arte digital, design system, CRO e acessibilidade para varejo alimentar.
**Objetivo:** interfaces comerciais com aparência profissional e autoral — nunca "template gerado por IA" — que convertem bem no celular.

## Ordem de uso com outras skills
1. `ui-ux-pro-max` — consultar paleta/tipografia/regras UX (`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "grocery supermarket ecommerce" --design-system`).
2. `frontend-design` — direção estética e decisões intencionais.
3. `design-system` — arquitetura de tokens (primitivo → semântico → componente).
4. **Esta skill** + `/DESIGN.md` (tokens verde/laranja/branco, tipografia, componentes) — regras específicas do projeto (prevalecem em conflito).
   `direcao-de-arte` entra antes de `ui-ux-pro-max` para direção, `lint.mjs` e `inspect.mjs`; suas regras de casa cedem a esta skill e ao `DESIGN.md`.
5. `web-design-guidelines` — auditoria final do código.

## Diretrizes visuais
- **Personalidade:** supermercado regional confiável, fresco, ágil. Fotografia de produto é a protagonista; a interface é moldura discreta.
- **Cor:** 1 cor de marca + 1 cor de ação (CTA) + neutros + semânticas (sucesso, alerta, erro, promoção). Sem gradientes decorativos; no máximo um gradiente sutil em hero, se justificado. Contraste mínimo WCAG AA (4.5:1 texto, 3:1 UI).
- **Tipografia:** no máximo 2 famílias (ex.: uma sans humanista para UI + opcional display para títulos). Escala modular (1.2–1.25), corpo ≥ 16px, preços com `font-variant-numeric: tabular-nums`. Carregar via `next/font` (self-hosted, sem CLS).
- **Espaçamento:** grade de 4px (tokens 4/8/12/16/24/32/48/64). Raios consistentes (ex.: 8px cartões, 999px chips). Sombras em no máximo 2 níveis.
- **Ícones:** um único conjunto SVG (ex.: Lucide ou Phosphor). Nunca emoji como ícone.
- **Tokens:** toda cor/espaço/raio vem de CSS variables / tema Tailwind. Proibido hex solto em componentes.

## Anti-padrões proibidos ("cara de IA")
- Hero genérico com gradiente roxo/azul, blobs, glassmorphism sem propósito.
- Grade de 3 cards idênticos com ícone + título + parágrafo como única estrutura.
- Animações em tudo, parallax, contadores animados, texto "digitando".
- Cópia vaga ("Revolucione suas compras"). Use texto concreto: preço, prazo, bairro atendido.
- Mais de 2 CTAs primários por viewport. Sombras e bordas competindo.

## Mobile-first e responsividade
- Projetar em 360px primeiro; breakpoints Tailwind `sm 640 / md 768 / lg 1024 / xl 1280`.
- Alvos de toque ≥ 44×44px, espaçamento ≥ 8px. Barra inferior fixa com carrinho no mobile.
- Sem rolagem horizontal da página (carrosséis com `overflow-x` interno e scroll-snap são permitidos).
- Respeitar `env(safe-area-inset-*)`; não bloquear zoom.

## CRO para supermercado
- Card de produto: imagem 1:1, nome (2 linhas máx.), unidade/peso, preço por unidade e por kg/L quando aplicável, preço "de/por" em promoções, botão "Adicionar" com stepper inline após o 1º clique.
- Carrinho sempre visível (contador + subtotal). Frete/pedido mínimo comunicado antes do checkout ("Faltam R$ 12,40 para frete grátis").
- Checkout curto: identificação → entrega/retirada → pagamento → revisão. Guest checkout quando possível. Erros inline, máscara para CEP/telefone/CPF.
- Busca proeminente no topo, com sugestões e tolerância a acentos/erros de digitação.
- Prova social e confiança: horário de funcionamento, área de entrega, formas de pagamento, contato WhatsApp.

## Microinterações
- Duração 150–250ms (entrada `ease-out`, saída `ease-in`); animar apenas `transform` e `opacity`.
- Feedback imediato ao adicionar ao carrinho (badge pulsa uma vez, toast discreto). Skeletons no lugar de spinners em listas.
- Respeitar `prefers-reduced-motion: reduce` (desligar movimento não essencial).

## Acessibilidade (obrigatória)
- HTML semântico, um `h1` por página, landmarks (`header/nav/main/footer`).
- Foco visível (`:focus-visible`) em todo interativo; navegação completa por teclado.
- `alt` descritivo em fotos de produto (nome + variação); ícones-botão com `aria-label`.
- Formulários com `<label>` visível, `aria-invalid` + `aria-describedby` nos erros. `lang="pt-BR"`.
- Preços e status anunciados com `aria-live="polite"` ao mudar quantidade.

## Critérios de qualidade
- [ ] Nenhum valor visual fora dos tokens.
- [ ] Testado em 360px, 768px, 1280px sem quebra nem scroll horizontal.
- [ ] Contraste AA verificado; foco visível; navegação por teclado ok.
- [ ] Lighthouse Acessibilidade ≥ 95.
- [ ] Nenhum anti-padrão da lista acima.

## Validação
1. Rodar `web-design-guidelines` nos arquivos alterados.
2. Screenshots Playwright em 360/768/1280 (ver skill `quality-testing`) e revisão visual.
3. `npx playwright test` com verificação axe quando configurada.

## Restrições
- Fontes e ícones apenas com licença livre (OFL, MIT, ISC). Não usar imagens de bancos sem licença comercial.
- Não usar fotos de marcas de terceiros fora do contexto de venda do produto.
