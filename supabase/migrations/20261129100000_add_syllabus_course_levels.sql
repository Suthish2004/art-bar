-- Allow the ART BAR syllabus levels (Foundation, Basic) alongside the original course levels.
-- The original inline check on courses.level is auto-named courses_level_check by PostgreSQL.
alter table public.courses drop constraint if exists courses_level_check;
alter table public.courses
  add constraint courses_level_check
  check (level in ('Foundation', 'Basic', 'Beginner', 'Intermediate', 'Advanced'));
