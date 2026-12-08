-- Sprint 9: cancelar/eliminar/editar pedidos, planes anuales y vencimiento de plan. Se puede repetir sin problema.
alter table pedidos add column if not exists cancelado_at timestamptz;
alter table solicitudes_plan add column if not exists periodo text not null default 'mensual';

-- Límite del plan: un plan vencido cuenta como Gratis y los pedidos cancelados no cuentan.
create or replace function limitar_plan() returns trigger language plpgsql security definer set search_path = public as $$
declare p plan_taller; v date; n int;
begin
  select plan, plan_vence into p, v from talleres where id = new.taller_id;
  if p <> 'gratis' and v is not null and v < current_date then p := 'gratis'; end if;
  select count(*) into n from pedidos where taller_id = new.taller_id and estado <> 'cobrado' and cancelado_at is null;
  if (p = 'gratis' and n >= 2) or (p = 'basico' and n >= 10) then raise exception 'limite_plan'; end if;
  return new;
end $$;

create or replace function editar_pedido(p_id uuid, p_nombre text, p_corte date, p_coord text, p_precio numeric) returns void
language plpgsql security definer set search_path = public as $$
declare r pedidos;
begin
  select * into r from pedidos where id = p_id and taller_id = mi_taller();
  if not found then raise exception 'no_encontrado'; end if;
  if r.cancelado_at is not null or r.estado not in ('cotizado','anticipo_recibido') then raise exception 'no_editable'; end if;
  if length(trim(coalesce(p_nombre,''))) < 3 then raise exception 'nombre_invalido'; end if;
  if p_precio is null or p_precio <= 0 then raise exception 'precio_invalido'; end if;
  if p_precio <> r.precio_unitario and exists (select 1 from integrantes where pedido_id = p_id) then raise exception 'precio_bloqueado'; end if;
  update pedidos set nombre = trim(p_nombre), fecha_corte = p_corte, coordinadora_nombre = nullif(trim(coalesce(p_coord,'')),''), precio_unitario = p_precio where id = p_id;
end $$;

-- Cancelar conserva el historial y cierra el enlace del grupo (la fecha de corte pasa a ayer).
create or replace function cancelar_pedido(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare r pedidos;
begin
  select * into r from pedidos where id = p_id and taller_id = mi_taller();
  if not found then raise exception 'no_encontrado'; end if;
  if r.estado not in ('cotizado','anticipo_recibido') then raise exception 'no_editable'; end if;
  update pedidos set cancelado_at = now(), fecha_corte = least(fecha_corte, current_date - 1) where id = p_id and cancelado_at is null;
end $$;

-- Eliminar solo si no hay pagos confirmados.
create or replace function eliminar_pedido(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare r pedidos;
begin
  select * into r from pedidos where id = p_id and taller_id = mi_taller();
  if not found then raise exception 'no_encontrado'; end if;
  if r.estado not in ('cotizado','anticipo_recibido') then raise exception 'no_editable'; end if;
  if exists (select 1 from pagos where pedido_id = p_id and estado = 'pagado') then raise exception 'tiene_pagos'; end if;
  delete from pedidos where id = p_id;
end $$;
revoke execute on function editar_pedido(uuid,text,date,text,numeric), cancelar_pedido(uuid), eliminar_pedido(uuid) from public, anon;
grant execute on function editar_pedido(uuid,text,date,text,numeric), cancelar_pedido(uuid), eliminar_pedido(uuid) to authenticated;

-- Planes anuales: la solicitud guarda el período y al aprobar suma 365 días en vez de 30.
drop function if exists admin_solicitudes();
create or replace function admin_solicitudes() returns table (id uuid, taller text, correo text, plan text, monto numeric, referencia text, estado text, created_at timestamptz, periodo text)
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'no_autorizado'; end if;
  return query select s.id, t.nombre, u.email::text, s.plan::text, s.monto, s.referencia, s.estado, s.created_at, s.periodo
    from solicitudes_plan s join talleres t on t.id = s.taller_id join auth.users u on u.id = t.owner_id
    order by (s.estado = 'pendiente') desc, s.created_at desc;
end $$;
create or replace function admin_resolver_solicitud(p_id uuid, p_aprobar boolean) returns void language plpgsql security definer set search_path = public as $$
declare s solicitudes_plan; t talleres; d int;
begin
  if not es_admin() then raise exception 'no_autorizado'; end if;
  select * into s from solicitudes_plan where id = p_id and estado = 'pendiente';
  if not found then raise exception 'solicitud_no_pendiente'; end if;
  if p_aprobar then
    d := case when s.periodo = 'anual' then 365 else 30 end;
    select * into t from talleres where id = s.taller_id;
    update talleres set plan = s.plan,
      plan_vence = case when t.plan = s.plan and t.plan_vence is not null and t.plan_vence > current_date then t.plan_vence + d else current_date + d end
      where id = s.taller_id;
    update solicitudes_plan set estado = 'aprobada' where id = p_id;
  else update solicitudes_plan set estado = 'rechazada' where id = p_id; end if;
end $$;
revoke execute on function admin_solicitudes() from public, anon; grant execute on function admin_solicitudes() to authenticated;
