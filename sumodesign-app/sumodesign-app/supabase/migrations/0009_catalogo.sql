-- SumoDesign · Sprint 6: catálogo de productos (precio, costo, ganancia).
create table productos (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null default mi_taller() references talleres(id) on delete cascade,
  nombre text not null, codigo text, categoria text not null default 'Franelas', descripcion text,
  precio numeric(10,2) not null check (precio > 0), costo numeric(10,2) not null default 0 check (costo >= 0),
  estado text not null default 'publicado' check (estado in ('publicado','borrador')),
  created_at timestamptz not null default now());
alter table productos enable row level security;
create policy propio on productos for all using (taller_id = mi_taller()) with check (taller_id = mi_taller());

-- El pedido guarda el costo del producto al crearse, para calcular la ganancia estimada.
alter table pedidos add column if not exists costo_unitario numeric(10,2) not null default 0;

-- Cualquier producto cuyo nombre empiece por "Franela" descuenta del artículo "Franela" por talla.
create or replace function consumo_pedido(p_pedido uuid) returns table (articulo text, variante text, necesario int, disponible int)
language sql stable set search_path = public as $$
  with n as (
    select case when p.producto ilike 'Franela%' then 'Franela' else p.producto end as art,
           case when p.producto ilike 'Franela%' then i.talla else null end as var,
           count(*)::int as cant, p.taller_id as tid
    from pedidos p join integrantes i on i.pedido_id = p.id where p.id = p_pedido group by 1, 2, 4)
  select n.art, n.var, n.cant, coalesce(inv.stock, 0)
  from n left join inventario inv on inv.taller_id = n.tid and inv.articulo = n.art and coalesce(inv.variante, '') = coalesce(n.var, '')
  order by n.art, n.var $$;
