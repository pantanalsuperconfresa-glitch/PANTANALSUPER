# Inventário de Skills — Pantanal Supermercado

Todas as skills seguem o padrão `SKILL.md` (frontmatter YAML com `name` e `description`). O nome da pasta corresponde ao `name`.
Instaladas em 2026‑11‑27. Fontes clonadas, licença verificada e scripts inspecionados (sem chamadas de rede ocultas, sem execução remota) antes da cópia. Pastas `scripts/tests` dos upstreams foram removidas por não serem necessárias em runtime.

## Oficiais (Anthropic) — Apache‑2.0 — github.com/anthropics/skills @ e4bb5d9
| Skill | Uso |
|---|---|
| `frontend-design` | Direção estética e interfaces autorais |
| `webapp-testing` | Testes ad hoc com Playwright em servidor local |
| `skill-creator` | Criar/avaliar novas skills |
| `mcp-builder` | Criar servidores MCP para integrações futuras |

## Oficiais de fornecedores
| Skill | Fonte | Licença |
|---|---|---|
| `web-design-guidelines` | vercel-labs/agent-skills @ 5a37a63 | MIT |
| `vercel-react-best-practices` | idem | MIT |
| `vercel-composition-patterns` | idem | MIT |
| `vercel-react-view-transitions` | idem | MIT |
| `writing-guidelines` | idem | MIT |
| `supabase` | supabase/agent-skills @ c9be0e9 | MIT |
| `supabase-postgres-best-practices` | idem | MIT |

## Comunitárias
| Skill | Fonte | Licença |
|---|---|---|
| `ui-ux-pro-max` | nextlevelbuilder/ui-ux-pro-max-skill @ 11ca2b3 | MIT |
| `design-system` | idem | MIT |

`ui-ux-pro-max` inclui buscador local (Python 3, só biblioteca padrão):
`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "grocery ecommerce" --design-system`

## Personalizadas (Pantanal)
| Skill | Especialidades cobertas |
|---|---|
| `pantanal-design-standards` | Direção de arte, premium landing pages, responsivo/mobile‑first, CRO, microinterações, acessibilidade |
| `nextjs-fullstack-architecture` | Arquitetura, Next.js, TypeScript, Tailwind, componentes, APIs, clean code |
| `grocery-ecommerce-architecture` | E‑commerce alimentar, multi‑loja, catálogo, carrinho, checkout, estoque, pedidos, admin, busca/filtros |
| `supabase-security-lgpd` | RLS, autenticação/autorização, segurança de API, LGPD, validação |
| `catalog-extraction` | Playwright, automação, scraping autorizado, extração/otimização de imagens, normalização |
| `escpos-order-printing` | Impressora térmica ESC/POS, notificações de pedidos em tempo real |
| `performance-seo` | SEO técnico, Core Web Vitals, performance, imagens |
| `quality-testing` | Testes unitários/E2E, debugging, code review |
| `github-workflow` | Git, PRs, CI gratuito, segredos |

## Profitize Build (plano Max) — instaladas em 2026‑11‑27 via MCP `baixar_skill` (sem consumo de cópias)
Pacotes baixados do armazenamento do Profitize, conferidos byte a byte com o .zip original (conteúdo preservado integralmente, sem edições), scripts inspecionados.

| Skill | Versionada no Git? | Licença | Uso no projeto |
|---|---|---|---|
| `direcao-de-arte` | **Sim** | MIT (tasteskill v2, Leonxlnx; tradução ProfitizeBuild) — `LICENSE` incluso | Direção de arte, revisão anti‑"cara de IA", lint e inspeção em navegador real |
| `backend` | **Não** (`.gitignore`) | Termos Profitize (sem licença própria; repo público) | Padrões de API, camadas, erros, RBAC, rate limit |
| `banco-de-dados` | **Não** (`.gitignore`) | Termos Profitize | Modelagem, índices, migrações, N+1 |
| `seo-google` | **Não** (`.gitignore`) | Termos Profitize | Palavras‑chave, on‑page, schema, SEO local |

Os termos do Profitize permitem o uso nos projetos da pessoa, mas proíbem publicar o conteúdo. Como o repositório é público, só entra no Git o que tem licença aberta própria. O `DESIGN.md` original (Estilo Apple) fica em `.claude/profitize/` (ignorado); a adaptação autoral está em `/DESIGN.md`.

