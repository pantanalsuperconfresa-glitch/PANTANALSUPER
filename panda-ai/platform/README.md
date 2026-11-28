# PANDA AI — plataforma da Panda Social

Plataforma privada da agência: clientes, produção, calendário editorial, biblioteca criativa, templates e integrações.

**Stack:** Next.js 16 (App Router, `proxy.ts`) · React 19 · TypeScript estrito · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage) · Zod · Vitest.

## Estado atual (etapa 03)

| Área | Situação |
|---|---|
| Login e controle de acesso por papel | Operacional após conectar o Supabase |
| Seletor global de cliente (isola todo o ambiente) | Operacional |
| Cadastro de clientes: identidade, paleta, tipografia, público, horários, redes, restrições, biblioteca de arquivos | Operacional |
| Central de produção: fila por etapa, lista de ofertas validada, prazo pela capacidade real, histórico | Operacional |
| Calendário editorial: mês/semana/dia, global e por cliente, aprovação | Operacional (**sem publicação**) |
| Inteligência criativa: registro e aprovação de ideias | Operacional (manual). **O agente diário não está ativo** |
| Biblioteca de referências (29 itens da etapa 02) e de templates (33 especificações-rascunho) | Operacional |
| Configurações: capacidade, limites de custo, equipe, auditoria | Operacional |
| Meta (Facebook/Instagram/Ads), WhatsApp Cloud API, renderização, IA | **Só a estrutura está pronta.** Nenhuma está conectada |

Nada é simulado: sem banco conectado, a aplicação mostra "Configuração pendente".

## Estrutura

```
src/app/(app)/*        páginas autenticadas (painel, clientes, produção, calendário, ideias, referências, templates, integrações, configurações)
src/features/<domínio> server actions (autenticar → autorizar → validar com Zod → executar → revalidar) e componentes visuais
src/lib                supabase (server/proxy), sessão, cliente ativo, domínio puro (preço, lista de ofertas, calendário, fuso)
src/proxy.ts           renovação de sessão e proteção de rotas
supabase/migrations    esquema, RLS e Storage
supabase/seed.sql      gerado por scripts/build-seed.mjs a partir de ../creative-intelligence
supabase/tests         testes de RLS executados em Postgres local
```

## Segurança

- RLS em todas as tabelas. Admin vê tudo; editor e leitor veem só os clientes vinculados em `client_members`.
- Papéis ficam em `profiles.agency_role`. Conta nova entra **sem acesso**, e ninguém consegue alterar o próprio papel.
- O Storage é privado, com caminho `<client_id>/...` validado pela RLS. Arquivos duplicados (SHA-256) são recusados.
- Tokens de integração **nunca** ficam em tabela: `integration_connections.credential_ref` aponta para o Supabase Vault.
- Auditoria automática por trigger.
- Prazos só existem com capacidade cadastrada. Preços são inteiros em centavos e são lidos exatamente como enviados.

## Como colocar no ar

1. Crie um projeto Supabase dedicado ao PANDA AI.
2. Aplique as migrations e o seed:
   ```bash
   supabase link --project-ref <ref>
   ```
   ```bash
   supabase db push
   ```
   ```bash
   psql "$DATABASE_URL" -f supabase/seed.sql
   ```
3. Em Auth → Providers, **desative cadastros públicos**. Crie os usuários pelo painel do Supabase.
4. Promova o primeiro proprietário, no SQL Editor:
   ```sql
   update public.profiles set agency_role = 'owner' where id = (select id from auth.users where email = '<seu-email>');
   ```
5. Copie `.env.example` para `.env.local` e preencha a URL e a chave publicável.
6. Rode `npm install` e depois `npm run build`. Para hospedar, a Vercel (plano Hobby) é suficiente para começar.

## Comandos

```bash
npm run dev
```
```bash
npm run typecheck && npm run lint && npm test && npm run db:test && npm run build
```

`npm run db:test` sobe um Postgres local temporário, aplica migrations e seed e roda os testes de isolamento. Requer os binários do PostgreSQL 16 ou superior.

**Pré-visualização de layout (somente em desenvolvimento):** `PANDA_UI_PREVIEW=1 npm run dev` e abra `/dev/preview/painel`. Usa dados fictícios, identificados na tela, e fica bloqueada fora do modo de desenvolvimento.
