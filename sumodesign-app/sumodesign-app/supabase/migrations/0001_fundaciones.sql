-- SumoDesign · Sprint 1: tablas base, seguridad por filas (RNF-03) y alta automática del taller (H14).
create type plan_taller as enum ('gratis','basico','pro');
create type estado_pedido as enum ('cotizado','anticipo_recibido','en_produccion','entregado','cobrado');
create type estado_pago as enum ('por_confirmar','pagado','rechazado');

create table talleres (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users(id) on delete cascade,
  nombre text not null, ciudad text, plan plan_taller not null default 'gratis',
  created_at timestamptz not null default now());

create table metodos_pago (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null references talleres(id) on delete cascade,
  tipo text not null check (tipo in ('pago_movil','transferencia','binance','zelle','efectivo')),
  activo boolean not null default false, datos jsonb not null default '{}',
  unique (taller_id, tipo));

create table pedidos (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null references talleres(id) on delete cascade,
  nombre text not null, coordinadora_nombre text, coordinadora_email text,
  producto text not null, diseno text, precio_unitario numeric(10,2) not null,
  fecha_corte date not null, estado estado_pedido not null default 'cotizado',
  slug text not null unique, diseno_aprobado_at timestamptz, diseno_aprobado_por text,
  created_at timestamptz not null default now());

create table integrantes (
  id uuid primary key default gen_random_uuid(),
  pedido_id uuid not null references pedidos(id) on delete cascade,
  nombre text not null, talla text not null check (talla in ('XS','S','M','L','XL','XXL')),
  nombre_espalda text, detalle text, created_at timestamptz not null default now());

create table pagos (
  id uuid primary key default gen_random_uuid(),
  integrante_id uuid not null references integrantes(id) on delete cascade,
  pedido_id uuid not null references pedidos(id) on delete cascade,
  monto numeric(10,2) not null check (monto > 0), metodo text not null,
  referencia text, comprobante_path text, estado estado_pago not null default 'por_confirmar',
  motivo_rechazo text, created_at timestamptz not null default now(),
  unique (pedido_id, referencia));

create table inventario (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null references talleres(id) on delete cascade,
  articulo text not null, variante text, stock integer not null default 0, minimo integer not null default 0);

-- Cada dueño solo ve y modifica los datos de su taller. El acceso del grupo por enlace
-- se hará desde la API con la clave de servicio (Sprint 2), nunca desde el navegador.
alter table talleres enable row level security;
alter table metodos_pago enable row level security;
alter table pedidos enable row level security;
alter table integrantes enable row level security;
alter table pagos enable row level security;
alter table inventario enable row level security;

create function mi_taller() returns uuid language sql stable security definer set search_path = public
as $$ select id from talleres where owner_id = auth.uid() $$;

create policy propio on talleres for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy propio on metodos_pago for all using (taller_id = mi_taller()) with check (taller_id = mi_taller());
create policy propio on pedidos for all using (taller_id = mi_taller()) with check (taller_id = mi_taller());
create policy propio on inventario for all using (taller_id = mi_taller()) with check (taller_id = mi_taller());
create policy propio on integrantes for all using (pedido_id in (select id from pedidos where taller_id = mi_taller()));
create policy propio on pagos for all using (pedido_id in (select id from pedidos where taller_id = mi_taller()));

-- Al registrarse (correo o Google) se crea el taller con plan Gratis.
create function crear_taller_al_registrarse() returns trigger language plpgsql security definer set search_path = public
as $$ begin
  insert into talleres (owner_id, nombre)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'taller',''), split_part(new.email,'@',1)));
  return new; end $$;
create trigger al_registrarse after insert on auth.users for each row execute function crear_taller_al_registrarse();
