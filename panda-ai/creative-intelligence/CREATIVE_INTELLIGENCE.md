# PANDA AI — Inteligência Criativa v1.0

> **STATUS: RASCUNHO NÃO VALIDADO.** O conteúdo foi gerado por programação a partir de princípios gerais, sem consulta a referências visuais. Não há arquivos PSD. Este material não é definitivo até a validação com referências licenciadas.

Base de conhecimento de direção de arte para gerar peças publicitárias com acabamento de agência. Este documento define **o que é uma boa peça**; `TEMPLATE_STANDARDS.md` define **como construí-la**; os JSONs são o contrato com o motor de automação.

> **Fontes e método.** As diretrizes foram sintetizadas a partir de princípios consolidados de direção de arte, fotografia publicitária de produto/alimento e do varejo brasileiro (encartes, social de food service, campanhas de tecnologia). São regras originais, não cópias de trabalhos de terceiros. Antes de usar as referências legais em produção, faça a validação com assessoria jurídica.

---

## 1. Princípios inegociáveis

1. **Fidelidade de dados.** Produto, preço, marca, data, endereço e telefone só vêm do cliente. A IA pode sugerir *copy* (headline, CTA), mas nunca *fatos*.
2. **Integridade de ativos.** Foto, embalagem e logomarca não são redesenhadas, recoloridas nem "melhoradas" por geração. São permitidos recorte, ajuste global de cor e exposição e sombra externa.
3. **Um foco por peça.** Cada arte responde em 3 segundos: *o quê, por quanto, o que fazer*.
4. **Menos é acabamento.** Retire o que não converte. O padrão de agência se reconhece pela contenção, não pelo efeito.
5. **Aprovação humana** antes de publicar.

## 2. Composição

- **Grade.** 12 colunas, gutter de 16px e base de 4px a 1080px de largura. Toda medida é múltipla de 4.
- **Leitura.** Use **Z** em peças com imagem e texto lado a lado, **F** em encartes e listas e **eixo central** em hero de produto único e stories.
- **Centro ótico.** Posicione o herói 3–5% acima do centro geométrico.
- **Peso visual.** O herói ocupa 55–65% da altura útil, e o segundo nível é no máximo 1/1,6 do herói.
- **Respiro.** Deixe pelo menos 20% da área sem elementos, além da margem de segurança.
- **Ritmo modular.** Em grades, as células são idênticas. Para variar, um único item em destaque pode ocupar 2 células.
- **Profundidade.** Construa em 3 planos: fundo (textura ou cor), produto (com sombra de contato) e informação (tipografia e selos). Evite planos extras decorativos.
- **Tensão controlada.** Sangrar o produto pela borda só é aceitável como decisão editorial, nunca por falta de espaço.

## 3. Hierarquia visual

Use 4 níveis no máximo:

| Nível | Peças de oferta | Peças institucionais/serviço |
|---|---|---|
| 1 | Preço **ou** produto | Imagem real (pessoas/estrutura) |
| 2 | Produto **ou** preço | Headline de benefício |
| 3 | Headline + nome do produto | Bullets (≤ 3) |
| 4 | CTA, logo, validade, contatos | CTA, logo, contatos, responsável técnico |

Para separar níveis, use tamanho (razão de pelo menos 1,6×), peso, cor de acento e espaço, nunca vários recursos ao mesmo tempo.

## 4. Tipografia

- Use no **máximo 2 famílias**: uma display (condensada, serifada ou geométrica, conforme o segmento) e uma de texto (sans humanista ou neo-grotesca).
- O **headline** deve ter até 6 palavras e no máximo 3 linhas, com tracking de −10 a −20 na display e entrelinha de 0,9–1,0.
- Use **caixa alta** só na display condensada, com tracking de +20 a +40 em rótulos pequenos.
- **Mínimos a 1080w:** corpo 22px, legal 18px e story 24px. No impresso, 9pt de corpo e 7pt de legal.
- **Algarismos.** Use tabulares em listas e colunas de preço e proporcionais no preço herói.
- **Proibido:** contorno em texto, glow, sombra projetada dura em texto, mais de 3 pesos por arte, fonte manuscrita em informação crítica.

## 5. Contraste e cor

- Distribua a cor em **60/30/10**: dominante da marca, neutro de apoio e acento, que fica reservado ao preço e ao CTA.
- O acento aparece em **no máximo 2 elementos**. Se tudo é acento, nada é.
- Contraste WCAG: texto ≥ 4,5:1, texto grande ≥ 3:1 e **preço ≥ 7:1 (recomendado)**.
- Texto sobre foto exige área calma da imagem ou overlay localizado (≤ 40%), nunca escurecer a foto inteira.
- Use **gradiente** só como luz (vinheta ou feixe) ou para legibilidade. Gradientes de duas ou mais cores saturadas são reprovados.

## 6. Fotografia comercial

- **Produto é protagonista.** A foto real do cliente vale mais que qualquer recurso gráfico.
- **Ângulos.** Embalagem frontal a 0–15° com rótulo legível. Lanches a 3/4 baixo para mostrar camadas. Pratos e mesas a 45° ou top-down. Eletrônicos a 3/4 com tela oficial.
- **Escala coerente.** Em séries e grades, os produtos mantêm proporção ótica entre si (variação ≤ 15%).
- **Autenticidade.** Use equipe, salão e estrutura reais e autorizados. Banco de imagens não pode simular o cliente.

## 7. Iluminação (direção para foto e para composição)

