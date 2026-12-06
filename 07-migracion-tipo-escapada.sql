-- 07 · Sustituye el tipo «Otro» por «Escapada» (pueblos y ciudades que se visitan enteros)
-- Ejecutar en el SQL Editor de Supabase después de la migración 06.

alter table public.lugares drop constraint if exists lugares_tipo_check;

update public.lugares set tipo = 'Escapada' where tipo = 'Otro';

alter table public.lugares add constraint lugares_tipo_check check (
  tipo = any (array[
    'Restaurante', 'Monumento', 'Plaza', 'Mirador', 'Museo',
    'Naturaleza', 'Alojamiento', 'Rutas', 'Escapada'
  ])
);
