create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text not null default '',
 role text not null default 'student' check (role in ('student','teacher')),
 created_at timestamptz not null default now()
);
create table if not exists public.essays (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 title text not null,
 essay_text text not null,
 level text not null,
 essay_type text not null,
 score integer check (score between 0 and 100),
 feedback jsonb,
 created_at timestamptz not null default now()
);
create table if not exists public.assignments (
 id uuid primary key default gen_random_uuid(),
 teacher_id uuid not null references public.profiles(id),
 student_id uuid references public.profiles(id),
 title text not null,
 prompt text not null,
 due_at timestamptz,
 created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
alter table public.essays enable row level security;
alter table public.assignments enable row level security;
create or replace function public.current_role() returns text language sql stable security definer set search_path=public as $$ select role from profiles where id=auth.uid() $$;
create policy "profile self read" on profiles for select using (id=auth.uid() or current_role()='teacher');
create policy "profile self update" on profiles for update using (id=auth.uid()) with check (id=auth.uid());
create policy "profile self insert" on profiles for insert with check (id=auth.uid());
create policy "students see own essays, teachers see all" on essays for select using (user_id=auth.uid() or current_role()='teacher');
create policy "students insert own essays" on essays for insert with check (user_id=auth.uid());
create policy "teachers manage assignments" on assignments for all using (teacher_id=auth.uid() and current_role()='teacher') with check (teacher_id=auth.uid() and current_role()='teacher');
create policy "students see assigned work" on assignments for select using (student_id=auth.uid());
-- Important: assign teacher role only from a trusted admin workflow; never let users self-promote.
