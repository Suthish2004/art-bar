-- ART BAR Phase 7: lesson completion owned by the authenticated student.
create table if not exists public.student_lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

alter table public.student_lesson_progress enable row level security;

create policy "Students can read their own progress"
  on public.student_lesson_progress for select
  using (auth.uid() = user_id);

create policy "Students can create their own progress"
  on public.student_lesson_progress for insert
  with check (auth.uid() = user_id);

create policy "Students can update their own progress"
  on public.student_lesson_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

revoke all on public.student_lesson_progress from anon;
grant select, insert, update on public.student_lesson_progress to authenticated;