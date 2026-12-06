-- 06 · Favoritos y valoraciones (1 a 5 estrellas) por usuario y lugar
-- Ejecutar en el SQL Editor de Supabase después de las migraciones 01-05.
-- Se adapta solo al tipo de lugares.id (bigint, uuid, integer...).

do $$
declare
  id_type text;
begin
  select format_type(a.atttypid, a.atttypmod)
    into id_type
    from pg_attribute a
   where a.attrelid = 'public.lugares'::regclass
     and a.attname = 'id'
     and not a.attisdropped;

  execute format($sql$
    create table if not exists public.valoraciones (
      lugar_id   %s not null references public.lugares(id) on delete cascade,
      user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
      favorito   boolean not null default false,
      estrellas  smallint check (estrellas between 1 and 5),
      updated_at timestamptz not null default now(),
      primary key (lugar_id, user_id)
    )
  $sql$, id_type);
end $$;

create index if not exists valoraciones_lugar_idx on public.valoraciones (lugar_id);

alter table public.valoraciones enable row level security;

-- Todos los usuarios con sesión ven las valoraciones (para la media)
drop policy if exists "valoraciones_select" on public.valoraciones;
create policy "valoraciones_select" on public.valoraciones
  for select to authenticated using (true);

-- Cada uno solo crea, cambia o borra las suyas
drop policy if exists "valoraciones_insert" on public.valoraciones;
create policy "valoraciones_insert" on public.valoraciones
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "valoraciones_update" on public.valoraciones;
create policy "valoraciones_update" on public.valoraciones
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "valoraciones_delete" on public.valoraciones;
create policy "valoraciones_delete" on public.valoraciones
  for delete to authenticated using (user_id = auth.uid());
