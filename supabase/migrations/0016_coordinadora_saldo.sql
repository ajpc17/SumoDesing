-- SumoDesign · Sprint 9: la coordinadora ve los pagos parciales.
-- Antes, quien pagó solo la mitad aparecía como "Pagado". Ahora "pagado" significa
-- que cubrió todo el precio; quien pagó una parte aparece como "parcial" con su saldo.
-- Se puede ejecutar más de una vez.

create or replace function coord_pedido(p_token text) returns json language sql stable security definer set search_path = public as $$
  select json_build_object('nombre', p.nombre, 'producto', p.producto, 'precio', p.precio_unitario, 'estado', p.estado, 'fecha_corte', p.fecha_corte,
    'diseno', p.diseno, 'diseno_imagen', p.diseno_imagen, 'aprobado_at', p.diseno_aprobado_at, 'correccion', p.diseno_correccion, 'slug', p.slug, 'coordinadora', p.coordinadora_nombre, 'taller', t.nombre,
    'integrantes', coalesce((select json_agg(json_build_object('nombre', i.nombre, 'talla', i.talla,
        'estado', case when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'por_confirmar') then 'por_confirmar'
                       when coalesce((select sum(g.monto) from pagos g where g.integrante_id = i.id and g.estado = 'pagado'), 0) >= p.precio_unitario - 0.005 then 'pagado'
                       when coalesce((select sum(g.monto) from pagos g where g.integrante_id = i.id and g.estado = 'pagado'), 0) > 0 then 'parcial'
                       when exists (select 1 from pagos g where g.integrante_id = i.id and g.estado = 'rechazado') then 'rechazado' else 'por_pagar' end,
        'pagado', coalesce((select sum(g.monto) from pagos g where g.integrante_id = i.id and g.estado = 'pagado'), 0),
        'saldo', greatest(0, p.precio_unitario - coalesce((select sum(g.monto) from pagos g where g.integrante_id = i.id and g.estado = 'pagado'), 0)),
        'motivo', (select g.motivo_rechazo from pagos g where g.integrante_id = i.id and g.estado = 'rechazado'
                   and not exists (select 1 from pagos h where h.integrante_id = i.id and h.estado in ('pagado','por_confirmar'))
                   order by g.created_at desc limit 1)) order by i.created_at)
      from integrantes i where i.pedido_id = p.id), '[]'::json))
  from pedidos p join talleres t on t.id = p.taller_id where p.coord_token = p_token $$;

grant execute on function coord_pedido(text) to anon, authenticated;
