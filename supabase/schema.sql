-- =====================================================================
-- Platforma korepetycji z języka polskiego — schemat produkcyjny Supabase
-- =====================================================================
-- Zaprojektowane zgodnie z dobrymi praktykami bezpieczeństwa Supabase:
-- - RLS włączone na każdej tabeli w schemacie public.
-- - Brak zaufania do user_metadata w decyzjach autoryzacyjnych!
--   Rola jest przechowywana w public.profiles (z triggerem blokującym
--   samodzielną zmianę roli przez zwykłego użytkownika) lub docelowo w
--   app_metadata JWT.
-- - Użycie klauzuli TO authenticated zamiast przestarzałego auth.role().
-- - Polityki UPDATE zawierają zarówno USING, jak i WITH CHECK.
-- - Prywatny bucket Storage "tutoring-materials" z dostępem przez Signed URL.
-- =====================================================================

-- 1. Profile użytkowników (1:1 z auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'tutor', 'admin')),
  auth_provider text not null default 'site' check (auth_provider in ('google', 'site')),
  school_level text check (school_level in ('sp', 'lo')),
  class_label text,
  created_at timestamptz not null default now()
);

-- 2. Materiały dydaktyczne (metadane; fizyczne pliki w prywatnym buckecie Storage)
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  file_name text not null,
  file_type text not null check (file_type in ('PDF', 'DOCX', 'NOTATKA')),
  file_size_label text not null default '',
  storage_path text not null,
  school_level text not null check (school_level in ('sp', 'lo')),
  scope text not null check (scope in ('podstawowy', 'rozszerzony', 'e8')),
  target_type text not null check (target_type in ('reading', 'grammar')),
  target_id text not null,
  created_by uuid not null references public.profiles (id),
  updated_at timestamptz not null default now()
);

create index if not exists idx_materials_target on public.materials (target_type, target_id);
create index if not exists idx_materials_level_scope on public.materials (school_level, scope);

-- 3. Uprawnienia uczniów do konkretnych plików
create table if not exists public.material_access (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  granted_by uuid not null references public.profiles (id),
  granted_at timestamptz not null default now(),
  unique (material_id, student_id)
);

create index if not exists idx_material_access_student on public.material_access (student_id);

-- 4. Prośby uczniów o odblokowanie materiału
create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.materials (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists idx_access_requests_status on public.access_requests (status, created_at desc);

-- 5. Postępy modułu powtórek (styl Duolingo)
create table if not exists public.quiz_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  topic_key text not null,
  best_accuracy smallint not null check (best_accuracy between 0 and 100),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  completed_sessions integer not null default 1 check (completed_sessions >= 1),
  last_completed_at timestamptz not null default now(),
  unique (user_id, topic_key)
);

-- 6. Logi audytowe (wyłącznie dla administratora)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_id uuid references public.profiles (id) on delete set null,
  actor_role text not null,
  category text not null check (category in ('auth', 'access', 'material', 'admin', 'quiz')),
  action text not null,
  details text not null
);

-- =====================================================================
-- Bezpieczna funkcja pomocnicza w prywatnym schemacie (nieeksponowanym)
-- =====================================================================
create schema if not exists private;

create or replace function private.current_user_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
$$;

revoke all on function private.current_user_role() from public;
grant execute on function private.current_user_role() to authenticated;

-- Blokada samodzielnego podniesienia roli przez zwykłego użytkownika
create or replace function private.prevent_role_self_escalation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role <> old.role and coalesce(private.current_user_role(), '') <> 'admin' then
    raise exception 'Tylko administrator może zmieniać rolę użytkownika.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_escalation on public.profiles;
create trigger trg_prevent_role_self_escalation
  before update on public.profiles
  for each row execute function private.prevent_role_self_escalation();

-- =====================================================================
-- Włączenie RLS na wszystkich tabelach w schemacie public
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.material_access enable row level security;
alter table public.access_requests enable row level security;
alter table public.quiz_progress enable row level security;
alter table public.audit_logs enable row level security;

-- Polityki: profiles
create policy "profiles_select_own_or_staff" on public.profiles
  for select to authenticated
  using (
    (select auth.uid()) = id
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or private.current_user_role() = 'admin')
  with check ((select auth.uid()) = id or private.current_user_role() = 'admin');

-- Polityki: materials (metadane katalogu widoczne dla zalogowanych, edycja tylko dla tutor/admin)
create policy "materials_select_authenticated" on public.materials
  for select to authenticated
  using (true);

create policy "materials_insert_staff" on public.materials
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "materials_update_staff" on public.materials
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "materials_delete_staff" on public.materials
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- Polityki: material_access
create policy "material_access_select" on public.material_access
  for select to authenticated
  using (
    (select auth.uid()) = student_id
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "material_access_insert_staff" on public.material_access
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "material_access_delete_staff" on public.material_access
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- Polityki: access_requests
create policy "access_requests_select" on public.access_requests
  for select to authenticated
  using (
    (select auth.uid()) = student_id
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "access_requests_insert_student" on public.access_requests
  for insert to authenticated
  with check ((select auth.uid()) = student_id);

create policy "access_requests_update_staff" on public.access_requests
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

-- Polityki: quiz_progress
create policy "quiz_progress_select_own_or_staff" on public.quiz_progress
  for select to authenticated
  using (
    (select auth.uid()) = user_id
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "quiz_progress_insert_own" on public.quiz_progress
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "quiz_progress_update_own" on public.quiz_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Polityki: audit_logs (wyłącznie dla administratora)
create policy "audit_logs_select_admin" on public.audit_logs
  for select to authenticated
  using (private.current_user_role() = 'admin');

-- =====================================================================
-- Storage: prywatny bucket "tutoring-materials"
-- (Utwórz bucket ręcznie w panelu Supabase Storage jako PRIVATE,
-- a następnie uruchom poniższe polityki.)
-- =====================================================================
/*
create policy "storage_read_authorized_materials" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'tutoring-materials'
    and (
      private.current_user_role() in ('tutor', 'admin')
      or exists (
        select 1
        from public.materials m
        join public.material_access ma on ma.material_id = m.id
        where m.storage_path = name
          and ma.student_id = (select auth.uid())
      )
    )
  );

create policy "storage_insert_staff_materials" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'tutoring-materials'
    and private.current_user_role() in ('tutor', 'admin')
  );

create policy "storage_update_staff_materials" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'tutoring-materials'
    and private.current_user_role() in ('tutor', 'admin')
  )
  with check (
    bucket_id = 'tutoring-materials'
    and private.current_user_role() in ('tutor', 'admin')
  );

create policy "storage_delete_staff_materials" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'tutoring-materials'
    and private.current_user_role() in ('tutor', 'admin')
  );
*/
