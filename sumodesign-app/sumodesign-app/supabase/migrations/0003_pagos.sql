-- SumoDesign · Sprint 3: anticipo con comprobante (integrante) y confirmación de pagos (taller).
alter table metodos_pago alter column taller_id set default mi_taller();

-- Bucket privado para comprobantes: el grupo solo puede subir; solo el taller dueño del pedido puede verlos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes','comprobantes',false,5242880, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;
create policy comprobantes_subir on storage.objects for insert to anon, authenticated with check (bucket_id = 'comprobantes');
create policy comprobantes_ver on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and (storage.foldername(name))[1] in (select id::text from pedidos where taller_id = mi_taller()));

-- Estado del integrante (su inscripción, pagos y formas de pago activas). Solo con el id del integrante.
create function mi_estado(p_integrante uuid) returns json language sql stable security definer set search_path = public
as $$ select json_build_object(
  'integrante', json_build_object('id', i.id, 'nombre', i.nombre, 'talla', i.talla),
  'pedido', json_build_object('id', p.id, 'nombre', p.nombre, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte),
  'pagos', coalesce((select json_agg(json_build_object('monto', g.monto, 'metodo', g.metodo, 'estado', g.estado, 'motivo', g.motivo_rechazo) order by g.created_at desc)
                     from pagos g where g.integrante_id = i.id), '[]'::json),
  'metodos', coalesce((select json_agg(json_build_object('tipo', m.tipo, 'texto', m.datos->>'texto'))
                     from metodos_pago m where m.taller_id = p.taller_id and m.activo), '[]'::json))
  from integrantes i join pedidos p on p.id = i.pedido_id where i.id = p_integrante $$;

-- Registro del anticipo. Todas las reglas se validan aquí.
create function registrar_pago(p_integrante uuid, p_monto numeric, p_metodo text, p_referencia text, p_comprobante text)
returns uuid language plpgsql security definer set search_path = public
as $$ declare i integrantes; ped pedidos; ya numeric; nuevo uuid; ref text := nullif(trim(coalesce(p_referencia,'')),'');
begin
  select * into i from integrantes where id = p_integrante;
  if not found then raise exception 'integrante_invalido'; end if;
  select * into ped from pedidos where id = i.pedido_id;
  if ped.estado not in ('cotizado','anticipo_recibido') then raise exception 'pedido_cerrado'; end if;
  if p_metodo not in ('pago_movil','transferencia','binance','zelle','efectivo') then raise exception 'metodo_invalido'; end if;
  if p_monto is null or p_monto <= 0 then raise exception 'monto_invalido'; end if;
  select coalesce(sum(monto),0) into ya from pagos where integrante_id = i.id and estado <> 'rechazado';
  if ya + p_monto > ped.precio_unitario then raise exception 'monto_excedido'; end if;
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
grant execute on function mi_estado(uuid), registrar_pago(uuid,numeric,text,text,text) to anon, authenticated;
