-- A verification request (and the profile row backing it) used to be
-- created the instant someone submitted the registration form — before they
-- ever confirmed their email address. That let unconfirmed signups show up
-- in the admin's Verification queue as if they were real applicants.
--
-- Now: handle_new_user() only fires immediately when the account is already
-- confirmed (e.g. admin-created demo accounts with email_confirm: true).
-- Everyone else gets their profile + verification request created by
-- handle_user_confirmed(), which fires only at the moment they click the
-- confirmation link in their email (email_confirmed_at flips null -> set).

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null then
    insert into public.profiles (id, first_name, last_name, agency_name, role_title)
    values (
      new.id,
      new.raw_user_meta_data->>'first_name',
      new.raw_user_meta_data->>'last_name',
      new.raw_user_meta_data->>'agency_name',
      new.raw_user_meta_data->>'role_title'
    )
    on conflict (id) do nothing;

    insert into public.verification_requests (user_id, organization)
    values (new.id, new.raw_user_meta_data->>'agency_name');
  end if;
  return new;
end;
$$;

create or replace function public.handle_user_confirmed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    insert into public.profiles (id, first_name, last_name, agency_name, role_title)
    values (
      new.id,
      new.raw_user_meta_data->>'first_name',
      new.raw_user_meta_data->>'last_name',
      new.raw_user_meta_data->>'agency_name',
      new.raw_user_meta_data->>'role_title'
    )
    on conflict (id) do nothing;

    insert into public.verification_requests (user_id, organization)
    values (new.id, new.raw_user_meta_data->>'agency_name');
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed
  after update on auth.users
  for each row execute function public.handle_user_confirmed();
