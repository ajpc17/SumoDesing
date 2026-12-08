-- SumoDesign · Sprint 5: acceso de la coordinadora por enlace propio (sin cuenta).
-- Cada pedido tiene un código secreto para la coordinadora; solo puede ver ese pedido, nunca las tablas.
alter table pedidos add column if not exists coord_token text unique default substr(replace(gen_random_uuid()::text,'-',''),1,16);
update pedidos set coord_token = substr(replace(gen_random_uuid()::text,'-',''),1,16) where coord_token is null;
alter table pedidos alter column coord_token set not null;
alter table pedidos add column if not exists diseno_correccion text;

create function coord_pedido(p_token text) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('nombre', p.nombre, 'producto', p.producto, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte,
    'diseno', p.diseno, 'aprobado_at', p.diseno_aprobado_at, 'correccion', p.diseno_correccion, 'slug', p.slug, 'coordinadora', p.coordinadora_nombre, 'taller', t.nombre,
    'integrantes', coalesce((select json_agg(json_build_object('nombre', i.nombre, 'talla', i.talla, 'estado',
        case when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'por_confirmar') then 'por_confirmar'
             when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'pagado') then 'pagado'
             when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'rechazado') then 'rechazado' else 'por_pagar' end) order by i.created_at)
      from integrantes i where i.pedido_id = p.id), '[]'::json))
  from pedidos p join talleres t on t.id = p.taller_id where p.coord_token = p_token $$;

create function coord_aprobar_diseno(p_token text) returns void language plpgsql security definer set search_path = public as $$
declare ped pedidos;
begin
  select * into ped from pedidos where coord_token = p_token;
  if not found then raise exception 'acceso_denegado'; end if;
  if ped.estado not in ('cotizado','anticipo_recibido') then raise exception 'pedido_cerrado'; end if;
  update pedidos set diseno_aprobado_at = coalesce(diseno_aprobado_at, now()), diseno_aprobado_por = 'coordinadora', diseno_correccion = null where id = ped.id;
end $$;

create function coord_pedir_correccion(p_token text, p_nota text) returns void language plpgsql security definer set search_path = public as $$
declare ped pedidos;
begin
  select * into ped from pedidos where coord_token = p_token;
  if not found then raise exception 'acceso_denegado'; end if;
  if ped.estado not in ('cotizado','anticipo_recibido') then raise exception 'pedido_cerrado'; end if;
  if length(trim(coalesce(p_nota,''))) < 5 then raise exception 'nota_invalida'; end if;
  update pedidos set diseno_correccion = trim(left(p_nota, 500)), diseno_aprobado_at = null, diseno_aprobado_por = null where id = ped.id;
end $$;

-- Repetir pedido: copia producto, diseño y precio; sin integrantes ni pagos. Devuelve el código de la coordinadora del nuevo pedido.
create function coord_repetir(p_token text, p_fecha date) returns text language plpgsql security definer set search_path = public as $$
declare ped pedidos; nuevo text;
begin
  select * into ped from pedidos where coord_token = p_token;
  if not found then raise exception 'acceso_denegado'; end if;
  if p_fecha is null or p_fecha < current_date then raise exception 'fecha_invalida'; end if;
  insert into pedidos (taller_id, nombre, coordinadora_nombre, coordinadora_email, producto, diseno, precio_unitario, fecha_corte, diseno_aprobado_at, diseno_aprobado_por)
  values (ped.taller_id, left(ped.nombre, 60) || ' (repetido)', ped.coordinadora_nombre, ped.coordinadora_email, ped.producto, ped.diseno, ped.precio_unitario, p_fecha, ped.diseno_aprobado_at, ped.diseno_aprobado_por)
  returning coord_token into nuevo;
  return nuevo;
end $$;
grant execute on function coord_pedido(text), coord_aprobar_diseno(text), coord_pedir_correccion(text,text), coord_repetir(text,date) to anon, authenticated;
