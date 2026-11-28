-- PANDA AI — esquema principal
-- Regras: RLS em todas as tabelas; isolamento por cliente; tokens nunca em tabela (usar Supabase Vault);
-- dinheiro em centavos (integer); auditoria por trigger.

-- ============================================================ ENUMS
create type public.agency_role as enum ('owner', 'admin', 'editor', 'viewer');
create type public.client_member_role as enum ('editor', 'viewer');
create type public.client_status as enum ('ativo', 'pausado', 'arquivado');
create type public.production_status as enum ('recebida', 'validacao', 'fila', 'producao', 'revisao', 'aprovacao', 'entregue', 'cancelada');
create type public.production_priority as enum ('baixa', 'normal', 'alta', 'urgente');
create type public.production_kind as enum ('encarte', 'feed', 'story', 'carrossel', 'reels', 'motion', 'selo', 'outro');
create type public.request_channel as enum ('painel', 'whatsapp', 'email');
create type public.social_network as enum ('instagram', 'facebook');
create type public.post_placement as enum ('feed', 'story', 'reels', 'carrossel');
create type public.post_status as enum ('rascunho', 'aguardando_aprovacao', 'aprovado', 'agendado', 'publicado', 'falhou', 'cancelado');
create type public.idea_type as enum ('comercial', 'institucional', 'educativo', 'interativo', 'promocional');
create type public.idea_status as enum ('sugerida', 'aprovada', 'rejeitada', 'em_producao', 'utilizada');
create type public.template_kind as enum ('feed', 'story', 'carrossel', 'encarte', 'selo_3d', 'lettering', 'etiqueta_preco', 'fundo_textura', 'elemento', 'motion', 'sazonal');
create type public.template_status as enum ('rascunho', 'em_revisao', 'aprovado', 'arquivado');
create type public.reference_class as enum ('premium', 'profissional', 'reprovado');
create type public.reference_status as enum ('pendente', 'aprovada', 'rejeitada');
create type public.integration_provider as enum ('meta', 'whatsapp', 'render_engine', 'ai_text', 'ai_image');
create type public.integration_status as enum ('nao_configurado', 'aguardando_credenciais', 'aguardando_aprovacao', 'conectado', 'erro', 'desativado');
create type public.meta_asset_type as enum ('business_portfolio', 'facebook_page', 'instagram_account', 'ad_account');

-- ============================================================ UTIL
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ============================================================ PERFIS E PAPÉIS
-- Papel da agência fica em tabela (nunca em user_metadata). Novo usuário entra SEM papel (sem acesso)
-- até um owner/admin atribuir. Bootstrap do primeiro owner: ver README.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  agency_role public.agency_role,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.current_agency_role()
returns public.agency_role language sql stable security definer set search_path = '' as $$
  select agency_role from public.profiles where id = (select auth.uid())
$$;

create or replace function public.is_agency_member()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and agency_role is not null)
$$;

create or replace function public.is_agency_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and agency_role in ('owner', 'admin'))
$$;

-- ============================================================ CLIENTES
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  segment text not null,
  status public.client_status not null default 'ativo',
  managed_by_panda boolean not null default false,
  logo_path text,
  brand_manual_path text,
  palette jsonb not null default '[]'::jsonb,          -- [{ "name": "Primária", "hex": "#0A7A3D" }]
  typography jsonb not null default '{}'::jsonb,       -- { "display": "...", "text": "..." }
  products_services text,
  target_audience text,
  address text,
  opening_hours text,
  social_links jsonb not null default '{}'::jsonb,     -- { "instagram": "@...", "facebook": "..." }
  creative_preferences text,
  creative_restrictions text,
  notes text,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger clients_updated before update on public.clients for each row execute function public.set_updated_at();

