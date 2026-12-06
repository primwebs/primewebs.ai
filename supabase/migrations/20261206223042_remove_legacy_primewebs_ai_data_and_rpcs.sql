-- Remove old PrimeWebs AI-builder, projects, credits, admin and lead-era database objects.
-- The old public media bucket is retained empty; its legacy access policies are removed.
drop trigger if exists on_auth_user_created_primewebs on auth.users;
do $$
begin
  if to_regclass('public.profiles') is not null then
    execute 'drop trigger if exists protect_profile_privileges_trigger on public.profiles';
  end if;
end $$;

drop policy if exists "Delete own PrimeWebs media" on storage.objects;
drop policy if exists "Public read PrimeWebs media" on storage.objects;
drop policy if exists "Update own PrimeWebs media" on storage.objects;
drop policy if exists "Upload own PrimeWebs media" on storage.objects;

do $$
begin
  if to_regclass('public.profiles') is not null then
    execute 'drop policy if exists profiles_read_self_or_owner on public.profiles';
    execute 'drop policy if exists profiles_update_self on public.profiles';
  end if;
  if to_regclass('public.credit_accounts') is not null then
    execute 'drop policy if exists credits_read_self_or_owner on public.credit_accounts';
  end if;
  if to_regclass('public.credit_transactions') is not null then
    execute 'drop policy if exists transactions_read_self_or_owner on public.credit_transactions';
  end if;
  if to_regclass('public.customers') is not null then
    execute 'drop policy if exists customers_owner_access on public.customers';
  end if;
  if to_regclass('public.projects') is not null then
    execute 'drop policy if exists projects_owner_access on public.projects';
  end if;
  if to_regclass('public.user_settings') is not null then
    execute 'drop policy if exists settings_owner_access on public.user_settings';
  end if;
  if to_regclass('public.booking_requests') is not null then
    execute 'drop policy if exists "Owners read their booking requests" on public.booking_requests';
    execute 'drop policy if exists "Owners update their booking requests" on public.booking_requests';
  end if;
end $$;

drop function if exists public.handle_new_auth_user();
drop function if exists public.protect_profile_privileges();
drop function if exists public.is_primewebs_owner();
drop function if exists public.spend_credits(integer,text,text);
drop function if exists public.submit_booking(text,text,date,time without time zone,text,text,text,text);

drop table if exists public.booking_requests;
drop table if exists public.projects;
drop table if exists public.customers;
drop table if exists public.credit_transactions;
drop table if exists public.credit_accounts;
drop table if exists public.user_settings;
drop table if exists public.profiles;
drop table if exists public.admin_code_attempts;
drop table if exists public.admin_login_attempts;
