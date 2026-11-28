-- Testes de isolamento. Falha com exceção se alguma regra não se comportar como esperado.
\set ON_ERROR_STOP on
insert into auth.users (id, email) values
 ('00000000-0000-0000-0000-00000000000a', 'owner@teste.local'),
 ('00000000-0000-0000-0000-00000000000b', 'editor@teste.local'),
 ('00000000-0000-0000-0000-00000000000c', 'semacesso@teste.local');
update public.profiles set agency_role = 'owner' where id = '00000000-0000-0000-0000-00000000000a';
update public.profiles set agency_role = 'editor' where id = '00000000-0000-0000-0000-00000000000b';
insert into public.clients (id, name, slug, segment) values
 ('11111111-1111-1111-1111-111111111111', 'Cliente Um', 'cliente-um', 'supermercado'),
 ('22222222-2222-2222-2222-222222222222', 'Cliente Dois', 'cliente-dois', 'farmacia');
insert into public.client_members (client_id, user_id, role) values ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-00000000000b', 'editor');
insert into public.production_capacity (kind, units_per_day) values ('encarte', 2);

create or replace function pg_temp.expect(cond boolean, msg text) returns void language plpgsql as $$
begin if not cond then raise exception 'FALHOU: %', msg; end if; raise notice 'ok: %', msg; end $$;

-- OWNER
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select pg_temp.expect((select count(*) from public.clients) = 2, 'owner vê todos os clientes');
select pg_temp.expect((select count(*) from public.creative_references) = 29, 'owner vê as 29 referências importadas');
select pg_temp.expect((select count(*) from public.templates where source = 'especificacao_gerada') = 33, 'owner vê as 33 especificações-rascunho');
insert into public.production_requests (client_id, title, kind) values ('22222222-2222-2222-2222-222222222222', 'Encarte da semana', 'encarte');
select pg_temp.expect((select count(*) from public.production_events) = 1, 'criação de demanda gera evento');
select pg_temp.expect(public.estimate_due_date('encarte', date '2026-11-30') = date '2026-12-01', 'prazo estimado pela capacidade real (fila 1 + nova = 2 ≤ 2/dia)');
select pg_temp.expect(public.estimate_due_date('motion') is null, 'sem capacidade cadastrada → sem prazo (não inventa)');
select pg_temp.expect((select count(*) from public.audit_log) > 0, 'owner lê auditoria');
reset role;

-- EDITOR (só cliente um)
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select pg_temp.expect((select count(*) from public.clients) = 1, 'editor vê só o cliente vinculado');
select pg_temp.expect((select count(*) from public.production_requests) = 0, 'editor não vê demanda do outro cliente');
insert into public.production_requests (client_id, title, kind) values ('11111111-1111-1111-1111-111111111111', 'Feed institucional', 'feed');
do $$ begin
  insert into public.production_requests (client_id, title, kind) values ('22222222-2222-2222-2222-222222222222', 'Invasão', 'feed');
  raise exception 'FALHOU: editor inseriu em cliente alheio';
exception when insufficient_privilege then raise notice 'ok: editor bloqueado no cliente alheio'; end $$;
do $$ begin
  update public.profiles set agency_role = 'owner' where id = '00000000-0000-0000-0000-00000000000b';
  raise exception 'FALHOU: editor alterou o próprio papel';
exception when insufficient_privilege then raise notice 'ok: autopromoção bloqueada pela RLS'; end $$;
reset role;
select pg_temp.expect((select agency_role from public.profiles where id = '00000000-0000-0000-0000-00000000000b') = 'editor', 'editor não consegue se promover a owner');
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select pg_temp.expect((select count(*) from public.audit_log) = 0, 'editor não lê auditoria');
do $$ begin
  insert into storage.objects (bucket_id, name) values ('client-files', '22222222-2222-2222-2222-222222222222/logo/x.png');
  raise exception 'FALHOU: editor enviou arquivo para cliente alheio';
exception when insufficient_privilege then raise notice 'ok: storage bloqueia cliente alheio'; end $$;
insert into storage.objects (bucket_id, name) values ('client-files', '11111111-1111-1111-1111-111111111111/logo/x.png');
reset role;

-- SEM PAPEL
set role authenticated; select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000c', false);
select pg_temp.expect((select count(*) from public.clients) = 0, 'usuário sem papel não vê clientes');
select pg_temp.expect((select count(*) from public.creative_references) = 0, 'usuário sem papel não vê referências');
reset role;

-- ANON
set role anon;
do $$ begin
  perform 1 from public.clients;
  raise notice 'ok: anon sem linhas (consulta permitida pela grant, filtrada pela RLS)';
end $$;
select pg_temp.expect((select count(*) from public.clients) = 0, 'anon não vê clientes');
reset role;

-- Toda tabela pública com RLS
select pg_temp.expect(not exists (select 1 from pg_tables where schemaname = 'public' and not rowsecurity), 'RLS habilitado em todas as tabelas públicas');
