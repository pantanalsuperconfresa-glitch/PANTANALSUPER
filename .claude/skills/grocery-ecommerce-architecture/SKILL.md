---
name: grocery-ecommerce-architecture
description: Arquitetura de e-commerce de supermercado multi-loja — modelo de dados de catálogo, estoque por loja, carrinho, checkout, pedidos, entregas/retirada, busca e filtros, e painel administrativo. Use ao modelar o banco, criar fluxos de compra, gestão de produtos/estoque/pedidos ou o dashboard do Pantanal Supermercado.
---

# Grocery E-commerce Architecture

**Especialidade:** e-commerce alimentar, multi-store, catálogo, carrinho, checkout, estoque, pedidos, admin, busca.
**Objetivo:** fluxo de compra rápido e confiável, com dados consistentes entre lojas e operação simples para a equipe.

## Particularidades do varejo alimentar
- Produtos **por unidade** e **por peso** (kg, a granel, hortifrúti, açougue): quantidade decimal com passo (ex.: 0,250 kg), preço estimado e **ajuste no fechamento** (pesagem real).
- **Substituição**: cliente escolhe "substituir por similar / ligar / não substituir" por item.
- Janelas de entrega (slots) com capacidade; retirada na loja; área de entrega por CEP/bairro e taxa por zona.
- Itens com restrição (bebida alcoólica: confirmação 18+).
- Preço promocional com vigência; "leve X pague Y"; preço por kg/L exibido (exigência de informação ao consumidor).

## Modelo de dados (PostgreSQL / Supabase)
```
stores(id, slug, name, address, phone, opening_hours jsonb, is_active)
delivery_zones(id, store_id, name, postal_codes text[] | polygon, fee_cents, min_order_cents)
delivery_slots(id, store_id, starts_at, ends_at, capacity, reserved)
categories(id, parent_id, slug, name, position, image_url)
brands(id, name)
products(id, sku, ean, name, slug, description, brand_id, category_id,
         sold_by enum('unit','weight'), unit_label, weight_step numeric,
         net_content numeric, net_unit enum('g','kg','ml','l','un'),
         is_age_restricted bool, search tsvector GENERATED, created_at)
product_images(id, product_id, path, alt, position)
store_products(store_id, product_id, price_cents, promo_price_cents, promo_starts_at,
               promo_ends_at, stock_qty numeric, is_available, PRIMARY KEY(store_id, product_id))
profiles(id → auth.users, full_name, phone, role enum('customer','staff','manager','admin'))
user_store_roles(user_id, store_id, role)          -- staff por loja
addresses(id, user_id, label, postal_code, street, number, complement, district, city, state)
carts(id, user_id | anon_token, store_id, updated_at)
cart_items(cart_id, product_id, qty numeric, substitution_pref, note)
orders(id, number serial, store_id, user_id, status, fulfillment enum('delivery','pickup'),
       slot_id, address_snapshot jsonb, subtotal_cents, delivery_fee_cents, discount_cents,
       total_cents, payment_method, payment_status, notes, created_at)
order_items(order_id, product_id, name_snapshot, unit_price_cents, qty_requested,
            qty_fulfilled, substitution_of, total_cents)
order_events(id, order_id, status, actor_id, note, created_at)   -- auditoria/timeline
stock_movements(id, store_id, product_id, delta, reason, ref_order_id, actor_id, created_at)
```
Regras: preços em **centavos**; `order_items` guardam **snapshot** de nome/preço; estoque só muda via `stock_movements` (trigger atualiza `store_products.stock_qty`).

## Multi-loja
- Toda consulta de vitrine filtra por `store_id` (loja escolhida pelo CEP ou seletor, persistida em cookie).
- RLS: staff vê/edita apenas lojas em `user_store_roles`; admin vê todas.
- URL: `/{loja}/...` ou loja em cookie — decidir uma vez e manter consistente.

## Status do pedido (máquina de estados)
`pending_payment → received → picking → ready → out_for_delivery | awaiting_pickup → completed`; `cancelled` a partir de estados anteriores a `out_for_delivery`. Transições validadas no banco (função `order_transition(order_id, to_status)`), cada uma grava `order_events`.

## Carrinho e checkout
- Carrinho no servidor (tabela) para clientes logados; anônimo com token em cookie httpOnly, mesclado no login.
- **Recalcular tudo no servidor** no checkout (preço, promo, estoque, frete, mínimo). Nunca confiar em totais do cliente.
- Criação de pedido em **função transacional** (`create_order`) com `SELECT ... FOR UPDATE` no estoque e reserva de slot; idempotência por `idempotency_key`.
- Pagamento: na entrega (dinheiro/cartão/PIX na maquininha) inicialmente; gateway online só com autorização expressa do cliente (custo).

## Busca e filtros
- Postgres full-text com `unaccent` + dicionário `portuguese`, e `pg_trgm` para tolerância a erros de digitação; índice GIN.
- Filtros: categoria, marca, faixa de preço, promoção, disponibilidade. Facetas via contagens agregadas.
- URL reflete filtros (`?q=&cat=&marca=&promo=1`) para deep link e SEO.

## Painel administrativo
- Módulos: Pedidos (fila em tempo real, impressão), Produtos (CRUD, importação CSV, imagens), Estoque (ajustes, movimentações), Promoções, Lojas/Zonas/Slots, Clientes (LGPD), Relatórios (vendas por dia/loja/categoria).
- Tabelas com paginação no servidor, busca, ações em massa, confirmação para ações destrutivas.
- Toda ação administrativa registrada (ator, data, antes/depois).

## Critérios de qualidade
- [ ] Totais recalculados no servidor e testados (unit + E2E).
- [ ] Sem oversell: teste de concorrência em `create_order`.
- [ ] RLS cobrindo todas as tabelas; advisors do Supabase sem alertas de segurança.
- [ ] Fluxo completo E2E: buscar → adicionar → checkout → pedido aparece no admin → status muda.

## Restrições
- Dados pessoais mínimos (ver `supabase-security-lgpd`). Não armazenar dados de cartão.
