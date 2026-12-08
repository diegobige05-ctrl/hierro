-- Hierro · parte social (amigos). Pegar entero en Supabase → SQL Editor → Run.
-- Se puede ejecutar varias veces sin romper nada.

-- ============ tablas ============
create or replace function public.codigo_nuevo() returns text
language sql volatile set search_path = '' as $$
  select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 1 + floor(random() * 32)::int, 1), '')
  from generate_series(1, 6)
$$;

create table if not exists public.perfiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nombre text not null default 'Atleta' check (char_length(nombre) between 1 and 30),
  codigo text not null unique default public.codigo_nuevo(),
  resumen jsonb not null default '{}'::jsonb check (octet_length(resumen::text) < 150000),
  actualizado timestamptz not null default now(),
  creado timestamptz not null default now()
);

create table if not exists public.amistades (
  de uuid not null references public.perfiles (id) on delete cascade,
  para uuid not null references public.perfiles (id) on delete cascade,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'aceptada')),
  creado timestamptz not null default now(),
  primary key (de, para),
  check (de <> para)
);
create index if not exists amistades_para on public.amistades (para);

create table if not exists public.entrenos (
  usuario uuid not null references public.perfiles (id) on delete cascade,
  id text not null check (char_length(id) <= 80),
  fecha timestamptz not null,
  datos jsonb not null check (octet_length(datos::text) < 30000),
  primary key (usuario, id)
);
create index if not exists entrenos_fecha on public.entrenos (usuario, fecha desc);

create table if not exists public.historial_rango (
  usuario uuid not null references public.perfiles (id) on delete cascade,
  dia date not null,
  puntos int not null check (puntos between 0 and 1000),
  rango int not null check (rango between 1 and 10),
  primary key (usuario, dia)
);

-- ============ funciones ============
create or replace function public.son_amigos(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.amistades
    where estado = 'aceptada' and ((de = a and para = b) or (de = b and para = a))
  )
$$;

-- pedir amistad con el código del otro; si él ya te lo había pedido, quedáis como amigos
create or replace function public.pedir_amistad(cod text) returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); otro uuid;
begin
  if yo is null then raise exception 'sin sesión'; end if;
  select id into otro from public.perfiles where codigo = upper(trim(cod));
  if otro is null then return 'no_existe'; end if;
  if otro = yo then return 'eres_tu'; end if;
  if public.son_amigos(yo, otro) then return 'ya_amigos'; end if;
  if exists (select 1 from public.amistades where de = otro and para = yo) then
    update public.amistades set estado = 'aceptada' where de = otro and para = yo;
    return 'aceptada';
  end if;
  if (select count(*) from public.amistades where de = yo and estado = 'pendiente') >= 50 then
    return 'demasiadas';
  end if;
  insert into public.amistades (de, para) values (yo, otro) on conflict do nothing;
  return 'enviada';
end $$;

create or replace function public.responder_amistad(otro uuid, aceptar boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if aceptar then
    update public.amistades set estado = 'aceptada' where de = otro and para = auth.uid();
  else
    delete from public.amistades where de = otro and para = auth.uid();
  end if;
end $$;

create or replace function public.borrar_amigo(otro uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.amistades
  where (de = auth.uid() and para = otro) or (de = otro and para = auth.uid())
$$;

-- solicitudes pendientes (recibidas y enviadas), con el nombre del otro
create or replace function public.mis_solicitudes()
returns table (id uuid, nombre text, codigo text, recibida boolean, creado timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.nombre, p.codigo, (a.para = auth.uid()) as recibida, a.creado
  from public.amistades a
  join public.perfiles p on p.id = case when a.para = auth.uid() then a.de else a.para end
  where a.estado = 'pendiente' and (a.de = auth.uid() or a.para = auth.uid())
  order by a.creado desc
$$;

-- ============ seguridad: cada uno ve lo suyo y lo de sus amigos ============
alter table public.perfiles enable row level security;
alter table public.amistades enable row level security;
alter table public.entrenos enable row level security;
alter table public.historial_rango enable row level security;

drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to authenticated
  using (id = (select auth.uid()) or public.son_amigos((select auth.uid()), id));
drop policy if exists perfiles_crear on public.perfiles;
create policy perfiles_crear on public.perfiles for insert to authenticated
  with check (id = (select auth.uid()));
drop policy if exists perfiles_editar on public.perfiles;
create policy perfiles_editar on public.perfiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
drop policy if exists perfiles_borrar on public.perfiles;
create policy perfiles_borrar on public.perfiles for delete to authenticated
  using (id = (select auth.uid()));

drop policy if exists amistades_ver on public.amistades;
create policy amistades_ver on public.amistades for select to authenticated
  using (de = (select auth.uid()) or para = (select auth.uid()));

drop policy if exists entrenos_ver on public.entrenos;
create policy entrenos_ver on public.entrenos for select to authenticated
  using (usuario = (select auth.uid()) or public.son_amigos((select auth.uid()), usuario));
drop policy if exists entrenos_mios on public.entrenos;
create policy entrenos_mios on public.entrenos for all to authenticated
  using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));

drop policy if exists rango_ver on public.historial_rango;
create policy rango_ver on public.historial_rango for select to authenticated
  using (usuario = (select auth.uid()) or public.son_amigos((select auth.uid()), usuario));
drop policy if exists rango_mio on public.historial_rango;
create policy rango_mio on public.historial_rango for all to authenticated
  using (usuario = (select auth.uid())) with check (usuario = (select auth.uid()));

-- permisos: nada para visitantes sin sesión
revoke all on public.perfiles, public.amistades, public.entrenos, public.historial_rango from anon;
grant select, insert, update, delete on public.perfiles, public.entrenos, public.historial_rango to authenticated;
grant select on public.amistades to authenticated;
revoke execute on function public.son_amigos(uuid, uuid), public.pedir_amistad(text), public.responder_amistad(uuid, boolean),
  public.borrar_amigo(uuid), public.mis_solicitudes(), public.codigo_nuevo() from public, anon;
grant execute on function public.son_amigos(uuid, uuid), public.pedir_amistad(text), public.responder_amistad(uuid, boolean),
  public.borrar_amigo(uuid), public.mis_solicitudes(), public.codigo_nuevo() to authenticated;
