---
name: github-workflow
description: Fluxo Git/GitHub do Pantanal Supermercado — branches, Conventional Commits, pull requests, CI com GitHub Actions gratuito, proteção de segredos e versionamento de migrations. Use ao commitar, abrir PR, configurar CI ou organizar o repositório.
---

# GitHub Workflow

**Especialidade:** Git, GitHub, CI/CD gratuito, higiene de repositório.
**Objetivo:** histórico legível, entregas revisáveis e nenhum segredo publicado.

## Branches
- `main`: sempre implantável. Nunca commitar direto quando houver PR/review.
- Trabalho em branches curtas: `feat/<escopo>`, `fix/<escopo>`, `chore/<escopo>` (ou a branch designada pela sessão do Claude Code).
- Atualizar com `git fetch origin <branch> && git merge` — não reescrever histórico de branch compartilhada.

## Commits (Conventional Commits, em português)
```
feat(carrinho): adiciona stepper de quantidade para produtos por peso
fix(checkout): recalcula frete ao trocar endereço
chore(skills): instala skills profissionais
```
Tipos: `feat, fix, refactor, perf, test, docs, style, chore, ci, build, db` (db = migrations). Um assunto por commit; corpo explica o porquê.

## Pull Requests
- Título no padrão de commit; descrição com: Contexto, O que mudou, Como testar, Screenshots (UI mobile/desktop), Riscos/migrations.
- PR pequeno (< ~400 linhas úteis quando possível). Checklist de `quality-testing` marcado.
- Migrations SQL revisadas à parte; nunca editar migration já aplicada — criar nova.

## CI (GitHub Actions — gratuito para repositórios públicos e com cota gratuita em privados)
```yaml
# .github/workflows/ci.yml
name: CI
on: [pull_request, push]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npx eslint .
      - run: npx vitest run
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --trace off
```
(No GitHub Actions, `playwright install` é necessário; no Claude Code Web, não.) Adicionar o workflow quando o app existir.

## Segredos
- `.gitignore` cobre `.env*` (exceto `.env.example`), `.cache/`, `node_modules/`, `test-results/`, `playwright-report/`.
- Segredos do CI em *GitHub Secrets*; nunca em YAML.
- Antes de cada commit: `git diff --cached | grep -nEi "(service_role|secret|password|token|apikey|BEGIN .*PRIVATE KEY)"` deve vir vazio ou com falsos positivos verificados.
- Segredo vazado: **revogar/rotacionar imediatamente** (Supabase dashboard), depois limpar histórico.

## Restrições
- Não criar PR, fazer merge ou force-push sem pedido explícito do usuário.
- Não ativar serviços pagos (runners maiores, Copilot, etc.).
