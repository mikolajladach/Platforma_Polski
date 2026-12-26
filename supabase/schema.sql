-- =====================================================================
-- Platforma korepetycji z języka polskiego (Szkoła Średnia — LO / Technikum)
-- Schemat produkcyjny Supabase z RLS dla materiałów ORAZ fiszek
-- =====================================================================

-- 1. Profile użytkowników (1:1 z auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'tutor', 'admin')),
  auth_provider text not null default 'site' check (auth_provider in ('google', 'site')),
  school_level text not null default 'lo' check (school_level = 'lo'),
  class_label text,
  assigned_tutor_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_assigned_tutor on public.profiles (assigned_tutor_id);

-- 2. Materiały dydaktyczne (metadane; fizyczne pliki w prywatnym buckecie Storage)
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  file_name text not null,
  file_type text not null check (file_type in ('PDF', 'DOCX', 'NOTATKA')),
  file_size_label text not null default '',
  storage_path text not null,
  school_level text not null default 'lo' check (school_level = 'lo'),
  scope text not null check (scope in ('podstawowy', 'rozszerzony')),
  target_type text not null check (target_type in ('reading', 'grammar')),
  target_id text not null,
  created_by uuid not null references public.profiles (id),
  updated_at timestamptz not null default now()
);

create index if not exists idx_materials_target on public.materials (target_type, target_id);
create index if not exists idx_materials_scope on public.materials (scope);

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

-- 4. Uprawnienia uczniów do fiszek / powtórek (styl Duolingo)
create table if not exists public.quiz_access (
  id uuid primary key default gen_random_uuid(),
  topic_key text not null,
  student_id uuid not null references public.profiles (id) on delete cascade,
  granted_by uuid not null references public.profiles (id),
  granted_at timestamptz not null default now(),
  unique (topic_key, student_id)
);

create index if not exists idx_quiz_access_student on public.quiz_access (student_id);

-- 5. Prośby uczniów o odblokowanie materiału LUB fiszek
create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  resource_type text not null check (resource_type in ('material', 'quiz')),
  material_id uuid references public.materials (id) on delete cascade,
  topic_key text,
  student_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (
    (resource_type = 'material' and material_id is not null)
    or (resource_type = 'quiz' and topic_key is not null)
  )
);

create index if not exists idx_access_requests_status on public.access_requests (status, created_at desc);

-- 6. Postępy modułu fiszek i powtórek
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

-- 7. Logi audytowe (wyłącznie dla administratora)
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
-- Bezpieczna funkcja pomocnicza w prywatnym schemacie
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
-- Włączenie RLS na wszystkich tabelach
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.material_access enable row level security;
alter table public.quiz_access enable row level security;
alter table public.access_requests enable row level security;
alter table public.quiz_progress enable row level security;
alter table public.audit_logs enable row level security;

-- profiles
create policy "profiles_select_own_or_staff" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or private.current_user_role() in ('tutor', 'admin'));

create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or private.current_user_role() = 'admin')
  with check ((select auth.uid()) = id or private.current_user_role() = 'admin');

-- materials (wyłącznie zalogowani)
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

-- material_access
create policy "material_access_select" on public.material_access
  for select to authenticated
  using ((select auth.uid()) = student_id or private.current_user_role() in ('tutor', 'admin'));

create policy "material_access_insert_staff" on public.material_access
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "material_access_delete_staff" on public.material_access
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- quiz_access
create policy "quiz_access_select" on public.quiz_access
  for select to authenticated
  using ((select auth.uid()) = student_id or private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_access_insert_staff" on public.quiz_access
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_access_delete_staff" on public.quiz_access
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- access_requests
create policy "access_requests_select" on public.access_requests
  for select to authenticated
  using ((select auth.uid()) = student_id or private.current_user_role() in ('tutor', 'admin'));

create policy "access_requests_insert_student" on public.access_requests
  for insert to authenticated
  with check ((select auth.uid()) = student_id);

create policy "access_requests_update_staff" on public.access_requests
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

-- quiz_progress (zapis tylko jeśli użytkownik ma przyznany dostęp w quiz_access lub jest kadrą)
create policy "quiz_progress_select_own_or_staff" on public.quiz_progress
  for select to authenticated
  using ((select auth.uid()) = user_id or private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_progress_insert_authorized" on public.quiz_progress
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (
      private.current_user_role() in ('tutor', 'admin')
      or exists (
        select 1 from public.quiz_access qa
        where qa.student_id = (select auth.uid())
          and qa.topic_key = quiz_progress.topic_key
      )
    )
  );

create policy "quiz_progress_update_authorized" on public.quiz_progress
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and (
      private.current_user_role() in ('tutor', 'admin')
      or exists (
        select 1 from public.quiz_access qa
        where qa.student_id = (select auth.uid())
          and qa.topic_key = quiz_progress.topic_key
      )
    )
  );

-- audit_logs (wyłącznie admin)
create policy "audit_logs_select_admin" on public.audit_logs
  for select to authenticated
  using (private.current_user_role() = 'admin');
