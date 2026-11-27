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

## Não instaladas (e por quê)
- `anthropics/claude-code`: repositório sob termos comerciais e sem skills próprias (plugins migraram para `claude-plugins-official`). Recursos equivalentes já vêm embutidos no Claude Code (`/code-review`, `/security-review`, `/simplify`, plugin `frontend-design`).
- Vercel `deploy-to-vercel`, `vercel-cli-with-tokens`, `vercel-optimize`: hospedagem ainda não definida; exigem conta/tokens.
- Vercel `react-native-skills`: projeto é web.
- Anthropic `docx/pdf/pptx/xlsx`, `canvas-design`, `algorithmic-art` etc.: fora do escopo (documentos já disponíveis como skills nativas da sessão).
- ui-ux-pro-max `brand`, `banner-design`, `slides`, `ui-styling`: sobrepõem `frontend-design`/`design-system` ou fora do escopo; `ui-styling` traz ~5 MB de fontes.

## Atualização
Re‑clonar o upstream, comparar com `diff -r`, revisar scripts e atualizar o commit de referência nesta tabela.
