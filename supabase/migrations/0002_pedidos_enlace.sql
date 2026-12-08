-- SumoDesign · Sprint 2: crear pedido (H1), enlace único (H15) e inscripción del grupo (H2).
-- El grupo NO tiene acceso directo a las tablas: solo a estas dos funciones, que validan todo en la base.

-- El taller y el enlace se asignan solos al crear el pedido.
alter table pedidos alter column taller_id set default mi_taller();
alter table pedidos alter column slug set default substr(replace(gen_random_uuid()::text,'-',''),1,12);

-- Plan Gratis: máximo 2 pedidos activos (se valida también aquí, no solo en pantalla).
create function limitar_plan() returns trigger language plpgsql security definer set search_path = public
as $$ declare p plan_taller; n int; begin
  select plan into p from talleres where id = new.taller_id;
  select count(*) into n from pedidos where taller_id = new.taller_id and estado <> 'cobrado';
  if p = 'gratis' and n >= 2 then raise exception 'limite_plan'; end if;
  return new; end $$;
create trigger limite_plan before insert on pedidos for each row execute function limitar_plan();

-- Datos públicos de un pedido, por enlace. No expone integrantes, pagos ni datos del taller más allá del nombre.
create function pedido_publico(p_slug text) returns json language sql stable security definer set search_path = public
as $$ select json_build_object(
    'nombre', p.nombre, 'producto', p.producto, 'precio', p.precio_unitario, 'fecha_corte', p.fecha_corte,
    'estado', p.estado, 'taller', t.nombre,
    'abierto', (p.estado = 'cotizado' and p.fecha_corte >= current_date),
    'integrantes', (select count(*) from integrantes i where i.pedido_id = p.id))
  from pedidos p join talleres t on t.id = p.taller_id where p.slug = p_slug $$;

-- Inscripción del integrante (nombre, talla, nombre en la espalda, detalle). Devuelve el id del integrante.
create function inscribir_integrante(p_slug text, p_nombre text, p_talla text, p_espalda text, p_detalle text)
returns uuid language plpgsql security definer set search_path = public
as $$ declare ped pedidos; nuevo uuid; begin
  select * into ped from pedidos where slug = p_slug;
  if not found then raise exception 'enlace_invalido'; end if;
  if ped.estado <> 'cotizado' or ped.fecha_corte < current_date then raise exception 'pedido_cerrado'; end if;
  if length(trim(coalesce(p_nombre,''))) < 2 or length(p_nombre) > 80 then raise exception 'nombre_invalido'; end if;
  if p_talla not in ('XS','S','M','L','XL','XXL') then raise exception 'talla_invalida'; end if;
  if exists (select 1 from integrantes where pedido_id = ped.id and lower(nombre) = lower(trim(p_nombre))) then
    raise exception 'nombre_repetido'; end if;
  insert into integrantes (pedido_id, nombre, talla, nombre_espalda, detalle)
  values (ped.id, trim(p_nombre), p_talla, nullif(trim(left(p_espalda,40)),''), nullif(trim(left(p_detalle,200)),''))
  returning id into nuevo;
  return nuevo; end $$;

grant execute on function pedido_publico(text), inscribir_integrante(text,text,text,text,text) to anon, authenticated;
