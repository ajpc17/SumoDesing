-- SumoDesign · Administración de pagos de planes (solo para el dueño de SumoDesign).
-- La cuenta administradora se ata al ID interno del usuario (no al correo escrito), y solo si su correo está confirmado.
-- IMPORTANTE: esa cuenta ya debe existir (haber entrado al menos una vez) antes de ejecutar este script.
create table if not exists administradores (user_id uuid primary key references auth.users(id) on delete cascade);
alter table administradores enable row level security;   -- sin políticas: nadie puede leerla desde la aplicación
insert into administradores (user_id)
  select id from auth.users where lower(email) = 'arnaldoperdomo156@gmail.com' and email_confirmed_at is not null
  on conflict do nothing;

create or replace function es_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from administradores where user_id = auth.uid()) $$;

-- Una referencia de pago solo puede usarse una vez (salvo que la solicitud haya sido rechazada).
create unique index if not exists solicitudes_plan_referencia_unica on solicitudes_plan (lower(trim(referencia))) where estado <> 'rechazada';

create or replace function admin_solicitudes() returns table (id uuid, taller text, correo text, plan text, monto numeric, referencia text, estado text, created_at timestamptz)
language plpgsql security definer set search_path = public as $$
begin
  if not es_admin() then raise exception 'no_autorizado'; end if;
  return query select s.id, t.nombre, u.email::text, s.plan::text, s.monto, s.referencia, s.estado, s.created_at
    from solicitudes_plan s join talleres t on t.id = s.taller_id join auth.users u on u.id = t.owner_id
    order by (s.estado = 'pendiente') desc, s.created_at desc;
end $$;

create or replace function admin_resolver_solicitud(p_id uuid, p_aprobar boolean) returns void language plpgsql security definer set search_path = public as $$
declare s solicitudes_plan; t talleres;
begin
  if not es_admin() then raise exception 'no_autorizado'; end if;
  select * into s from solicitudes_plan where id = p_id and estado = 'pendiente';
  if not found then raise exception 'solicitud_no_pendiente'; end if;
  if p_aprobar then
    select * into t from talleres where id = s.taller_id;
    -- Si renueva el mismo plan antes de vencer, se suman 30 días al vencimiento actual; si cambia de plan, 30 días desde hoy.
    update talleres set plan = s.plan,
      plan_vence = case when t.plan = s.plan and t.plan_vence is not null and t.plan_vence > current_date then t.plan_vence + 30 else current_date + 30 end
      where id = s.taller_id;
    update solicitudes_plan set estado = 'aprobada' where id = p_id;
  else
    update solicitudes_plan set estado = 'rechazada' where id = p_id;
  end if;
end $$;
revoke execute on function es_admin(), admin_solicitudes(), admin_resolver_solicitud(uuid, boolean) from public, anon;
grant execute on function es_admin(), admin_solicitudes(), admin_resolver_solicitud(uuid, boolean) to authenticated;
