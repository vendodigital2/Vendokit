create extension if not exists pgcrypto;
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text not null default '', phone text,
 role text not null default 'client' check(role in ('client','admin')),
 referral_code text unique, referred_by uuid references public.profiles(id),
 is_active boolean not null default true,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public,auth
as $$ select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin' and p.is_active=true); $$;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated;
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=public
as $$ begin insert into public.profiles(id,full_name,referral_code) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',''),upper(substr(encode(gen_random_bytes(8),'hex'),1,10))) on conflict(id) do nothing; return new; end; $$;
revoke all on function public.handle_new_user() from public,anon,authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
create or replace function public.guard_profile_update()
returns trigger language plpgsql set search_path=public
as $$ begin if auth.uid() is not null and (new.role is distinct from old.role or new.is_active is distinct from old.is_active) then raise exception 'Modification interdite'; end if; new.updated_at=now(); return new; end; $$;
alter table public.profiles enable row level security;
create policy "profiles select own or admin" on public.profiles for select to authenticated using(id=auth.uid() or public.is_admin());
create policy "profiles update own" on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
grant select,update on public.profiles to authenticated;
