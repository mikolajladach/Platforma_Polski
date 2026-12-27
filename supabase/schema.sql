-- =====================================================================
-- Platforma korepetycji z języka polskiego (Szkoła Średnia — LO / Technikum)
-- Produkcyjny schemat Supabase: CMS treści + uprawnienia + prywatny Storage
-- =====================================================================

-- 1. Profile zalogowanych użytkowników (1:1 z auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'tutor', 'admin')),
  auth_provider text not null default 'google' check (auth_provider in ('google', 'site')),
  class_label text default 'LO — matura podstawowa',
  assigned_tutor_email text,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_assigned_tutor_email on public.profiles (assigned_tutor_email);

-- 2. Rejestr ról i kont uczniów (po adresie e-mail lowercase — działa też przed 1. logowaniem Google!)
create table if not exists public.role_assignments (
  email text primary key check (email = lower(email)),
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'tutor', 'admin')),
  class_label text,
  assigned_tutor_email text,
  auth_provider text not null default 'google' check (auth_provider in ('google', 'site')),
  created_at timestamptz not null default now()
);

create index if not exists idx_role_assignments_role on public.role_assignments (role);
create index if not exists idx_role_assignments_tutor on public.role_assignments (assigned_tutor_email);

-- 3. Epoki literackie
create table if not exists public.epochs (
  id text primary key,
  sort_order integer not null,
  name text not null,
  period text not null,
  description text not null default '',
  key_characteristics jsonb not null default '[]'::jsonb
);

