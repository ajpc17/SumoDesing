-- SumoDesign · 0005: cierra huecos del flujo (revisión de los Sprints 3 y 4).

-- 1. Al confirmar el primer pago, el pedido pasa solo a "Anticipo recibido" (como en el prototipo).
create function anticipo_al_confirmar() returns trigger language plpgsql set search_path = public as $$
begin
  if new.estado = 'pagado' and old.estado is distinct from 'pagado' then
    update pedidos set estado = 'anticipo_recibido' where id = new.pedido_id and estado = 'cotizado';
  end if;
  return new;
end $$;
create trigger pago_confirmado after update of estado on pagos for each row execute function anticipo_al_confirmar();

-- 2. El estado solo avanza de a un paso (sin saltos ni retrocesos) y "En producción" solo con pasar_a_produccion().
create or replace function proteger_produccion() returns trigger language plpgsql as $$
declare orden text[] := array['cotizado','anticipo_recibido','en_produccion','entregado','cobrado'];
begin
  if new.estado = old.estado then return new; end if;
  if array_position(orden, new.estado::text) <> array_position(orden, old.estado::text) + 1 then
    raise exception 'transicion_invalida'; end if;
  if new.estado = 'en_produccion' and coalesce(current_setting('sumo.paso_ok', true), '') <> 'on' then
    raise exception 'use_pasar_a_produccion'; end if;
  return new;
end $$;

-- 3. Comprobantes: solo se puede subir a la carpeta de un pedido real y abierto.
create function carpeta_valida(p_nombre text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from pedidos where id::text = (storage.foldername(p_nombre))[1] and estado in ('cotizado','anticipo_recibido')) $$;
grant execute on function carpeta_valida(text) to anon, authenticated;
drop policy comprobantes_subir on storage.objects;
create policy comprobantes_subir on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'comprobantes' and carpeta_valida(name));

-- 4. Tope de integrantes por pedido (anti-spam del enlace público).
create function limitar_integrantes() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from integrantes where pedido_id = new.pedido_id) >= 300 then raise exception 'pedido_lleno'; end if;
  return new;
end $$;
create trigger limite_integrantes before insert on integrantes for each row execute function limitar_integrantes();
