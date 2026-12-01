-- Auto-provision a profile + verification request whenever a new auth user
-- signs up. Runs as the table owner (security definer) so it can bypass RLS
-- during the insert — this is the standard Supabase "handle_new_user" pattern.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, last_name, agency_name, role_title)
  values (
    new.id,
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name',
    new.raw_user_meta_data->>'agency_name',
    new.raw_user_meta_data->>'role_title'
  );

  insert into public.verification_requests (user_id, organization)
  values (new.id, new.raw_user_meta_data->>'agency_name');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
