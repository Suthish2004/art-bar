-- ART BAR Phase 9: production database + storage integration.
-- This migration adds the remaining operational tables and storage policies needed for
-- production-ready data persistence while keeping the WhatsApp order flow untouched.

create table if not exists public.student_enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null default 'enrolled' check (status in ('enrolled', 'paused', 'completed', 'archived')),
  enrolled_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create index if not exists student_enrollments_user_id_idx
  on public.student_enrollments (user_id);

create index if not exists student_enrollments_course_id_idx
  on public.student_enrollments (course_id);

alter table public.student_enrollments enable row level security;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger portraits_set_updated_at
before update on public.portraits
for each row execute function public.set_updated_at();

create trigger courses_set_updated_at
before update on public.courses
for each row execute function public.set_updated_at();

create trigger course_modules_set_updated_at
before update on public.course_modules
for each row execute function public.set_updated_at();

create trigger course_lessons_set_updated_at
before update on public.course_lessons
for each row execute function public.set_updated_at();

create trigger student_lesson_progress_set_updated_at
before update on public.student_lesson_progress
for each row execute function public.set_updated_at();

create trigger student_enrollments_set_updated_at
before update on public.student_enrollments
for each row execute function public.set_updated_at();

create policy "Students can read their own enrollments"
  on public.student_enrollments for select
  using (auth.uid() = user_id);

create policy "Students can create their own enrollments"
  on public.student_enrollments for insert
  with check (auth.uid() = user_id);

create policy "Students can update their own enrollments"
  on public.student_enrollments for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Admins can manage all enrollments"
  on public.student_enrollments for all
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.student_enrollments from anon;
grant select, insert, update on public.student_enrollments to authenticated;

drop policy if exists "Public can view portrait assets" on storage.objects;
drop policy if exists "Admins can manage portrait assets" on storage.objects;
drop policy if exists "Public can view course asset files" on storage.objects;
drop policy if exists "Admins can manage course asset files" on storage.objects;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('portrait-images', 'portrait-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif']),
  ('course-thumbnails', 'course-thumbnails', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view portrait assets"
  on storage.objects for select
  using (bucket_id = 'portrait-images');

create policy "Public can view course asset files"
  on storage.objects for select
  using (bucket_id = 'course-thumbnails');

create policy "Admins can upload portrait assets"
  on storage.objects for insert
  with check (bucket_id = 'portrait-images' and public.is_admin());

create policy "Admins can upload course asset files"
  on storage.objects for insert
  with check (bucket_id = 'course-thumbnails' and public.is_admin());

create policy "Admins can update portrait assets"
  on storage.objects for update
  using (bucket_id = 'portrait-images' and public.is_admin())
  with check (bucket_id = 'portrait-images' and public.is_admin());

create policy "Admins can update course asset files"
  on storage.objects for update
  using (bucket_id = 'course-thumbnails' and public.is_admin())
  with check (bucket_id = 'course-thumbnails' and public.is_admin());

create policy "Admins can delete portrait assets"
  on storage.objects for delete
  using (bucket_id = 'portrait-images' and public.is_admin());

create policy "Admins can delete course asset files"
  on storage.objects for delete
  using (bucket_id = 'course-thumbnails' and public.is_admin());

-- Keep the public catalogue and CMS flows aligned with published content.
create or replace view public.published_course_catalog as
select c.*
from public.courses c
where c.published = true;