-- 4. Lektury (edytowalne przez korepetytorów i admina)
create table if not exists public.readings (
  id text primary key,
  epoch_id text not null references public.epochs (id) on delete cascade,
  scope text not null check (scope in ('podstawowy', 'rozszerzony')),
  title text not null,
  author text not null,
  genre text not null default '',
  short_summary text not null default '',
  full_summary text not null default '',
  motifs jsonb not null default '[]'::jsonb,
  characters jsonb not null default '[]'::jsonb,
  exam_contexts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

create index if not exists idx_grammar_topics_updated_by on public.grammar_topics (updated_by);

create index if not exists idx_readings_epoch on public.readings (epoch_id);
create index if not exists idx_readings_scope on public.readings (scope);
create index if not exists idx_readings_updated_by on public.readings (updated_by);

-- 5. Działy gramatyki i kultury języka (edytowalne)
create table if not exists public.grammar_topics (
  id text primary key,
  scope text not null check (scope in ('podstawowy', 'rozszerzony')),
  title text not null,
  category text not null default '',
  short_summary text not null default '',
  rules jsonb not null default '[]'::jsonb,
  common_mistakes jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);

create index if not exists idx_grammar_topics_updated_by on public.grammar_topics (updated_by);

-- 6. Pytania do fiszek / powtórek (edytowalne; SELECT tylko dla kadry lub uprawnionego ucznia)
create table if not exists public.quiz_questions (
  id text primary key,
  topic_key text not null,
  sort_order integer not null default 0,
  question_type text not null check (question_type in ('choice', 'cloze', 'error-fix')),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists idx_quiz_questions_topic on public.quiz_questions (topic_key, sort_order);

-- 7. Materiały dydaktyczne (prawdziwe pliki w prywatnym buckecie Storage + opcjonalna notatka tekstowa)
create table if not exists public.materials (
  id text primary key,
  title text not null,
  description text not null default '',
  file_name text not null,
  file_type text not null check (file_type in ('PDF', 'DOCX', 'NOTATKA')),
  file_size_label text not null default '',
  storage_path text,
  sample_content text not null default '',
  scope text not null check (scope in ('podstawowy', 'rozszerzony')),
  target_type text not null check (target_type in ('reading', 'grammar')),
  target_id text not null,
  created_by_email text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_materials_target on public.materials (target_type, target_id);
create index if not exists idx_materials_scope on public.materials (scope);

-- 8. Uprawnienia do materiałów (klucz: student_email lowercase)
create table if not exists public.material_access (
  id uuid primary key default gen_random_uuid(),
  material_id text not null references public.materials (id) on delete cascade,
  student_email text not null check (student_email = lower(student_email)),
  granted_by_email text not null default '',
  granted_at timestamptz not null default now(),
  unique (material_id, student_email)
);

create index if not exists idx_material_access_student on public.material_access (student_email);

-- 9. Uprawnienia do fiszek / powtórek (klucz: student_email lowercase)
create table if not exists public.quiz_access (
  id uuid primary key default gen_random_uuid(),
  topic_key text not null,
  student_email text not null check (student_email = lower(student_email)),
  granted_by_email text not null default '',
  granted_at timestamptz not null default now(),
  unique (topic_key, student_email)
);

create index if not exists idx_quiz_access_student on public.quiz_access (student_email);

-- 10. Prośby uczniów o odblokowanie pliku lub fiszek
create table if not exists public.access_requests (
  id uuid primary key default gen_random_uuid(),
  resource_type text not null check (resource_type in ('material', 'quiz')),
  material_id text references public.materials (id) on delete cascade,
  topic_key text,
  student_email text not null check (student_email = lower(student_email)),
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
create index if not exists idx_access_requests_material_id on public.access_requests (material_id);

-- 11. Postępy modułu fiszek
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

-- 12. Logi audytowe (odczyt wyłącznie dla admina)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  actor_email text not null default '',
  actor_name text not null default '',
  actor_role text not null default 'student',
  category text not null check (category in ('auth', 'access', 'material', 'admin', 'quiz')),
  action text not null,
  details text not null
);

-- =====================================================================
-- Prywatny schemat z funkcjami pomocniczymi i triggerami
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

create or replace function private.current_user_email()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select lower(p.email)
  from public.profiles p
  where p.id = (select auth.uid())
$$;

revoke all on function private.current_user_role() from public;
grant execute on function private.current_user_role() to authenticated;

revoke all on function private.current_user_email() from public;
grant execute on function private.current_user_email() to authenticated;

-- Automatyczne tworzenie profilu i przypisanie roli po 1. logowaniu Google / e-mail
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_assign record;
  v_name text;
  v_provider text;
begin
  v_email := lower(coalesce(new.email, ''));
  if v_email = '' then
    return new;
  end if;

  select * into v_assign
  from public.role_assignments
  where email = v_email;

  v_provider := case
    when coalesce(new.raw_app_meta_data->>'provider', '') = 'google' then 'google'
    else 'site'
  end;

  v_name := coalesce(
    nullif(v_assign.full_name, ''),
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'name', ''),
    split_part(v_email, '@', 1)
  );

  insert into public.profiles (id, full_name, email, role, auth_provider, class_label, assigned_tutor_email)
  values (
    new.id,
    v_name,
    v_email,
    coalesce(v_assign.role, 'student'),
    v_provider,
    coalesce(v_assign.class_label, case when coalesce(v_assign.role, 'student') = 'student' then 'LO — matura podstawowa' else null end),
    v_assign.assigned_tutor_email
  )
  on conflict (id) do nothing;

  if v_assign.email is null then
    insert into public.role_assignments (email, full_name, role, class_label, auth_provider)
    values (v_email, v_name, 'student', 'LO — matura podstawowa', v_provider)
    on conflict (email) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_auth_user();

-- Blokada samodzielnego podniesienia roli lub zmiany e-maila
create or replace function private.protect_profile_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.role <> old.role or lower(new.email) <> lower(old.email))
     and coalesce(private.current_user_role(), '') <> 'admin' then
    raise exception 'Tylko administrator może zmieniać rolę lub adres e-mail użytkownika.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_columns on public.profiles;
create trigger trg_protect_profile_columns
  before update on public.profiles
  for each row execute function private.protect_profile_columns();

-- Synchronizacja zmian z role_assignments do już istniejącego profilu (natychmiastowe nadanie roli!)
create or replace function private.sync_role_assignment_to_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles
  set
    role = new.role,
    full_name = new.full_name,
    class_label = new.class_label,
    assigned_tutor_email = new.assigned_tutor_email
  where lower(email) = lower(new.email);
  return new;
end;
$$;

drop trigger if exists trg_sync_role_assignment on public.role_assignments;
create trigger trg_sync_role_assignment
  after insert or update on public.role_assignments
  for each row execute function private.sync_role_assignment_to_profile();

-- =====================================================================
-- Włączenie RLS na wszystkich tabelach
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.role_assignments enable row level security;
alter table public.epochs enable row level security;
alter table public.readings enable row level security;
alter table public.grammar_topics enable row level security;
alter table public.quiz_questions enable row level security;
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

-- role_assignments
create policy "role_assignments_select_own_or_staff" on public.role_assignments
  for select to authenticated
  using (email = private.current_user_email() or private.current_user_role() in ('tutor', 'admin'));

create policy "role_assignments_insert_admin_or_tutor_student" on public.role_assignments
  for insert to authenticated
  with check (
    private.current_user_role() = 'admin'
    or (private.current_user_role() = 'tutor' and role = 'student')
  );

create policy "role_assignments_update_admin_or_tutor_student" on public.role_assignments
  for update to authenticated
  using (
    private.current_user_role() = 'admin'
    or (private.current_user_role() = 'tutor' and role = 'student')
  )
  with check (
    private.current_user_role() = 'admin'
    or (private.current_user_role() = 'tutor' and role = 'student')
  );

create policy "role_assignments_delete_admin" on public.role_assignments
  for delete to authenticated
  using (private.current_user_role() = 'admin');

-- epochs (katalog tylko dla zalogowanych)
create policy "epochs_select_auth" on public.epochs
  for select to authenticated using (true);

create policy "epochs_insert_staff" on public.epochs
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "epochs_update_staff" on public.epochs
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "epochs_delete_staff" on public.epochs
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- readings
create policy "readings_select_auth" on public.readings
  for select to authenticated using (true);

create policy "readings_insert_staff" on public.readings
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "readings_update_staff" on public.readings
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "readings_delete_staff" on public.readings
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- grammar_topics
create policy "grammar_topics_select_auth" on public.grammar_topics
  for select to authenticated using (true);

create policy "grammar_topics_insert_staff" on public.grammar_topics
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "grammar_topics_update_staff" on public.grammar_topics
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "grammar_topics_delete_staff" on public.grammar_topics
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- quiz_questions (tylko kadra lub uczeń z dostępem w quiz_access!)
create policy "quiz_questions_select_authorized" on public.quiz_questions
  for select to authenticated
  using (
    private.current_user_role() in ('tutor', 'admin')
    or exists (
      select 1 from public.quiz_access qa
      where qa.topic_key = quiz_questions.topic_key
        and qa.student_email = private.current_user_email()
    )
  );

create policy "quiz_questions_insert_staff" on public.quiz_questions
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_questions_update_staff" on public.quiz_questions
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_questions_delete_staff" on public.quiz_questions
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- materials
create policy "materials_select_auth" on public.materials
  for select to authenticated using (true);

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
create policy "material_access_select_own_or_staff" on public.material_access
  for select to authenticated
  using (
    student_email = private.current_user_email()
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "material_access_insert_staff" on public.material_access
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "material_access_delete_staff" on public.material_access
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- quiz_access
create policy "quiz_access_select_own_or_staff" on public.quiz_access
  for select to authenticated
  using (
    student_email = private.current_user_email()
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "quiz_access_insert_staff" on public.quiz_access
  for insert to authenticated
  with check (private.current_user_role() in ('tutor', 'admin'));

create policy "quiz_access_delete_staff" on public.quiz_access
  for delete to authenticated
  using (private.current_user_role() in ('tutor', 'admin'));

-- access_requests
create policy "access_requests_select_own_or_staff" on public.access_requests
  for select to authenticated
  using (
    student_email = private.current_user_email()
    or private.current_user_role() in ('tutor', 'admin')
  );

create policy "access_requests_insert_own" on public.access_requests
  for insert to authenticated
  with check (student_email = private.current_user_email());

create policy "access_requests_update_staff" on public.access_requests
  for update to authenticated
  using (private.current_user_role() in ('tutor', 'admin'))
  with check (private.current_user_role() in ('tutor', 'admin'));

-- quiz_progress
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
        where qa.topic_key = quiz_progress.topic_key
          and qa.student_email = private.current_user_email()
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
        where qa.topic_key = quiz_progress.topic_key
          and qa.student_email = private.current_user_email()
      )
    )
  );

-- audit_logs
create policy "audit_logs_select_admin" on public.audit_logs
  for select to authenticated
  using (private.current_user_role() = 'admin');

create policy "audit_logs_insert_own" on public.audit_logs
  for insert to authenticated
  with check (actor_email = private.current_user_email());

-- =====================================================================
-- Prywatny Storage bucket "tutoring-materials" + polityki dostępu
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit)
values ('tutoring-materials', 'tutoring-materials', false, 26214400)
on conflict (id) do nothing;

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
          and ma.student_email = private.current_user_email()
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
