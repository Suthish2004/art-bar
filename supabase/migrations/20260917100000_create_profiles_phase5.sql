-- ART BAR Phase 5: customer profiles only.
-- Authentication credentials remain managed by Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_pincode_format check (pincode = '' or pincode ~ '^[1-9][0-9]{5}$')
);

alter table public.profiles enable row level security;

create policy "Customers can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Customers can create their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Customers can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;
