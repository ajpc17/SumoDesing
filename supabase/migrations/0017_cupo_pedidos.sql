-- SumoDesign · Cupo de pedidos del plan: cancelar ya no devuelve el cupo y se quita "Eliminar".
-- Un pedido ocupa un lugar del plan desde que se crea. El lugar se libera cuando el pedido
-- se cobra, o 30 días después de su creación si fue cancelado (así no se puede crear,
-- cancelar y volver a crear para esquivar el límite). Se puede ejecutar más de una vez.

create or replace function pedidos_en_cupo(p_taller uuid) returns int language sql stable security definer set search_path = public as $$
  select count(*)::int from pedidos
  where taller_id = p_taller and estado <> 'cobrado'
    and (cancelado_at is null or created_at > now() - interval '30 days') $$;

create or replace function mi_cupo() returns int language sql stable security definer set search_path = public as $$
  select pedidos_en_cupo(mi_taller()) $$;

create or replace function limitar_plan() returns trigger language plpgsql security definer set search_path = public as $$
declare p plan_taller; v date; n int;
begin
  select plan, plan_vence into p, v from talleres where id = new.taller_id;
  if p <> 'gratis' and v is not null and v < current_date then p := 'gratis'; end if;
  n := pedidos_en_cupo(new.taller_id);
  if (p = 'gratis' and n >= 2) or (p = 'basico' and n >= 10) then raise exception 'limite_plan'; end if;
  return new;
end $$;

-- Eliminar un pedido ya no existe: devolvía el cupo. Para corregir un error se usa Editar.
drop function if exists eliminar_pedido(uuid);

revoke execute on function pedidos_en_cupo(uuid) from public, anon, authenticated;
revoke execute on function mi_cupo() from public, anon;
grant execute on function mi_cupo() to authenticated;
