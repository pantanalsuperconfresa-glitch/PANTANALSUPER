# PANDA AI — Padrões de Templates v1.0

> **STATUS: RASCUNHO NÃO VALIDADO.** O conteúdo foi gerado por programação a partir de princípios gerais, sem consulta a referências visuais. Não há arquivos PSD. Este material não é definitivo até a validação com referências licenciadas.

Especificação construtiva. O catálogo completo, com 33 templates resolvidos, está em `TEMPLATE_CATALOG.json`.

## 1. Formatos

| ID | Dimensão | Cor/DPI | Margem de segurança | Uso |
|---|---|---|---|---|
| `FEED_4X5` | 1080×1350 | sRGB/72 | 64px nos 4 lados | Feed (principal) |
| `SQUARE_1X1` | 1080×1080 | sRGB/72 | 64px | Feed, WhatsApp |
| `STORY_9X16` | 1080×1920 | sRGB/72 | topo 250, base 340, laterais 64 | Stories, Reels, Status |
| `BANNER_3X1` | 1920×640 | sRGB/72 | 48 vertical, 120 lateral | Site/e-commerce |
| `PRINT_A4` | 2480×3508 | CMYK/300 | sangria 3 mm, segurança 10 mm | Encarte, cartaz |

As zonas são definidas em **% da área segura**, o que permite o reflow entre formatos sem escalar a arte inteira.

## 2. Arquétipos de layout

Os 33 templates derivam de 8 arquétipos. As zonas exatas estão em `TEMPLATE_CATALOG.json → archetypes`.

| Arquétipo | Estrutura | Produtos | Foco |
|---|---|---|---|
| `HERO_OFFER` | Produto central + selo de preço ancorado | 1 | Produto/preço |
| `GRID_ENCARTE` | Cabeçalho + grade modular + rodapé | 4–9 | Preço por célula |
| `SPLIT_FEATURE` | Foto em sangria 55% + coluna de texto 45% | 0–1 | Imagem/headline |
| `COMBO_BUNDLE` | 2–4 itens agrupados + preço único | 2–4 | Combo |
| `MENU_LIST` | Foto âncora + lista nome····preço | 3–12 | Lista |
| `SERVICE_TRUST` | Foto real + benefício + 3 bullets | 0 | Confiança |
| `EVENT_DATE` | Data como herói tipográfico | 0–1 | Data |
| `STORY_FLASH` | Vertical, produto + preço gigante + validade | 1 | Urgência |

## 3. Catálogo por segmento

| Segmento | Template 1 | Template 2 | Template 3 |
|---|---|---|---|
| Supermercado | `SUP_01` Encarte Semanal (GRID) | `SUP_02` Oferta Destaque (HERO) | `SUP_03` Story Relâmpago (STORY) |
| Hamburgueria | `HMB_01` Hero Burger (HERO) | `HMB_02` Combo da Casa (COMBO) | `HMB_03` Story Delivery (STORY) |
| Churrascaria | `CHU_01` Rodízio/Buffet (SPLIT) | `CHU_02` Cortes Nobres (MENU) | `CHU_03` Data Especial (EVENT) |
| Doceria | `DOC_01` Vitrine do Dia (HERO) | `DOC_02` Encomendas Abertas (EVENT) | `DOC_03` Cardápio de Doces (MENU) |
| Sorveteria | `SOR_01` Sabor do Mês (HERO) | `SOR_02` Combo Família (COMBO) | `SOR_03` Story Dia Quente (STORY) |
| Hospital veterinário | `VET_01` Atendimento 24h (SERVICE) | `VET_02` Campanha de Vacinação (EVENT) | `VET_03` Equipe e Estrutura (SPLIT) |
| Farmácia | `FAR_01` Higiene e Beleza (GRID) | `FAR_02` Produto em Destaque (HERO) | `FAR_03` Serviços Farmacêuticos (SERVICE) |
| Loja de festas | `FES_01` Vitrine de Temas (GRID) | `FES_02` Kit Festa (COMBO) | `FES_03` Datas Sazonais (EVENT) |
| Loja de celulares | `CEL_01` Lançamento Hero (HERO) | `CEL_02` Condição de Pagamento (SPLIT) | `CEL_03` Acessórios (GRID) |
| Empresa de eventos | `EVE_01` Portfólio (SPLIT) | `EVE_02` Divulgação de Evento (EVENT) | `EVE_03` Pacotes de Serviço (SERVICE) |
| Varejo | `VAR_01` Oferta Destaque (HERO) | `VAR_02` Vitrine de Coleção (GRID) | `VAR_03` Story Liquidação (STORY) |

Cada entrada do catálogo contém: `name`, `objective`, `format` (primário, derivados e especificação), `composition` (estrutura, grid e zonas), `typography_hierarchy` (ordem e escala em px a 1080w), `dynamic_fields`, `image_placement`, `price_placement`, `logo_area`, `cta`, `safe_margins`, `psd_layers`, `adaptation_rules` e `quality_criteria`.

## 4. Escala tipográfica (px a 1080w; outros formatos escalam pela largura útil)