**Reinstalação em sessão nova** (o contêiner é efêmero e as pastas ignoradas somem): peça ao agente "reinstale as skills do Profitize". Ele chama `baixar_skill` (`backend`, `banco-de-dados`, `seo-google`) e `pegar_design_system` (`estilo-apple`) no conector Profitize Build. Nenhuma das duas gasta cópia. Depois baixa cada .zip e descompacta em `.claude/skills/`. O link assinado vale 10 minutos. O host `evvcoqcdnfhpvtktikmf.supabase.co` precisa estar liberado na rede do ambiente (o ambiente cloud `pantanalsuper` já libera).

**Scripts da `direcao-de-arte`** (Node 22+, executar na raiz; saída em `.taste-skill/`, ignorada):
- `node .claude/skills/direcao-de-arte/scripts/draw.mjs --sector ecommerce --brief "..." --options` sorteia direções.
- `node .claude/skills/direcao-de-arte/scripts/lint.mjs src/` faz a varredura estática.
- `CHROME_PATH=scripts/chrome-no-sandbox.sh node .claude/skills/direcao-de-arte/scripts/inspect.mjs <url>` gera capturas em 1440/768/390. O wrapper é necessário porque o contêiner roda como root.
- `assets.mjs` busca imagens em acervos abertos (Openverse, Wikimedia, museus). Os hosts estão bloqueados no ambiente e o script não serve para foto de produto; libere os hosts só se for usar em banners institucionais.

## Integração e precedência
| Tarefa | Combinação | Quem decide em conflito |
|---|---|---|
| Telas da loja e do admin | `pantanal-design-standards` + `/DESIGN.md` → `direcao-de-arte` (roteiro, lint, inspect) → `frontend-design` / `ui-ux-pro-max` → `web-design-guidelines` | `CLAUDE.md` > `pantanal-design-standards` > `DESIGN.md` > genéricas |
| Banco de dados | `supabase-postgres-best-practices` + `supabase-security-lgpd` + `grocery-ecommerce-architecture`; `banco-de-dados` como checklist de modelagem/índices | Stack fixa: Supabase Postgres + `supabase-js`. Ignorar sugestões de SQLite/Neon/Turso e de ORM (Prisma/Drizzle) |
| APIs e mutações | `nextjs-fullstack-architecture` + `supabase-security-lgpd`; `backend` para camadas, erros, retry e rate limit | Server Actions/Route Handlers do Next. Auth via Supabase (`getClaims`), papéis em tabela. Sem Express e sem Redis pago (cache do Next/Postgres primeiro) |
| SEO | `performance-seo` + `seo-google` | Schema `GroceryStore`/`Product`/`Offer`, SEO local de Confresa‑MT; metas de CWV do `CLAUDE.md` |
| Docs de biblioteca | Context7 antes de qualquer API (Next 16, Tailwind v4, Supabase SSR) | Context7 > memória |
| Banco remoto | MCP Supabase: advisors após cada migration | Produção só com aprovação explícita |
| Git | `github-workflow` + MCP GitHub | Sem PR/merge sem pedido |

## Não instaladas (e por quê)
- `anthropics/claude-code`: repositório sob termos comerciais e sem skills próprias (plugins migraram para `claude-plugins-official`). Recursos equivalentes já vêm embutidos no Claude Code (`/code-review`, `/security-review`, `/simplify`, plugin `frontend-design`).
- Vercel `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize`: hospedagem ainda não definida; exigem conta/tokens.
- Vercel `react-native-skills`: projeto é web.
- Anthropic `docx/pdf/pptx/xlsx`, `canvas-design`, `algorithmic-art` etc.: fora do escopo (documentos já disponíveis como skills nativas da sessão).
- ui-ux-pro-max `brand`, `banner-design`, `slides`, `ui-styling`: sobrepõem `frontend-design`/`design-system` ou fora do escopo; `ui-styling` traz ~5 MB de fontes.

## Atualização
Re‑clonar o upstream, comparar com `diff -r`, revisar scripts e atualizar o commit de referência nesta tabela.
