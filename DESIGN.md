# DESIGN.md — Pantanal Supermercado

> A gôndola bem iluminada: o produto em primeiro plano, a tipografia firme e compacta, o verde que assina a marca e um laranja só para a ação de comprar.

Referência de refinamento: o "Estilo Apple" do Profitize Build (galeria branca, produto no centro, um único acento de ação, faixas alternadas sem sombra). Aqui ele vira a linguagem de um **supermercado regional**: a página continua comercial, densa quando precisa ser (vitrines, listas, carrinho), mas organizada com o rigor de uma galeria. O verde, o laranja e o branco institucionais são mantidos.

Este arquivo vale para todas as telas (loja, conta, checkout e painel admin). Em conflito: `CLAUDE.md` → `pantanal-design-standards` → este arquivo → skills genéricas (`direcao-de-arte`, `frontend-design`, `ui-ux-pro-max`).

> **Cores provisórias.** Os hex abaixo são uma proposta com contraste verificado. Quando chegarem o logotipo e o manual da marca, ajuste os valores primitivos e mantenha os nomes dos tokens e as regras de uso.

## 1. Princípios

1. **O produto é o protagonista.** Foto real, recortada ou em fundo neutro, grande, com respiro. A interface é a moldura.
2. **Uma cor de ação.** O laranja aparece apenas onde a pessoa compra ou avança (Adicionar, Finalizar pedido, Continuar). Todo o resto é verde de marca, preto e cinzas.
3. **O verde assina, não grita.** Cabeçalho, links, estados selecionados, ícones ativos e selos de marca. Nunca em grandes fundos chapados atrás de foto de produto.
4. **Seções separadas por fundo, não por caixas.** Branco e névoa alternados; sem cards empilhados dentro de cards.
5. **Densidade honesta.** Supermercado vende muitos itens: grades compactas e legíveis valem mais que vitrines vazias de "luxo".
6. **Fatos no lugar de adjetivos.** Preço, unidade, preço por kg/L, prazo de entrega, bairro atendido e horário. Nada de "Revolucione suas compras".

## 2. Cores (tokens)

### Primitivos

| Token | Hex | Observação |
|---|---|---|
| `--green-800` | `#0a5c32` | Verde profundo (hover/pressionado) |
| `--green-700` | `#0b6b3a` | **Verde institucional** — 6,61:1 sobre branco |
| `--green-50` | `#e8f3ec` | Verde muito claro (seleção, faixa de marca) |
| `--orange-500` | `#ef7d00` | **Laranja institucional** — fundo do CTA |
| `--orange-600` | `#e8730c` | Hover do CTA |
| `--orange-700` | `#b84d00` | Laranja para **texto** (preço promocional) — 5,12:1 sobre branco |
| `--orange-50` | `#fff1e3` | Fundo de selo de oferta |
| `--white` | `#ffffff` | **Branco institucional** — fundo principal |
| `--mist` | `#f5f6f3` | Névoa: faixas alternadas, rodapé, fundo de foto |
| `--ink` | `#1a1d1a` | Texto principal |
| `--ink-muted` | `#5c635d` | Texto secundário — 6,18:1 sobre branco |
| `--line` | `#d9ddd6` | Fio de 1 px (divisórias, contorno de campo) |
| `--red-700` | `#b42318` | Erro — 6,57:1 |
| `--amber-700` | `#a15c07` | Alerta / estoque baixo — 5,19:1 |

### Semânticos (os componentes só usam estes)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `--white` | Fundo da página |
| `--bg-alt` | `--mist` | Faixas alternadas, rodapé, área de foto |
| `--text` / `--text-muted` | `--ink` / `--ink-muted` | Textos |
| `--brand` | `--green-700` | Logo, cabeçalho, links, ícone ativo, aba selecionada |
| `--brand-strong` | `--green-800` | Hover/pressionado de elementos de marca |
| `--brand-subtle` | `--green-50` | Fundo de item selecionado, filtro ativo |
| `--action` | `--orange-500` | Fundo do botão principal |
| `--action-hover` | `--orange-600` | Hover do botão principal |
| `--on-action` | `--ink` | **Texto sobre laranja: sempre escuro** (6,16:1). Texto branco sobre `--orange-500` é proibido (2,76:1, reprova AA) |
| `--price-promo` | `--orange-700` | Preço "por" em promoções |
| `--promo-subtle` | `--orange-50` | Fundo do selo "Oferta" |
| `--success` | `--green-700` | Confirmações (o mesmo verde da marca) |
| `--danger` / `--warning` | `--red-700` / `--amber-700` | Erros e alertas |
| `--border` | `--line` | Divisórias e campos |
| `--focus` | `--green-700` | Anel de foco de 2 px com 2 px de afastamento |