create table public.client_members (
  client_id uuid not null references public.clients (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.client_member_role not null default 'editor',
  created_at timestamptz not null default now(),
  primary key (client_id, user_id)
);
create index client_members_user_idx on public.client_members (user_id);

create or replace function public.can_read_client(cid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_agency_admin()
      or exists (
        select 1 from public.client_members m
        join public.profiles p on p.id = m.user_id
        where m.client_id = cid and m.user_id = (select auth.uid()) and p.agency_role is not null
      )
$$;

create or replace function public.can_write_client(cid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_agency_admin()
      or exists (
        select 1 from public.client_members m
        join public.profiles p on p.id = m.user_id
        where m.client_id = cid and m.user_id = (select auth.uid())
          and m.role = 'editor' and p.agency_role in ('owner', 'admin', 'editor')
      )
$$;

create table public.client_assets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  kind text not null check (kind in ('produto', 'foto', 'logo', 'manual', 'documento', 'outro')),
  title text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint,
  sha256 text,                                         -- evita duplicação de arquivos
  tags text[] not null default '{}',
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (client_id, sha256)
);
create index client_assets_client_idx on public.client_assets (client_id);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  objective text,
  seasonal_date text,
  starts_on date,
  ends_on date,
  status text not null default 'planejada' check (status in ('planejada', 'ativa', 'encerrada', 'cancelada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on is null or starts_on is null or ends_on >= starts_on)
);
create index campaigns_client_idx on public.campaigns (client_id);
create trigger campaigns_updated before update on public.campaigns for each row execute function public.set_updated_at();

-- ============================================================ BIBLIOTECA DE REFERÊNCIAS (global da agência)
create table public.creative_references (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  platform text not null,
  original_url text not null unique,                  -- evita pesquisar/cadastrar a mesma peça duas vezes
  external_id text,
  author text,
  preview_url text,                                    -- prévia pública (hotlink), nunca cópia
  preview_policy text,
  segment text not null,
  categories text[] not null default '{}',
  visual_style text,
  post_type text,
  campaign_theme text,
  seasonal_date text,
  aspect text,
  classification public.reference_class not null,
  score numeric(3,1),
  analysis jsonb not null default '{}'::jsonb,
  reusable_elements text[] not null default '{}',
  license_label text,
  license_notes text,
  approval_status public.reference_status not null default 'pendente',
  approved_by uuid references auth.users (id),
  approved_at timestamptz,
  collected_at date,
  created_at timestamptz not null default now()
);
create index creative_references_segment_idx on public.creative_references (segment);

create table public.research_queries (
  id uuid primary key default gen_random_uuid(),
  platform text not null,
  query text not null,
  segment text,
  results_reported text,
  executed_at timestamptz not null default now(),
  notes text,
  unique (platform, query)
);

-- ============================================================ TEMPLATES PRÓPRIOS
create table public.templates (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,   -- null = template global da agência
  code text unique,
  name text not null,
  kind public.template_kind not null,
  segment text,
  format text,
  status public.template_status not null default 'rascunho',
  source text not null default 'proprio' check (source in ('proprio', 'especificacao_gerada', 'importado')),
  spec jsonb not null default '{}'::jsonb,
  file_path text,
  preview_path text,
  usage_count integer not null default 0,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index templates_client_idx on public.templates (client_id);
create trigger templates_updated before update on public.templates for each row execute function public.set_updated_at();

-- ============================================================ PRODUÇÃO
create table public.production_capacity (
  kind public.production_kind primary key,
  units_per_day integer not null check (units_per_day > 0),
  work_on_saturday boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.production_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  campaign_id uuid references public.campaigns (id) on delete set null,
  title text not null check (char_length(title) between 3 and 160),
  kind public.production_kind not null,
  channel public.request_channel not null default 'painel',
  priority public.production_priority not null default 'normal',
  status public.production_status not null default 'recebida',
  briefing text,
  items jsonb not null default '[]'::jsonb,           -- encarte: [{ "name": "...", "price_cents": 1299, "unit": "kg" }] — somente dados do cliente
  items_validated boolean not null default false,
  due_estimate date,                                  -- calculado por estimate_due_date(); nunca inventado
  due_estimate_basis text,
  revision_count integer not null default 0,
  final_asset_path text,
  requested_by_contact text,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index production_requests_client_idx on public.production_requests (client_id);
create index production_requests_status_idx on public.production_requests (status);
create trigger production_requests_updated before update on public.production_requests for each row execute function public.set_updated_at();

create table public.production_events (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.production_requests (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  event text not null,
  from_status public.production_status,
  to_status public.production_status,
  note text,
  actor uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index production_events_request_idx on public.production_events (request_id);

create or replace function public.log_production_status()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.production_events (request_id, client_id, event, to_status, actor)
    values (new.id, new.client_id, 'criada', new.status, (select auth.uid()));
  elsif new.status is distinct from old.status then
    insert into public.production_events (request_id, client_id, event, from_status, to_status, actor)
    values (new.id, new.client_id, 'status', old.status, new.status, (select auth.uid()));
    if new.status = 'revisao' then
      new.revision_count := old.revision_count + 1;
    end if;
  end if;
  return new;
end $$;
create trigger production_requests_status_ins after insert on public.production_requests for each row execute function public.log_production_status();
create trigger production_requests_status_upd before update on public.production_requests for each row execute function public.log_production_status();

-- Prazo estimado a partir da capacidade REAL cadastrada e da fila aberta. Retorna null se não houver capacidade configurada.
create or replace function public.estimate_due_date(p_kind public.production_kind, p_from date default current_date)
returns date language plpgsql stable security invoker set search_path = '' as $$
declare
  cap public.production_capacity;
  queue_units integer;
  days_needed integer;
  d date := p_from;
  counted integer := 0;
begin
  select * into cap from public.production_capacity where kind = p_kind;
  if not found then
    return null;
  end if;
  select count(*) into queue_units from public.production_requests
   where kind = p_kind and status in ('recebida', 'validacao', 'fila', 'producao', 'revisao');
  days_needed := ceil((queue_units + 1)::numeric / cap.units_per_day);
  while counted < days_needed loop
    d := d + 1;
    if extract(isodow from d) = 7 or (extract(isodow from d) = 6 and not cap.work_on_saturday) then
      continue;
    end if;
    counted := counted + 1;
  end loop;
  return d;
end $$;

-- ============================================================ CALENDÁRIO E POSTAGENS
create table public.scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  campaign_id uuid references public.campaigns (id) on delete set null,
  production_request_id uuid references public.production_requests (id) on delete set null,
  network public.social_network not null,
  placement public.post_placement not null,
  title text not null,
  caption text,
  media_paths text[] not null default '{}',
  scheduled_at timestamptz not null,
  status public.post_status not null default 'rascunho',
  approved_by uuid references auth.users (id),
  approved_at timestamptz,
  auto_publish boolean not null default false,        -- só tem efeito com integração conectada E autorização configurada
  external_post_id text,
  last_error text,
  published_at timestamptz,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'agendado' or approved_at is not null)
);
create index scheduled_posts_client_time_idx on public.scheduled_posts (client_id, scheduled_at);
create trigger scheduled_posts_updated before update on public.scheduled_posts for each row execute function public.set_updated_at();

-- ============================================================ INTELIGÊNCIA CRIATIVA
create table public.content_ideas (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  idea_type public.idea_type not null,
  title text not null,
  concept text,
  caption_draft text,
  video_script text,
  motion_notes text,
  suggested_for date,
  status public.idea_status not null default 'sugerida',
  origin text not null default 'manual' check (origin in ('manual', 'agente')),
  estimated_credits numeric,
  created_by uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_ideas_client_idx on public.content_ideas (client_id);
create trigger content_ideas_updated before update on public.content_ideas for each row execute function public.set_updated_at();

-- ============================================================ INTEGRAÇÕES
-- Nenhum token nesta tabela. credential_ref aponta para um segredo no Supabase Vault (somente servidor).
create table public.integration_connections (
  provider public.integration_provider primary key,
  status public.integration_status not null default 'nao_configurado',
  credential_ref text,
  granted_scopes text[] not null default '{}',
  required_scopes text[] not null default '{}',
  pending_requirements text[] not null default '{}',
  last_checked_at timestamptz,
  last_error text,
  updated_at timestamptz not null default now()
);

create table public.meta_assets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  asset_type public.meta_asset_type not null,
  external_id text not null,
  name text not null,
  managed boolean not null default false,
  permissions text[] not null default '{}',
  discovered_at timestamptz not null default now(),
  unique (asset_type, external_id)
);
create index meta_assets_client_idx on public.meta_assets (client_id);

-- ============================================================ CUSTOS E AUDITORIA
create table public.usage_limits (
  provider public.integration_provider primary key,
  monthly_limit numeric not null check (monthly_limit >= 0),
  unit text not null,
  hard_stop boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.usage_events (
  id bigint generated always as identity primary key,
  provider public.integration_provider not null,
  client_id uuid references public.clients (id) on delete set null,
  units numeric not null check (units >= 0),
  description text,
  actor uuid references auth.users (id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index usage_events_provider_time_idx on public.usage_events (provider, created_at);

create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  entity text not null,
  entity_id text,
  client_id uuid,
  details jsonb,
  created_at timestamptz not null default now()
);
create index audit_log_time_idx on public.audit_log (created_at desc);

create or replace function public.audit_row()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  rec jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
  insert into public.audit_log (actor, action, entity, entity_id, client_id, details)
  values (
    (select auth.uid()), lower(tg_op), tg_table_name, rec ->> 'id',
    case when tg_table_name = 'clients' then (rec ->> 'id')::uuid else nullif(rec ->> 'client_id', '')::uuid end,
    case when tg_op = 'UPDATE' then jsonb_build_object('status', rec ->> 'status') else null end
  );
  return null;
end $$;

create trigger audit_clients after insert or update or delete on public.clients for each row execute function public.audit_row();
create trigger audit_client_members after insert or update or delete on public.client_members for each row execute function public.audit_row();
create trigger audit_production after insert or update or delete on public.production_requests for each row execute function public.audit_row();
create trigger audit_posts after insert or update or delete on public.scheduled_posts for each row execute function public.audit_row();
create trigger audit_templates after insert or update or delete on public.templates for each row execute function public.audit_row();
create trigger audit_integrations after insert or update or delete on public.integration_connections for each row execute function public.audit_row();

-- ============================================================ RLS
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.client_members enable row level security;
alter table public.client_assets enable row level security;
alter table public.campaigns enable row level security;
alter table public.creative_references enable row level security;
alter table public.research_queries enable row level security;
alter table public.templates enable row level security;
alter table public.production_capacity enable row level security;
alter table public.production_requests enable row level security;
alter table public.production_events enable row level security;
alter table public.scheduled_posts enable row level security;
alter table public.content_ideas enable row level security;
alter table public.integration_connections enable row level security;
alter table public.meta_assets enable row level security;
alter table public.usage_limits enable row level security;
alter table public.usage_events enable row level security;
alter table public.audit_log enable row level security;

-- profiles: cada um lê o próprio; admin lê todos; só admin altera papel
create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or public.is_agency_admin());
create policy profiles_update_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()) and agency_role is not distinct from public.current_agency_role());
create policy profiles_update_admin on public.profiles for update to authenticated
  using (public.is_agency_admin()) with check (public.is_agency_admin());

-- clients
create policy clients_select on public.clients for select to authenticated using (public.can_read_client(id));
create policy clients_insert on public.clients for insert to authenticated with check (public.is_agency_admin());
create policy clients_update on public.clients for update to authenticated using (public.can_write_client(id)) with check (public.can_write_client(id));
create policy clients_delete on public.clients for delete to authenticated using (public.is_agency_admin());

-- client_members
create policy client_members_select on public.client_members for select to authenticated
  using (user_id = (select auth.uid()) or public.is_agency_admin());
create policy client_members_insert on public.client_members for insert to authenticated with check (public.is_agency_admin());
create policy client_members_update on public.client_members for update to authenticated using (public.is_agency_admin()) with check (public.is_agency_admin());
create policy client_members_delete on public.client_members for delete to authenticated using (public.is_agency_admin());

-- tabelas por cliente (leitura por membro; escrita por editor)
create policy client_assets_select on public.client_assets for select to authenticated using (public.can_read_client(client_id));
create policy client_assets_insert on public.client_assets for insert to authenticated with check (public.can_write_client(client_id));
create policy client_assets_update on public.client_assets for update to authenticated using (public.can_write_client(client_id)) with check (public.can_write_client(client_id));
create policy client_assets_delete on public.client_assets for delete to authenticated using (public.can_write_client(client_id));

create policy campaigns_select on public.campaigns for select to authenticated using (public.can_read_client(client_id));
create policy campaigns_insert on public.campaigns for insert to authenticated with check (public.can_write_client(client_id));
create policy campaigns_update on public.campaigns for update to authenticated using (public.can_write_client(client_id)) with check (public.can_write_client(client_id));
create policy campaigns_delete on public.campaigns for delete to authenticated using (public.can_write_client(client_id));

create policy production_requests_select on public.production_requests for select to authenticated using (public.can_read_client(client_id));
create policy production_requests_insert on public.production_requests for insert to authenticated with check (public.can_write_client(client_id));
create policy production_requests_update on public.production_requests for update to authenticated using (public.can_write_client(client_id)) with check (public.can_write_client(client_id));
create policy production_requests_delete on public.production_requests for delete to authenticated using (public.is_agency_admin());

create policy production_events_select on public.production_events for select to authenticated using (public.can_read_client(client_id));
create policy production_events_insert on public.production_events for insert to authenticated with check (public.can_write_client(client_id));

create policy scheduled_posts_select on public.scheduled_posts for select to authenticated using (public.can_read_client(client_id));
create policy scheduled_posts_insert on public.scheduled_posts for insert to authenticated with check (public.can_write_client(client_id));
create policy scheduled_posts_update on public.scheduled_posts for update to authenticated using (public.can_write_client(client_id)) with check (public.can_write_client(client_id));
create policy scheduled_posts_delete on public.scheduled_posts for delete to authenticated using (public.can_write_client(client_id));

create policy content_ideas_select on public.content_ideas for select to authenticated using (public.can_read_client(client_id));
create policy content_ideas_insert on public.content_ideas for insert to authenticated with check (public.can_write_client(client_id));
create policy content_ideas_update on public.content_ideas for update to authenticated using (public.can_write_client(client_id)) with check (public.can_write_client(client_id));
create policy content_ideas_delete on public.content_ideas for delete to authenticated using (public.can_write_client(client_id));

-- templates: globais visíveis a membros; por cliente seguem o cliente
create policy templates_select on public.templates for select to authenticated
  using ((client_id is null and public.is_agency_member()) or (client_id is not null and public.can_read_client(client_id)));
create policy templates_insert on public.templates for insert to authenticated
  with check ((client_id is null and public.current_agency_role() in ('owner', 'admin', 'editor')) or (client_id is not null and public.can_write_client(client_id)));
create policy templates_update on public.templates for update to authenticated
  using ((client_id is null and public.current_agency_role() in ('owner', 'admin', 'editor')) or (client_id is not null and public.can_write_client(client_id)))
  with check ((client_id is null and public.current_agency_role() in ('owner', 'admin', 'editor')) or (client_id is not null and public.can_write_client(client_id)));
create policy templates_delete on public.templates for delete to authenticated using (public.is_agency_admin());

-- referências e pesquisas: globais da agência
create policy creative_references_select on public.creative_references for select to authenticated using (public.is_agency_member());
create policy creative_references_insert on public.creative_references for insert to authenticated with check (public.current_agency_role() in ('owner', 'admin', 'editor'));
create policy creative_references_update on public.creative_references for update to authenticated
  using (public.current_agency_role() in ('owner', 'admin', 'editor')) with check (public.current_agency_role() in ('owner', 'admin', 'editor'));
create policy creative_references_delete on public.creative_references for delete to authenticated using (public.is_agency_admin());

create policy research_queries_select on public.research_queries for select to authenticated using (public.is_agency_member());
create policy research_queries_insert on public.research_queries for insert to authenticated with check (public.current_agency_role() in ('owner', 'admin', 'editor'));

-- configurações globais: leitura por membros, escrita por admin
create policy production_capacity_select on public.production_capacity for select to authenticated using (public.is_agency_member());
create policy production_capacity_write on public.production_capacity for all to authenticated using (public.is_agency_admin()) with check (public.is_agency_admin());

create policy integration_connections_select on public.integration_connections for select to authenticated using (public.is_agency_member());
create policy integration_connections_write on public.integration_connections for all to authenticated using (public.is_agency_admin()) with check (public.is_agency_admin());

create policy meta_assets_select on public.meta_assets for select to authenticated
  using (public.is_agency_admin() or (client_id is not null and public.can_read_client(client_id)));
create policy meta_assets_write on public.meta_assets for all to authenticated using (public.is_agency_admin()) with check (public.is_agency_admin());

create policy usage_limits_select on public.usage_limits for select to authenticated using (public.is_agency_member());
create policy usage_limits_write on public.usage_limits for all to authenticated using (public.is_agency_admin()) with check (public.is_agency_admin());

create policy usage_events_select on public.usage_events for select to authenticated using (public.is_agency_admin());
create policy usage_events_insert on public.usage_events for insert to authenticated
  with check (public.is_agency_member() and (client_id is null or public.can_write_client(client_id)));

create policy audit_log_select on public.audit_log for select to authenticated using (public.is_agency_admin());
-- audit_log: sem policy de escrita; somente triggers (security definer) inserem.

-- Execução de funções auxiliares
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.audit_row() from public, anon, authenticated;
revoke execute on function public.log_production_status() from public, anon, authenticated;

-- ============================================================ DADOS INICIAIS DE INTEGRAÇÃO (estado real: nada conectado)
insert into public.integration_connections (provider, status, required_scopes, pending_requirements) values
  ('meta', 'nao_configurado',
    array['business_management', 'pages_show_list', 'pages_read_engagement', 'pages_manage_posts', 'instagram_basic', 'instagram_content_publish', 'instagram_manage_insights', 'ads_read'],
    array['Criar app no Meta for Developers', 'Verificação da empresa no Meta Business', 'Revisão de app (App Review) para permissões avançadas', 'Configurar URL de callback OAuth', 'Guardar App Secret no Supabase Vault']),
  ('whatsapp', 'nao_configurado',
    array['whatsapp_business_messaging', 'whatsapp_business_management'],
    array['Conta WhatsApp Business Platform (Cloud API)', 'Número de telefone dedicado e verificado', 'Token de sistema permanente no Vault', 'Webhook com verificação de assinatura', 'Modelos de mensagem aprovados pela Meta']),
  ('render_engine', 'nao_configurado', '{}',
    array['Definir motor (Remotion em worker na nuvem)', 'Aprovar orçamento de renderização', 'Bucket de saída e política de limpeza']),
  ('ai_text', 'nao_configurado', '{}', array['Escolher provedor', 'Definir limite mensal de custo', 'Chave de API no Vault']),
  ('ai_image', 'nao_configurado', '{}', array['Escolher provedor', 'Definir limite mensal de custo', 'Chave de API no Vault']);