| Papel | HERO | GRID | STORY | SPLIT/SERVICE/EVENT |
|---|---|---|---|---|
| HEADLINE | 72–112 | 48–72 | 72–110 | 56–88 |
| PRODUCT_NAME | 32–40 | 22–28 | 34–42 | — |
| PRICE_INT | 150–220 | 56–96 | 170–260 | 72–120 |
| CTA | 30–36 | — | 34–40 | 28–36 |
| INFO | 22–26 | 20–24 | ≥ 24 | 20–26 |
| LEGAL | ≥ 18 | ≥ 18 | ≥ 24 | ≥ 18 |
| DATE_DAY | — | — | — | 180–280 |

Os tamanhos são múltiplos de 4 sempre que possível. A entrelinha da display é 0,9–1,0 e a do texto, 1,3–1,4.

## 5. Campos dinâmicos

Todo campo tem `key`, `type`, `required` e `provenance`:
- `client_data`: fato do cliente (produto, preço, data, endereço). **Nunca gerado.**
- `brand_asset`: logo e ativos de marca. **Nunca alterado.**
- `copy_ai_allowed`: headline, subheadline e CTA. Podem ser sugeridos pela IA, com aprovação humana.
- `regulatory`: advertências legais, com texto definido pelo jurídico do cliente.

Tipos: `text`, `text_list`, `image_asset`, `price_cents` (inteiro), `enum`, `date`, `datetime`, `phone`, `handle`, `installment`, `integer`.

## 6. Estrutura de camadas PSD

Os grupos, de cima para baixo, são `90_GUIDES`, `80_LEGAL`, `70_INFO`, `60_CTA`, `50_BRAND`, `40_PRICE`, `30_TEXT`, `20_PRODUCTS` e `10_BACKGROUND`. Exemplo para o `SUP_02`:

```
90_GUIDES/        GUIDE_SAFE_AREA, GUIDE_META
80_LEGAL/         LEGAL
70_INFO/          VALIDITY, ADDRESS, PHONE, INSTAGRAM
60_CTA/           CTA_BUTTON, CTA
50_BRAND/         BRAND_LOGO (__POS | __NEG)
40_PRICE/PRODUCT_PRICE_01/
                  PRICE_BADGE_01, PRICE_CURRENCY_01, PRICE_INT_01,
                  PRICE_DEC_01, PRICE_UNIT_01, PRICE_OLD_01
30_TEXT/          HEADLINE, SUBHEADLINE
30_TEXT/PRODUCT_TEXT_01/  PRODUCT_NAME_01
20_PRODUCTS/PRODUCT_01/   PRODUCT_IMAGE_01, PRODUCT_SHADOW_01
10_BACKGROUND/    BACKGROUND_OVERLAY, BACKGROUND_TEXTURE, BACKGROUND
```

O contrato completo, com regex, `binds`, travas e exportação, está em `PSD_LAYER_SCHEMA.json`.

## 7. Regras de adaptação automática (globais)

1. **Reflow por zonas.** Ao mudar de formato, cada zona é reposicionada; a arte nunca é escalada como bloco.
2. **Overflow de texto.** Reduza 4px por passo até o mínimo, depois quebre a linha (2 linhas para nome, 3 para headline). Se ainda não couber, reprove. Nunca trunque nome ou preço.
3. **Preço longo** (≥ R$ 1.000): reduza o `PRICE_INT` para caber, mantendo os centavos em 50%.
4. **Logo:** a versão positiva ou negativa é escolhida pelo contraste (≥ 4,5:1), com respiro de 0,5 × a altura do símbolo.
5. **Imagem sem alpha:** use um quadro com raio de 8–16px ou sangria. Remover o fundo só é permitido com borda validada.
6. **Baixa resolução:** escala máxima de 120%. Acima disso, troque o layout ou peça outro arquivo.
7. **Campo opcional vazio:** oculte a camada e redistribua a zona. Nunca deixe placeholder visível.
8. **Quantidade de produtos:** com 1 item, use `HERO_OFFER`. Com 2–3, uma linha. Com 4, grade 2x2. Com 5–6, 2x3. Com 7–9, 3x3. Acima de 9, carrossel.
9. **Story:** nada crítico nos 250px superiores nem nos 340px inferiores.

As regras específicas de cada template estão em `adaptation_rules` no catálogo.

## 8. Controle de qualidade

O QC efetivo de uma peça é a soma de `template.quality_criteria` com `segment.required_qc`. A severidade `blocker` reprova automaticamente. O score parte de 100, com −10 por `major` e −3 por `minor`. Com 85 ou mais, a peça segue para a revisão humana. A especificação está em `QUALITY_CONTROL.json`.

## 9. Exportação e versionamento

- **Social:** PNG-24 ou JPG q90 em sRGB, com no máximo 1,5 MB.
- **Impresso:** PDF/X-1a ou X-4 em CMYK, com sangria de 3 mm.
- **Nome do arquivo:** `{CLIENTE}_{TEMPLATE_ID}_{FORMATO}_{AAAAMMDD}_v{NN}.{ext}`.
- **Versão do schema:** registrada em `GUIDE_META`. Mudança que quebra o contrato de camadas incrementa o major (2.0.0).
