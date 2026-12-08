-- SumoDesign · 0006: el historial de inventario registra lo que realmente se descontó.
-- (Antes, si el stock no alcanzaba y se continuaba de todos modos, el movimiento decía "−8" aunque el stock solo bajaba a 0.)
create or replace function pasar_a_produccion(p_pedido uuid, p_forzar boolean default false) returns void language plpgsql set search_path = public as $$
declare ped pedidos; c record; faltan boolean; descontado int;
begin
  select * into ped from pedidos where id = p_pedido;
  if not found then raise exception 'pedido_no_encontrado'; end if;
  if ped.estado <> 'anticipo_recibido' then raise exception 'estado_invalido'; end if;
  if ped.diseno_aprobado_at is null then raise exception 'diseno_sin_aprobar'; end if;
  if not exists (select 1 from integrantes where pedido_id = p_pedido) then raise exception 'sin_integrantes'; end if;
  select exists (select 1 from consumo_pedido(p_pedido) x where x.disponible < x.necesario) into faltan;
  if faltan and not p_forzar then raise exception 'stock_insuficiente'; end if;
  for c in select * from consumo_pedido(p_pedido) loop
    descontado := least(c.necesario, c.disponible);
    update inventario set stock = stock - descontado
      where taller_id = ped.taller_id and articulo = c.articulo and coalesce(variante, '') = coalesce(c.variante, '');
    if descontado > 0 then
      insert into movimientos_inventario (taller_id, articulo, variante, cantidad, motivo, pedido_id)
      values (ped.taller_id, c.articulo, c.variante, -descontado,
              'Producción: ' || ped.nombre || case when descontado < c.necesario then ' (faltaron ' || (c.necesario - descontado) || ')' else '' end, ped.id);
    end if;
  end loop;
  perform set_config('sumo.paso_ok', 'on', true);
  update pedidos set estado = 'en_produccion' where id = p_pedido;
end $$;
