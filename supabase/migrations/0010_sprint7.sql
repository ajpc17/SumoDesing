-- SumoDesign · Sprint 7 (seguro de repetir): imagen del diseño, recuperar registro, motivo de rechazo para la coordinadora,
-- tasa automática del BCV, planes con pago por Binance y protección del plan.

-- 1) Seguridad: el dueño ya NO puede cambiarse el plan desde el navegador. Solo estos campos son editables.
alter table talleres add column if not exists tasa_bs numeric(12,2) not null default 934.29;
alter table talleres add column if not exists tasa_auto boolean not null default true;
alter table talleres add column if not exists plan_vence date;
revoke update on talleres from anon, authenticated;
grant update (nombre, ciudad, tasa_bs, tasa_auto) on talleres to authenticated;

-- 2) Límites por plan: Gratis 2, Básico 10, Pro sin límite.
create or replace function limitar_plan() returns trigger language plpgsql security definer set search_path = public as $$
declare p plan_taller; n int;
begin
  select plan into p from talleres where id = new.taller_id;
  select count(*) into n from pedidos where taller_id = new.taller_id and estado <> 'cobrado';
  if (p = 'gratis' and n >= 2) or (p = 'basico' and n >= 10) then raise exception 'limite_plan'; end if;
  return new;
end $$;

-- 3) Imagen del diseño (la sube el taller; la coordinadora la ve y la aprueba).
alter table pedidos add column if not exists diseno_imagen text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('disenos','disenos',true,5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];
drop policy if exists disenos_subir on storage.objects;
create policy disenos_subir on storage.objects for insert to authenticated
  with check (bucket_id = 'disenos' and (storage.foldername(name))[1] in (select id::text from pedidos where taller_id = mi_taller()));

-- 4) La coordinadora ve el motivo del rechazo y la imagen del diseño.
create or replace function coord_pedido(p_token text) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('nombre', p.nombre, 'producto', p.producto, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte,
    'diseno', p.diseno, 'diseno_imagen', p.diseno_imagen, 'aprobado_at', p.diseno_aprobado_at, 'correccion', p.diseno_correccion, 'slug', p.slug, 'coordinadora', p.coordinadora_nombre, 'taller', t.nombre,
    'integrantes', coalesce((select json_agg(json_build_object('nombre', i.nombre, 'talla', i.talla,
        'estado', case when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'por_confirmar') then 'por_confirmar'
                       when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'pagado') then 'pagado'
                       when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'rechazado') then 'rechazado' else 'por_pagar' end,
        'motivo', (select g.motivo_rechazo from pagos g where g.integrante_id = i.id and g.estado = 'rechazado'
                   and not exists (select 1 from pagos h where h.integrante_id = i.id and h.estado in ('pagado','por_confirmar'))
                   order by g.created_at desc limit 1)) order by i.created_at)
      from integrantes i where i.pedido_id = p.id), '[]'::json))
  from pedidos p join talleres t on t.id = p.taller_id where p.coord_token = p_token $$;

create or replace function coord_aprobar_diseno(p_token text) returns void language plpgsql security definer set search_path = public as $$
declare ped pedidos;
begin
  select * into ped from pedidos where coord_token = p_token;
  if not found then raise exception 'acceso_denegado'; end if;
  if ped.estado not in ('cotizado','anticipo_recibido') then raise exception 'pedido_cerrado'; end if;
  if ped.diseno_imagen is null then raise exception 'sin_imagen'; end if;
  update pedidos set diseno_aprobado_at = coalesce(diseno_aprobado_at, now()), diseno_aprobado_por = 'coordinadora', diseno_correccion = null where id = ped.id;
end $$;

-- 5) Recuperar el registro de un integrante ya inscrito (otro teléfono o navegador), para volver a registrar un anticipo.
create or replace function recuperar_integrante(p_slug text, p_nombre text) returns uuid language plpgsql stable security definer set search_path = public as $$
declare r uuid;
begin
  select i.id into r from integrantes i join pedidos p on p.id = i.pedido_id where p.slug = p_slug and lower(i.nombre) = lower(trim(p_nombre));
  if r is null then raise exception 'no_encontrado'; end if;
  return r;
end $$;
grant execute on function recuperar_integrante(text, text), coord_pedido(text), coord_aprobar_diseno(text) to anon, authenticated;

-- 6) Cambio de plan con pago por Binance: el taller envía su referencia; tú confirmas el pago y activas el plan.
create table if not exists solicitudes_plan (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null default mi_taller() references talleres(id) on delete cascade,
  plan plan_taller not null check (plan in ('basico','pro')),
  monto numeric(10,2) not null, referencia text not null check (length(trim(referencia)) >= 6),
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  created_at timestamptz not null default now());
alter table solicitudes_plan enable row level security;
drop policy if exists ver on solicitudes_plan; drop policy if exists crear on solicitudes_plan;
create policy ver on solicitudes_plan for select using (taller_id = mi_taller());
create policy crear on solicitudes_plan for insert with check (taller_id = mi_taller() and estado = 'pendiente');

-- Solo tú (desde el SQL Editor) puedes activar un plan:  select aprobar_plan('<id de la solicitud>');
create or replace function aprobar_plan(p_solicitud uuid) returns void language plpgsql security definer set search_path = public as $$
declare s solicitudes_plan;
begin
  select * into s from solicitudes_plan where id = p_solicitud;
  if not found then raise exception 'solicitud_no_encontrada'; end if;
  update talleres set plan = s.plan, plan_vence = current_date + 30 where id = s.taller_id;
  update solicitudes_plan set estado = 'aprobada' where id = p_solicitud;
end $$;
revoke execute on function aprobar_plan(uuid) from public, anon, authenticated;
