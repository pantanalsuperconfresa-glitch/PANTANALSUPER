---
name: supabase-security-lgpd
description: Segurança de dados do Pantanal Supermercado — Row Level Security, autenticação e autorização por papéis, segurança de APIs, validação de dados com Zod e conformidade com a LGPD (Lei 13.709/2018). Use ao criar tabelas, policies, migrations, rotas protegidas, formulários com dados pessoais ou revisar segurança. Complementa as skills oficiais supabase e supabase-postgres-best-practices.
---

# Supabase Security & LGPD

**Especialidade:** RLS, AuthN/AuthZ, segurança de API, validação, LGPD.
**Objetivo:** nenhum dado acessível sem permissão explícita; tratamento de dados pessoais legal e mínimo.

Leia primeiro a skill oficial `supabase` (segurança, `getUser`/`getClaims`, SSR) e `supabase-postgres-best-practices`.

## Fluxo para qualquer mudança de schema
1. Inspecionar estado atual (`list_tables`, `list_migrations` via MCP ou `supabase db diff`).
2. Escrever migration SQL versionada em `supabase/migrations/<timestamp>_<nome>.sql`.
3. Na mesma migration: `alter table ... enable row level security;` + policies + índices nas colunas usadas pelas policies.
4. Aplicar primeiro em ambiente de desenvolvimento/branch; nunca alterar produção sem aprovação do usuário.
5. Rodar `get_advisors` (security e performance) e corrigir alertas.
6. Regenerar tipos TypeScript.

## Padrões de RLS
```sql
-- helper estável e seguro
create or replace function public.has_store_role(p_store uuid, p_roles text[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_store_roles r
    where r.user_id = (select auth.uid()) and r.store_id = p_store and r.role = any(p_roles)
  );
$$;
revoke execute on function public.has_store_role from anon;

alter table public.orders enable row level security;
create policy "cliente vê os próprios pedidos" on public.orders
  for select to authenticated using (user_id = (select auth.uid()));
create policy "equipe vê pedidos da loja" on public.orders
  for select to authenticated using (public.has_store_role(store_id, array['staff','manager','admin']));
```
- Usar `(select auth.uid())` (cacheado por statement). Policies separadas por operação (`select/insert/update/delete`), `with check` em insert/update.
- Catálogo público: `select` para `anon` apenas em colunas/linhas ativas; escrita só equipe.
- Funções `security definer` sempre com `set search_path = ''` e nomes qualificados.
- Papel do usuário em tabela (`profiles.role`/`user_store_roles`), nunca em `user_metadata` (editável pelo cliente).
- **Service role** apenas no servidor (`server-only`), para tarefas administrativas/integrações; nunca no browser, nunca no Git.

## Autenticação
- `@supabase/ssr` com cookies; refresh de sessão no `proxy.ts`; no servidor validar com `auth.getUser()`/`getClaims()`, não confiar em `getSession()` para autorização.
- Login por e-mail (magic link/OTP) ou telefone; senha forte se usada; proteção contra enumeração (mensagens genéricas).
- Rotas `/admin` verificam papel no servidor (layout + cada Server Action), não apenas no proxy.

## Segurança de API
- Validar **toda** entrada com Zod no servidor (Server Actions, Route Handlers, webhooks).
- Webhooks: verificar assinatura HMAC, timestamp, idempotência.
- Rate limiting em login, checkout e busca pública (ex.: tabela de contadores ou recurso da plataforma de hospedagem).
- Headers: CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` via `next.config`.
- Uploads (Storage): buckets privados por padrão, validar MIME/tamanho, policies por pasta (`(storage.foldername(name))[1]`).
- Logs sem dados pessoais nem tokens.

## Validação de dados (Zod)
- Schemas em `features/<dominio>/schemas.ts`, compartilhados entre form (cliente) e action (servidor).
- CPF (dígitos verificadores), CEP (8 dígitos), telefone BR (10–11 dígitos), e-mail; normalizar (trim, só dígitos) antes de salvar.
- Constraints no banco espelham as regras (`check`, `not null`, FKs) — defesa em profundidade.

## LGPD — requisitos mínimos
- **Base legal** por finalidade: execução de contrato (pedido/entrega), obrigação legal (fiscal), consentimento (marketing — opt-in separado, desmarcado por padrão).
- **Minimização:** coletar só o necessário. CPF apenas se exigido para nota fiscal.
- **Transparência:** página de Política de Privacidade e Termos; aviso de cookies (só cookies essenciais sem consentimento).
- **Direitos do titular** (art. 18): área do cliente para acessar, corrigir, exportar dados (JSON) e solicitar exclusão/anonimização; registrar solicitações.
- **Retenção:** definir prazos (ex.: pedidos mantidos pelo prazo fiscal; carrinhos abandonados anônimos expurgados em 30 dias via `pg_cron`).
- **Segurança e incidentes:** acesso por menor privilégio, auditoria de ações administrativas, plano de comunicação de incidente à ANPD/titulares.
- Indicar **encarregado (DPO)** e canal de contato na política.

## Critérios de qualidade
- [ ] 100% das tabelas em `public` com RLS habilitado e policies testadas (anon, cliente A, cliente B, staff de outra loja).
- [ ] `get_advisors` sem alertas de segurança.
- [ ] Nenhum segredo em código, logs ou Git (`git grep -nE "service_role|sk_live|BEGIN PRIVATE KEY"` vazio).
- [ ] Fluxos LGPD (exportar/excluir) testados E2E.

## Restrições
- Nunca desabilitar RLS para "fazer funcionar". Nunca expor a service role. Nunca executar SQL destrutivo em produção sem confirmação explícita.