**Proibido:** hex solto em componente, gradiente decorativo, segunda cor de destaque, violeta/azul "de IA", fundo laranja em áreas grandes.

**Modo escuro:** fora do escopo da loja na v1. O painel admin pode ganhar tema escuro depois, derivado destes tokens.

## 3. Tipografia

Uma família: **Inter** (OFL), via `next/font/google` (self-hosted, `display: swap`, subconjunto `latin`). Opcional, só se a direção de arte justificar: uma segunda família de display para títulos de campanha (máx. 2 famílias no total).

| Uso | Peso | Tamanho (mobile → desktop) | Entrelinha | Espaçamento entre letras |
|---|---|---|---|---|
| Título de campanha (hero) | 700 | `clamp(32px, 5vw, 56px)` | 1.05 | -0.02em |
| Título de página (h1) | 700 | 28 → 40 px | 1.1 | -0.015em |
| Título de seção (h2) | 600 | 22 → 28 px | 1.2 | -0.01em |
| Subtítulo / nome de categoria | 600 | 18 → 20 px | 1.3 | 0 |
| Corpo | 400 | 16 → 17 px | 1.5 | 0 |
| Nome do produto no card | 500 | 15 → 16 px | 1.35 (máx. 2 linhas) | 0 |
| Preço | 700 | 18 → 20 px | 1.1 | `tabular-nums` |
| Legenda / unidade / preço por kg | 400 | 13 px | 1.4 | 0 |

- Títulos curtos (até 2 linhas), em `--text`, com as letras levemente aproximadas, como no estilo de referência.
- Preço sempre `font-variant-numeric: tabular-nums`, com "R$" menor (0,75em) e centavos alinhados.
- Corpo com no mínimo 16 px. Nada de rótulos em maiúsculas espaçadas acima dos títulos (eyebrow) nem de fonte monoespaçada decorativa.

## 4. Espaço, grade e forma

- **Grade de 4 px.** Tokens: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- **Gutter lateral:** 16 px (360–767), 24 px (768–1279), 32 px (≥ 1280). Largura máxima do conteúdo: 1280 px.
- **Ritmo de seção:** 48 px no mobile, 64–96 px no desktop, entre faixas de fundo diferentes.
- **Grade de produtos:** 2 colunas (360), 3 (640), 4 (1024), 5–6 (1280+). Espaçamento de 12–16 px.
- **Raios (contidos de propósito):**
  - `--radius-sm` 4 px: campos, chips de filtro, selos;
  - `--radius-md` 8 px: área da foto do produto e banners;
  - `--radius-pill` 999 px: só o botão principal, o stepper de quantidade e o contador do carrinho.
  - Nada de cartões com cantos de 16–24 px e sombra.
- **Sombras:** nenhuma em repouso. Só em elementos que flutuam sobre a página (menu suspenso, gaveta do carrinho, barra inferior fixa, toast): um único nível, `0 8px 24px rgb(26 29 26 / 0.12)`.
- **Fios:** 1 px `--border` só onde organizam informação (linhas de tabela, itens do carrinho, resumo do pedido, campos). Não usar como enfeite.

## 5. Componentes-chave

**Botão principal (ação):** fundo `--action`, texto `--on-action` peso 600, pílula, altura 48 px (mín. 44), padding horizontal 24 px. Um por bloco de decisão. Hover `--action-hover`; foco com anel `--focus`; desabilitado com 40% de opacidade e `aria-disabled`.

**Botão secundário:** fundo transparente, texto `--brand`, contorno de 1 px `--brand`, raio 4 px. **Terciário:** link em `--brand` com sublinhado no hover.

**Card de produto (sem caixa):**
- foto 1:1 sobre `--bg-alt`, com raio 8 px e o produto centralizado com respiro;
- selo "Oferta" (`--promo-subtle` + `--price-promo`) no canto, quando houver;
- nome (2 linhas no máximo);
- peso ou unidade em legenda;
- preço "de" riscado em `--text-muted` e preço "por" em `--price-promo`, ou preço normal em `--text`;
- preço por kg/L em legenda;
- botão "Adicionar" que vira stepper (− 1 +) depois do primeiro toque.

Sem borda, sem sombra, sem fundo branco sobre névoa.

**Cabeçalho:**
- linha 1: logo, seletor de unidade/loja ("Entregar em: [bairro] · Loja [nome]"), conta e carrinho com contador e subtotal;
- linha 2: busca em largura total (com sugestões) e categorias.

