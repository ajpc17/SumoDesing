-- SumoDesign · Pantalla ordenada del integrante + corrección: el enlace del grupo sigue abierto después del primer pago.
-- Antes, al confirmarse el primer pago el pedido pasaba a "Anticipo recibido" y el enlace decía "ya cerró".
-- Ahora el grupo puede inscribirse y registrar pagos hasta la fecha de corte mientras el pedido esté en "Cotizado" o "Anticipo recibido".
create or replace function pedido_publico(p_slug text) returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'nombre', p.nombre, 'producto', p.producto, 'precio', p.precio_unitario, 'fecha_corte', p.fecha_corte, 'estado', p.estado, 'taller', t.nombre,
    'coordinadora', p.coordinadora_nombre, 'diseno', p.diseno, 'diseno_imagen', p.diseno_imagen,
    'abierto', (p.estado in ('cotizado','anticipo_recibido') and p.fecha_corte >= current_date),
    'integrantes', (select count(*) from integrantes i where i.pedido_id = p.id))
  from pedidos p join talleres t on t.id = p.taller_id where p.slug = p_slug $$;

create or replace function inscribir_integrante(p_slug text, p_nombre text, p_talla text, p_espalda text, p_detalle text)
returns uuid language plpgsql security definer set search_path = public as $$
declare ped pedidos; nuevo uuid;
begin
  select * into ped from pedidos where slug = p_slug;
  if not found then raise exception 'enlace_invalido'; end if;
  if ped.estado not in ('cotizado','anticipo_recibido') or ped.fecha_corte < current_date then raise exception 'pedido_cerrado'; end if;
  if length(trim(coalesce(p_nombre,''))) < 2 or length(p_nombre) > 80 then raise exception 'nombre_invalido'; end if;
  if p_talla not in ('XS','S','M','L','XL','XXL') then raise exception 'talla_invalida'; end if;
  if exists (select 1 from integrantes where pedido_id = ped.id and lower(nombre) = lower(trim(p_nombre))) then raise exception 'nombre_repetido'; end if;
  insert into integrantes (pedido_id, nombre, talla, nombre_espalda, detalle)
  values (ped.id, trim(p_nombre), p_talla, nullif(trim(left(p_espalda,40)),''), nullif(trim(left(p_detalle,200)),''))
  returning id into nuevo;
  return nuevo;
end $$;

-- El integrante ve su espalda, su detalle y la referencia de cada pago (para la pantalla de confirmación).
create or replace function mi_estado(p_integrante uuid) returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'integrante', json_build_object('id', i.id, 'nombre', i.nombre, 'talla', i.talla, 'nombre_espalda', i.nombre_espalda, 'detalle', i.detalle),
    'pedido', json_build_object('id', p.id, 'nombre', p.nombre, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte),
    'pagos', coalesce((select json_agg(json_build_object('monto', g.monto, 'metodo', g.metodo, 'estado', g.estado, 'motivo', g.motivo_rechazo, 'referencia', g.referencia) order by g.created_at desc)
                       from pagos g where g.integrante_id = i.id), '[]'::json),
    'metodos', coalesce((select json_agg(json_build_object('tipo', m.tipo, 'texto', m.datos->>'texto'))
                       from metodos_pago m where m.taller_id = p.taller_id and m.activo), '[]'::json))
  from integrantes i join pedidos p on p.id = i.pedido_id where i.id = p_integrante $$;
grant execute on function pedido_publico(text), inscribir_integrante(text,text,text,text,text), mi_estado(uuid) to anon, authenticated;
