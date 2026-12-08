-- ============================================================================
-- Script SQL para Supabase — Escuela Secundaria General "Adalberto J. Argüelles"
-- Pega todo este contenido en Supabase -> SQL Editor -> New query y presiona Run.
-- ============================================================================

-- 1. Tabla de administradores autorizados (vinculados a Supabase Auth)
create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role text not null default 'Administrativo',
  created_at timestamptz not null default now()
);

-- 2. Tabla de padres/tutores y alumnos (para verificar identidad al enviar justificantes)
create table if not exists public.tutores_alumnos (
  matricula text primary key,
  codigo_tutor text not null,
  tutor_nombre text not null,
  alumno_nombre text not null,
  grupo text not null,
  activo boolean not null default true
);

-- 3. Tabla de noticias, avisos y boletines
create table if not exists public.noticias (
  id bigint generated always as identity primary key,
  categoria text not null,
  fecha text not null,
  titulo text not null,
  resumen text not null,
  detalle text not null,
  imagen_url text default '',
  autor text not null,
  created_at timestamptz not null default now()
);

-- 4. Tabla de galería de fotos
create table if not exists public.fotos (
  id bigint generated always as identity primary key,
  url text not null,
  titulo text not null,
  descripcion text not null,
  autor text not null,
  created_at timestamptz not null default now()
);

-- 5. Tabla de justificantes
create table if not exists public.justificantes (
  id bigint generated always as identity primary key,
  folio text not null unique,
  matricula text not null references public.tutores_alumnos(matricula),
  alumno text not null,
  grupo text not null,
  tutor text not null,
  fecha_falta date not null,
  motivo text not null,
  notas text not null,
  comprobante_url text default '',
  estado text not null default 'Pendiente' check (estado in ('Pendiente', 'Aprobado', 'Rechazado')),
  created_at timestamptz not null default now()
);

-- Activar Row Level Security (RLS)
alter table public.admin_profiles enable row level security;
alter table public.tutores_alumnos enable row level security;
alter table public.noticias enable row level security;
alter table public.fotos enable row level security;
alter table public.justificantes enable row level security;

-- Función auxiliar para saber si el usuario actual es administrador
create or replace function public.is_school_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_profiles where user_id = auth.uid()
  );
$$;

-- Políticas de lectura y escritura
create policy "Admins ven su perfil"
  on public.admin_profiles for select
  using (auth.uid() = user_id);

create policy "Lectura publica de noticias"
  on public.noticias for select
  using (true);

create policy "Admins publican noticias"
  on public.noticias for insert
  with check (public.is_school_admin());

create policy "Admins eliminan noticias"
  on public.noticias for delete
  using (public.is_school_admin());

create policy "Lectura publica de fotos"
  on public.fotos for select
  using (true);

create policy "Admins suben fotos"
  on public.fotos for insert
  with check (public.is_school_admin());

create policy "Admins eliminan fotos"
  on public.fotos for delete
  using (public.is_school_admin());

create policy "Admins ven justificantes"
  on public.justificantes for select
  using (public.is_school_admin());

create policy "Admins actualizan justificantes"
  on public.justificantes for update
  using (public.is_school_admin());

-- Funciones seguras (RPC) para padres/tutores sin exponer la tabla completa
create or replace function public.verificar_tutor(p_matricula text, p_codigo text)
returns jsonb
language plpgsql
security definer
as $$
declare
  rec record;
begin
  select matricula, tutor_nombre, alumno_nombre, grupo
  into rec
  from public.tutores_alumnos
  where upper(matricula) = upper(trim(p_matricula))
    and codigo_tutor = trim(p_codigo)
    and activo = true;

  if not found then
    return jsonb_build_object('ok', false);
  end if;

  return jsonb_build_object(
    'ok', true,
    'matricula', rec.matricula,
    'tutor', rec.tutor_nombre,
    'alumno', rec.alumno_nombre,
    'grupo', rec.grupo
  );
end;
$$;

create or replace function public.enviar_justificante(
  p_matricula text,
  p_codigo text,
  p_fecha_falta date,
  p_motivo text,
  p_notas text,
  p_comprobante_url text default ''
)
returns jsonb
language plpgsql
security definer
as $$
declare
  rec record;
  v_folio text;
begin
  select matricula, tutor_nombre, alumno_nombre, grupo
  into rec
  from public.tutores_alumnos
  where upper(matricula) = upper(trim(p_matricula))
    and codigo_tutor = trim(p_codigo)
    and activo = true;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Credenciales de tutor inválidas.');
  end if;

  v_folio := 'JUS-' || to_char(now(), 'YYYY') || '-' || lpad(floor(1000 + random() * 9000)::text, 4, '0');

  insert into public.justificantes (folio, matricula, alumno, grupo, tutor, fecha_falta, motivo, notas, comprobante_url)
  values (v_folio, rec.matricula, rec.alumno_nombre, rec.grupo, rec.tutor_nombre, p_fecha_falta, p_motivo, p_notas, coalesce(p_comprobante_url, ''));

  return jsonb_build_object('ok', true, 'folio', v_folio);
end;
$$;

create or replace function public.consultar_justificantes_tutor(p_matricula text, p_codigo text)
returns table (
  id bigint,
  folio text,
  fecha_falta date,
  motivo text,
  estado text
)
language plpgsql
security definer
as $$
begin
  if not exists (
    select 1 from public.tutores_alumnos
    where upper(matricula) = upper(trim(p_matricula))
      and codigo_tutor = trim(p_codigo)
      and activo = true
  ) then
    return;
  end if;

  return query
  select j.id, j.folio, j.fecha_falta, j.motivo, j.estado
  from public.justificantes j
  where upper(j.matricula) = upper(trim(p_matricula))
  order by j.created_at desc
  limit 10;
end;
$$;

-- Bucket de almacenamiento público para imágenes del plantel
insert into storage.buckets (id, name, public)
values ('school-media', 'school-media', true)
on conflict (id) do nothing;

create policy "Lectura publica school-media"
  on storage.objects for select
  using (bucket_id = 'school-media');

create policy "Admins suben a school-media"
  on storage.objects for insert
  with check (bucket_id = 'school-media' and public.is_school_admin());

create policy "Admins borran de school-media"
  on storage.objects for delete
  using (bucket_id = 'school-media' and public.is_school_admin());

create policy "Tutores suben comprobantes"
  on storage.objects for insert
  with check (bucket_id = 'school-media' and (storage.foldername(name))[1] = 'justificantes');

-- Datos de ejemplo iniciales para probar tutores
insert into public.tutores_alumnos (matricula, codigo_tutor, tutor_nombre, alumno_nombre, grupo)
values
  ('ALUM-101', 'TUTOR-4821', 'Sra. Patricia Mendoza', 'Sofía Hernández Mendoza', '1° A'),
  ('ALUM-204', 'TUTOR-7390', 'Sr. Carlos Ramírez', 'Diego Ramírez López', '2° B'),
  ('ALUM-308', 'TUTOR-1594', 'Sra. Laura Torres', 'Valeria Cruz Torres', '3° C')
on conflict (matricula) do nothing;
