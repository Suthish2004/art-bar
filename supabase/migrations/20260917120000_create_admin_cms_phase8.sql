-- ART BAR Phase 8: admin CMS content and authorization.
-- No service-role key is required by the application.
alter table public.profiles add column if not exists role text not null default 'customer';
alter table public.profiles drop constraint if exists profiles_role_allowed;
alter table public.profiles add constraint profiles_role_allowed check (role in ('customer', 'admin'));

create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT' and new.role <> 'customer')
    or (tg_op = 'UPDATE' and new.role <> old.role and not public.is_admin()) then
    raise exception 'Only an existing admin can assign the admin role';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_role_guard on public.profiles;
create trigger profiles_role_guard
  before insert or update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.portraits (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null,
  medium text not null default '',
  base_price integer not null default 0 check (base_price >= 0),
  summary text not null default '',
  description text not null default '',
  story text not null default '',
  story_quote text not null default '',
  image text not null default '',
  image_alt text not null default '',
  gallery jsonb not null default '[]'::jsonb,
  lead_days_min integer not null default 10 check (lead_days_min >= 0),
  lead_days_max integer not null default 16 check (lead_days_max >= lead_days_min),
  featured boolean not null default false,
  published boolean not null default false,
  reviews jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  short_description text not null default '',
  description text not null default '',
  thumbnail text not null default '',
  thumbnail_alt text not null default '',
  category text not null default 'Drawing Basics',
  level text not null default 'Beginner' check (level in ('Beginner', 'Intermediate', 'Advanced')),
  duration text not null default '',
  instructor text not null default '',
  instructor_bio text not null default '',
  what_you_will_learn jsonb not null default '[]'::jsonb,
  requirements jsonb not null default '[]'::jsonb,
  status text not null default 'Available' check (status in ('Available', 'Coming Soon')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, order_index)
);

create table if not exists public.course_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  slug text not null,
  title text not null,
  description text not null default '',
  duration text not null default '',
  video_url text,
  content text not null default '',
  published boolean not null default false,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, order_index),
  unique (module_id, slug)
);

alter table public.portraits enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.course_lessons enable row level security;

create policy "Anyone can read published portraits" on public.portraits for select using (published = true or public.is_admin());
create policy "Admins can create portraits" on public.portraits for insert with check (public.is_admin());
create policy "Admins can update portraits" on public.portraits for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete portraits" on public.portraits for delete using (public.is_admin());

create policy "Anyone can read published courses" on public.courses for select using (published = true or public.is_admin());
create policy "Admins can create courses" on public.courses for insert with check (public.is_admin());
create policy "Admins can update courses" on public.courses for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete courses" on public.courses for delete using (public.is_admin());

create policy "Anyone can read published course modules" on public.course_modules for select using (exists (select 1 from public.courses c where c.id = course_id and (c.published = true or public.is_admin())));
create policy "Admins can create course modules" on public.course_modules for insert with check (public.is_admin());
create policy "Admins can update course modules" on public.course_modules for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete course modules" on public.course_modules for delete using (public.is_admin());

create policy "Anyone can read published lessons" on public.course_lessons for select using (exists (select 1 from public.course_modules m join public.courses c on c.id = m.course_id where m.id = module_id and (c.published = true or public.is_admin()) and (published = true or public.is_admin())));
create policy "Admins can create lessons" on public.course_lessons for insert with check (public.is_admin());
create policy "Admins can update lessons" on public.course_lessons for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins can delete lessons" on public.course_lessons for delete using (public.is_admin());

revoke all on public.portraits, public.courses, public.course_modules, public.course_lessons from anon;
grant select on public.portraits, public.courses, public.course_modules, public.course_lessons to anon;
grant select, insert, update, delete on public.portraits, public.courses, public.course_modules, public.course_lessons to authenticated;
grant execute on function public.is_admin() to authenticated;
