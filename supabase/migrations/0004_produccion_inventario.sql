-- SumoDesign · Sprint 4: inventario, reglas de paso a producción y hoja de producción.
alter table inventario alter column taller_id set default mi_taller();
create unique index inventario_unico on inventario (taller_id, articulo, coalesce(variante, ''));

create table movimientos_inventario (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null default mi_taller() references talleres(id) on delete cascade,
  articulo text not null, variante text, cantidad integer not null, motivo text not null,
  pedido_id uuid references pedidos(id) on delete set null, created_at timestamptz not null default now());
alter table movimientos_inventario enable row level security;
create policy propio on movimientos_inventario for all using (taller_id = mi_taller()) with check (taller_id = mi_taller());

-- Qué prendas necesita un pedido (una por integrante) y cuánto hay en stock.
-- Franelas se descuentan por talla; los demás productos, por nombre.
create function consumo_pedido(p_pedido uuid) returns table (articulo text, variante text, necesario int, disponible int)
language sql stable set search_path = public as $$
  with n as (
    select case when p.producto = 'Franela personalizada' then 'Franela' else p.producto end as art,
           case when p.producto = 'Franela personalizada' then i.talla else null end as var,
           count(*)::int as cant, p.taller_id as tid
    from pedidos p join integrantes i on i.pedido_id = p.id where p.id = p_pedido group by 1, 2, 4)
  select n.art, n.var, n.cant, coalesce(inv.stock, 0)
  from n left join inventario inv on inv.taller_id = n.tid and inv.articulo = n.art and coalesce(inv.variante, '') = coalesce(n.var, '')
  order by n.art, n.var $$;

-- Ajuste manual de stock con registro del movimiento.
create function ajustar_stock(p_id uuid, p_delta int, p_motivo text) returns void language plpgsql set search_path = public as $$
declare inv inventario;
begin
  select * into inv from inventario where id = p_id;
  if not found then raise exception 'articulo_no_encontrado'; end if;
  if p_delta = 0 then raise exception 'ajuste_invalido'; end if;
  if inv.stock + p_delta < 0 then raise exception 'stock_negativo'; end if;
  update inventario set stock = stock + p_delta where id = p_id;
  insert into movimientos_inventario (taller_id, articulo, variante, cantidad, motivo)
  values (inv.taller_id, inv.articulo, inv.variante, p_delta, coalesce(nullif(trim(p_motivo), ''), 'Ajuste manual'));
end $$;

-- Paso a producción: exige anticipo recibido y diseño aprobado; avisa si falta stock (p_forzar lo ignora) y descuenta el inventario.
create function pasar_a_produccion(p_pedido uuid, p_forzar boolean default false) returns void language plpgsql set search_path = public as $$
declare ped pedidos; c record; faltan boolean;
begin
  select * into ped from pedidos where id = p_pedido;
  if not found then raise exception 'pedido_no_encontrado'; end if;
  if ped.estado <> 'anticipo_recibido' then raise exception 'estado_invalido'; end if;
  if ped.diseno_aprobado_at is null then raise exception 'diseno_sin_aprobar'; end if;
  if not exists (select 1 from integrantes where pedido_id = p_pedido) then raise exception 'sin_integrantes'; end if;
  select exists (select 1 from consumo_pedido(p_pedido) x where x.disponible < x.necesario) into faltan;
  if faltan and not p_forzar then raise exception 'stock_insuficiente'; end if;
  for c in select * from consumo_pedido(p_pedido) loop
    update inventario set stock = greatest(stock - c.necesario, 0)
      where taller_id = ped.taller_id and articulo = c.articulo and coalesce(variante, '') = coalesce(c.variante, '');
    insert into movimientos_inventario (taller_id, articulo, variante, cantidad, motivo, pedido_id)
    values (ped.taller_id, c.articulo, c.variante, -c.necesario, 'Producción: ' || ped.nombre, ped.id);
  end loop;
  perform set_config('sumo.paso_ok', 'on', true);
  update pedidos set estado = 'en_produccion' where id = p_pedido;
end $$;

-- Nadie puede saltarse las reglas actualizando el estado directamente.
create function proteger_produccion() returns trigger language plpgsql as $$
begin
  if new.estado = 'en_produccion' and old.estado is distinct from 'en_produccion' and coalesce(current_setting('sumo.paso_ok', true), '') <> 'on'
  then raise exception 'use_pasar_a_produccion'; end if;
  return new;
end $$;
create trigger proteger_produccion before update of estado on pedidos for each row execute function proteger_produccion();
