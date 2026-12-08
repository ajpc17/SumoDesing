-- Sprint 9c: cobrar el saldo. El integrante puede pagar el resto después de producción y el dueño puede registrar pagos. Se puede repetir.
create or replace function mi_estado(p_integrante uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'integrante', json_build_object('id', i.id, 'nombre', i.nombre, 'talla', i.talla, 'nombre_espalda', i.nombre_espalda, 'detalle', i.detalle),
    'pedido', json_build_object('cancelado', (p.cancelado_at is not null), 'id', p.id, 'nombre', p.nombre, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte),
    'pagos', coalesce((select json_agg(json_build_object('monto', g.monto, 'metodo', g.metodo, 'estado', g.estado, 'motivo', g.motivo_rechazo, 'referencia', g.referencia) order by g.created_at desc)
                       from pagos g where g.integrante_id = i.id), '[]'::json),
    'metodos', coalesce((select json_agg(json_build_object('tipo', m.tipo, 'texto', m.datos->>'texto'))
                       from metodos_pago m where m.taller_id = p.taller_id and m.activo), '[]'::json))
  from integrantes i join pedidos p on p.id = i.pedido_id where i.id = p_integrante $$;

create or replace function registrar_pago(p_integrante uuid, p_monto numeric, p_metodo text, p_referencia text, p_comprobante text)
returns uuid language plpgsql security definer set search_path = public
as $$ declare i integrantes; ped pedidos; ya numeric; nuevo uuid; ref text := nullif(trim(coalesce(p_referencia,'')),'');
begin
  select * into i from integrantes where id = p_integrante;
  if not found then raise exception 'integrante_invalido'; end if;
  select * into ped from pedidos where id = i.pedido_id;
  if ped.cancelado_at is not null or ped.estado not in ('cotizado','anticipo_recibido','en_produccion','entregado') then raise exception 'pedido_cerrado'; end if;
  if p_metodo not in ('pago_movil','transferencia','binance','zelle','efectivo') then raise exception 'metodo_invalido'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'monto_invalido'; end if;
  select coalesce(sum(monto),0) into ya from pagos where integrante_id = i.id and estado <> 'rechazado';
  if ya + p_monto > ped.precio_unitario + 0.001 then raise exception 'monto_excedido'; end if;
  if p_metodo <> 'efectivo' then
    if ref is null or length(ref) < 4 then raise exception 'referencia_invalida'; end if;
    if p_comprobante is null then raise exception 'comprobante_requerido'; end if;
  end if;
  if p_comprobante is not null and p_comprobante not like ped.id::text || '/%' then raise exception 'comprobante_invalido'; end if;
  insert into pagos (integrante_id, pedido_id, monto, metodo, referencia, comprobante_path)
  values (i.id, ped.id, p_monto, p_metodo, ref, p_comprobante) returning id into nuevo;
  return nuevo;
exception when unique_violation then raise exception 'referencia_repetida';
end $$;

-- El dueño registra un pago directamente (por ejemplo el saldo en efectivo al entregar). Queda como pagado.
create or replace function registrar_pago_taller(p_integrante uuid, p_monto numeric, p_metodo text, p_referencia text)
returns uuid language plpgsql security definer set search_path = public
as $$ declare i integrantes; ped pedidos; ya numeric; nuevo uuid; ref text := nullif(trim(coalesce(p_referencia,'')),'');
begin
  select * into i from integrantes where id = p_integrante;
  if not found then raise exception 'integrante_invalido'; end if;
  select * into ped from pedidos where id = i.pedido_id and taller_id = mi_taller();
  if not found then raise exception 'no_autorizado'; end if;
  if ped.cancelado_at is not null then raise exception 'pedido_cancelado'; end if;
  if p_metodo not in ('pago_movil','transferencia','binance','zelle','efectivo') then raise exception 'metodo_invalido'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'monto_invalido'; end if;
  select coalesce(sum(monto),0) into ya from pagos where integrante_id = i.id and estado <> 'rechazado';
  if ya + p_monto > ped.precio_unitario + 0.001 then raise exception 'monto_excedido'; end if;
  if p_metodo <> 'efectivo' and (ref is null or length(ref) < 4) then raise exception 'referencia_invalida'; end if;
  insert into pagos (integrante_id, pedido_id, monto, metodo, referencia, estado) values (i.id, ped.id, p_monto, p_metodo, ref, 'pagado') returning id into nuevo;
  if ped.estado = 'cotizado' then update pedidos set estado = 'anticipo_recibido' where id = ped.id; end if;
  return nuevo;
exception when unique_violation then raise exception 'referencia_repetida';
end $$;
revoke execute on function registrar_pago_taller(uuid,numeric,text,text) from public, anon;
grant execute on function registrar_pago_taller(uuid,numeric,text,text) to authenticated;
grant execute on function registrar_pago(uuid,numeric,text,text,text), mi_estado(uuid) to anon, authenticated;