| Clima | Esquema | Temperatura | Uso |
|---|---|---|---|
| High-key limpo | Softbox grande frontal-lateral + rebatedor | 5000–5600K | Supermercado, farmácia, sorveteria, festas |
| Natural suave | Janela difusa lateral/contra-luz | ~5000K | Doceria, vet, institucional |
| Low-key apetitoso | Lateral dura + rim light, pouco preenchimento | 3200–4500K | Hamburgueria, churrascaria |
| Cinematográfico tech | Rim light de recorte + feixe sutil no fundo | 5500–6500K | Celulares, eventos |

Regra de composição: a sombra de contato e o overlay respeitam a **mesma direção de luz** da foto. Quando a luz da foto vem da esquerda, a sombra vai para a direita e para baixo.

## 8. Tratamento de imagem

- **Permitido:** balanço de branco, exposição, curvas globais, nitidez moderada, redução de ruído, limpeza de poeira e migalhas, recorte com borda refinada (sem halo) e sombra de contato.
- **Proibido:** alterar rótulo, cor ou forma da embalagem, gerar ou substituir partes do produto, saturar hortifrúti e carnes além do real, aplicar "brilho de IA", criar vapor ou fumaça falsos, ampliar acima de 120%.
- **Consistência de série.** Use o mesmo grading em toda a campanha (preset por cliente).

## 9. Logomarca

- Posicione no canto superior esquerdo por padrão. A logo fica centralizada só em datas e eventos verticais.
- A largura vai de 160px até 30% da largura útil, com respiro de pelo menos 0,5 × a altura do símbolo.
- Escolha a versão positiva ou negativa pelo contraste com o fundo. Use a logo sem caixa branca, sombra ou deformação.
- Nunca use a logo do cliente como elemento decorativo repetido.

## 10. Apresentação de preços

Anatomia (`PRODUCT_PRICE_NN`): **R$** com 40% da altura do inteiro, **inteiro** com 100%, **,centavos** com 50% alinhados ao topo e **unidade** abaixo dos centavos.

- O dado de origem é um inteiro em centavos, formatado como pt-BR `R$ 1.234,56`.
- O preço antigo só entra quando informado e maior que o atual. Fica riscado, com 35–45% do inteiro e opacidade de 70%.
- O "% OFF" é **calculado pelo sistema**, nunca digitado.
- No parcelamento, informe o número de parcelas, o valor da parcela e o preço à vista. Com juros, informe também a taxa e o total.
- Use um estilo de selo por campanha. Nada de explosões, estrelas ou selos concorrentes.
- Inclua a validade sempre que houver preço.

## 11. Gatilhos de conversão (uso ético)

| Gatilho | Aplicação | Condição |
|---|---|---|
| Urgência | "Só hoje", contagem regressiva | Data/hora real informada |
| Escassez | "Últimas unidades", lote | Confirmado pelo cliente |
| Ancoragem | Preço antigo riscado | Preço de referência real |
| Facilidade | "Peça pelo WhatsApp", 1 toque | Canal ativo |
| Prova social | Eventos realizados, equipe | Material real e autorizado |
| Ocasião | Datas comemorativas | — |
| Ticket médio | Combos e kits | Preço único do combo |

O CTA começa com um verbo no imperativo, tem até 24 caracteres e fica em botão sólido de altura ≥ 88px a 1080w. Use um único CTA por peça.

## 12. Direção de arte cinematográfica

Aplique em hero de tecnologia, gastronomia premium e eventos:
- **Luz motivada.** Toda luz tem uma fonte plausível (janela, brasa, feixe).
- **Paleta restrita** a 2 matizes mais neutros, com grading coerente (sombras levemente frias, altas luzes quentes).
- **Profundidade de campo** com fundo desfocado e o produto nítido.
- **Enquadramento** por regra dos terços e espaço negativo intencional para a tipografia.
- **Contenção.** O efeito cinematográfico vem da luz e do enquadramento, não de partículas, flares ou fumaça.

## 13. Antipadrões ("aparência de IA")

Reprove a peça se houver: gradientes múltiplos sem função, lens flare ou brilhos, 3D genérico, texto gerado dentro da imagem, mãos e rostos sintéticos, sombras incoerentes, glow em texto, mais de 2 efeitos de camada por elemento, ornamentos que competem com o produto, simetria excessiva sem intenção, ícones de estilos misturados, excesso de texto ou selos.

## 14. Pipeline de geração (referência para o motor)

1. **Ingestão:** validar o payload pelos `dynamic_fields`, checando `provenance` e tipos.
2. **Seleção:** escolher segmento → template → formato. Aplicar as regras de quantidade, por exemplo 1 produto num template de grade passa para `HERO_OFFER`.
3. **Montagem:** preencher as camadas pelo `binds` (`PSD_LAYER_SCHEMA.json`).
4. **Adaptação:** aplicar as `adaptation_rules` do template.
5. **QC:** rodar `template.quality_criteria ∪ segment.required_qc` (`QUALITY_CONTROL.json`) e calcular o score.
6. **Revisão humana** e **exportação** no padrão de nomes.

## 15. Arquivos da biblioteca

| Arquivo | Conteúdo |
|---|---|
| `CREATIVE_INTELLIGENCE.md` | Princípios de direção de arte (este) |
| `TEMPLATE_STANDARDS.md` | Especificação construtiva dos templates |
| `PSD_LAYER_SCHEMA.json` | Nomenclatura, grupos e contrato de camadas |
| `QUALITY_CONTROL.json` | Checks automáticos e humanos, severidade e score |
| `SEGMENT_GUIDELINES.json` | Diretrizes por segmento (11) |
| `TEMPLATE_CATALOG.json` | 33 templates (3 por segmento), formatos e arquétipos |