No mobile, a busca fica fixa no topo e o carrinho vai para uma barra inferior fixa com o subtotal.

**Seletor de loja (multiunidade):** sempre visível no cabeçalho; troca o catálogo, o estoque e o frete. Antes de trocar, se o carrinho tiver itens indisponíveis na nova loja, mostra um aviso.

**Faixa de frete:** "Faltam R$ [x] para frete grátis" com barra de progresso fina em `--brand`.

**Campos:** fundo `--bg`, contorno 1 px `--border`, raio 4 px, altura 48 px, rótulo visível acima, erro inline em `--danger` com `aria-invalid` e `aria-describedby`, máscaras para CEP, telefone e CPF.

**Checkout:** 4 passos (identificação → entrega/retirada → pagamento → revisão) com indicador de progresso em texto ("Passo 2 de 4"), resumo do pedido fixo na lateral no desktop e recolhível no mobile.

**Painel admin:** a mesma tipografia e os mesmos tokens. Densidade maior (tabelas com linhas de 44 px), barra lateral em `--bg-alt` e verde só no item ativo. Status de pedido com cor **e** texto, nunca só cor.

**Ícones:** um único conjunto SVG de traço (Lucide, ISC), 20–24 px, traço 1,75. Nunca emoji.

## 6. Fotografia e imagem

- Produto: fundo branco ou névoa, luz suave, sem sombra dura, enquadramento consistente (o produto ocupa ~80% do quadrado). Formato AVIF/WebP via `next/image`, com `sizes` corretos.
- Banners de campanha: fotos reais (hortifrúti, açougue, padaria, equipe e loja de Confresa). Proibido banco de imagem genérico, ilustração 3D "de IA" e pessoas sorrindo para a câmera sem contexto.
- Texto nunca embutido na imagem (acessibilidade e SEO): título e preço em HTML sobre área limpa da foto.
- Imagens só com licença comercial ou de produção própria (ver `catalog-extraction`).

## 7. Movimento

- Funcional e curto: 150–250 ms, `ease-out` na entrada, `ease-in` na saída, animando só `transform` e `opacity`.
- Permitido: feedback de "adicionado" (contador do carrinho pulsa uma vez), gaveta do carrinho deslizando, skeletons em listas, troca de abas.
- Proibido: parallax, scroll-jacking, entrada animada de cada seção, contadores numéricos animados, texto "digitando", GSAP/Lenis na loja.
- `prefers-reduced-motion: reduce` desliga todo movimento não essencial.

## 8. Faça / Evite

**Faça:**
- produto grande e nítido;
- faixas branco/névoa para separar assuntos;
- laranja só no botão de compra;
- verde na identidade e na navegação;
- preços legíveis e alinhados;
- busca e carrinho sempre à mão;
- informação local concreta (bairros atendidos, horários, WhatsApp).

**Evite:**
- gradientes, glassmorphism e blobs;
- grade de 3 cards com ícone + título + parágrafo;
- cards arredondados com sombra em tudo;
- mais de um CTA primário por bloco;
- texto branco sobre laranja;
- verde chapado atrás de foto de produto;
- animação decorativa;
- eyebrow em maiúsculas;
- emoji como ícone.

## 9. Implementação (Tailwind CSS v4)

Os tokens moram em `src/app/globals.css` com `@theme` (primitivos) e variáveis semânticas em `:root`. Componentes usam apenas classes que referenciam os semânticos (`bg-action`, `text-brand`, `text-price-promo`…). Antes de escrever, confirme a sintaxe de `@theme` do Tailwind v4 e de `next/font` no Context7.

## 10. Verificação

1. `node .claude/skills/direcao-de-arte/scripts/lint.mjs <arquivos>`: padrões proibidos no código-fonte.
2. `CHROME_PATH=scripts/chrome-no-sandbox.sh node .claude/skills/direcao-de-arte/scripts/inspect.mjs <url>`: capturas e métricas em 1440, 768 e 390. Revise também em 360 px (meta do projeto).
3. Auditoria `web-design-guidelines`, Lighthouse (A11y ≥ 95, SEO 100) e Playwright com axe.

Regras de casa da `direcao-de-arte` que **não** se aplicam aqui, por decisão deste arquivo:
- `no-footage`: vídeo não é obrigatório numa loja;
- fios proibidos: fios de 1 px são permitidos em tabelas, carrinho e formulários;
- sombras: permitidas só em camadas flutuantes;
- vitrine "rala": densidade de catálogo é requisito.

Ao defender uma exceção no código, use o comentário `taste-skill-ignore` com o motivo.
