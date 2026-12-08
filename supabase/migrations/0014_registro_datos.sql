-- Sprint 9b: "Soy yo" ya no pierde los datos que el integrante escribió de nuevo, y la referencia es obligatoria. Se puede repetir.
create or replace function actualizar_integrante(p_id uuid, p_talla text, p_espalda text, p_detalle text) returns void
language plpgsql security definer set search_path = public as $$
declare i integrantes; ped pedidos;
begin
  select * into i from integrantes where id = p_id;
  if not found then raise exception 'integrante_invalido'; end if;
  select * into ped from pedidos where id = i.pedido_id;
  if ped.estado not in ('cotizado','anticipo_recibido') or ped.fecha_corte < current_date then raise exception 'pedido_cerrado'; end if;
  if nullif(trim(coalesce(p_talla,'')),'') is not null then
    if p_talla not in ('XS','S','M','L','XL','XXL') then raise exception 'talla_invalida'; end if;
    if p_talla <> i.talla and exists (select 1 from pagos where integrante_id = i.id and estado = 'pagado') then raise exception 'talla_bloqueada'; end if;
    update integrantes set talla = p_talla where id = p_id;
  end if;
  update integrantes set
    nombre_espalda = coalesce(nullif(trim(left(coalesce(p_espalda,''),40)),''), nombre_espalda),
    detalle = coalesce(nullif(trim(left(coalesce(p_detalle,''),200)),''), detalle)
  where id = p_id;
end $$;
grant execute on function actualizar_integrante(uuid,text,text,text) to anon, authenticated;

-- Todo pago que no sea en efectivo debe traer referencia (los pagos anteriores no se tocan).
do $$ begin
  alter table pagos add constraint pagos_referencia_obligatoria check (metodo = 'efectivo' or length(trim(coalesce(referencia,''))) >= 4) not valid;
exception when duplicate_object then null; end $$;
