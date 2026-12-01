-- NTMC Investigator Portal — initial schema + RLS
-- Access to reference data is enforced here (RLS) AND in the app layer.

create type account_role as enum ('investigator','admin');
create type verif_status as enum ('pending','under_review','approved','rejected','reverify');
create type veh_status   as enum ('draft','published');
create type sub_status   as enum ('pending_review','approved','rejected','changes_requested','draft');
create type plan_t       as enum ('monthly','annual');
create type membership_status as enum ('active','canceled','past_due','none');
create type severity_t   as enum ('ok','warn','err');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text, last_name text, agency_name text, role_title text,
  role account_role not null default 'investigator',
  verification_status verif_status not null default 'pending',
  verified_at timestamptz, reverify_due date,
  created_at timestamptz default now()
);

create table vehicles (
  id uuid primary key default gen_random_uuid(),
  make text not null, model text not null, year int not null, body_style text,
  status veh_status not null default 'draft', image_path text,
  created_by uuid references profiles(id), updated_at timestamptz default now(), created_at timestamptz default now()
);

-- SENSITIVE in production; seed holds fictional placeholders only.
create table vehicle_references (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid references vehicles(id) on delete cascade,
  zone_label text, description text, ref_code text, image_path text,
  status veh_status default 'draft', created_by uuid references profiles(id), created_at timestamptz default now()
);

create table submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id), vehicle_id uuid references vehicles(id),
  title text, type text, description text, comments text,
  status sub_status not null default 'draft', reviewer_feedback text, quality_score int,
  created_at timestamptz default now()
);
create table submission_images (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid references submissions(id) on delete cascade, image_path text, quality jsonb
);

create table verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id), organization text,
  status verif_status default 'pending', reviewer_notes text, decided_by uuid references profiles(id),
  applied_at timestamptz default now(), decided_at timestamptz
);
create table verification_documents (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references verification_requests(id) on delete cascade,
  storage_path text, uploaded_at timestamptz default now(),
  purge_after timestamptz not null, purged boolean default false
);

create table memberships (
  user_id uuid primary key references profiles(id),
  plan plan_t, status membership_status default 'none', current_period_end timestamptz,
  stripe_customer_id text, stripe_subscription_id text
);
create table payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id), amount_cents int, currency text default 'usd',
  plan plan_t, status text, stripe_payment_intent text, created_at timestamptz default now()
);

create table login_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id), device text, ip_hash text, location text,
  is_current boolean default false, created_at timestamptz default now()
);
create table security_events (
  id uuid primary key default gen_random_uuid(),
  type text, actor text, detail text, severity severity_t default 'ok', created_at timestamptz default now()
);
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor uuid references profiles(id), action text, target text, created_at timestamptz default now()
);
create table announcements (
  id uuid primary key default gen_random_uuid(), title text, body text, created_at timestamptz default now()
);
create table settings ( key text primary key, value jsonb );

-- ===== helpers =====
create or replace function is_active_member() returns boolean language sql stable as $$
  select exists (
    select 1 from profiles p left join memberships m on m.user_id = p.id
    where p.id = auth.uid() and p.verification_status = 'approved' and coalesce(m.status,'none') = 'active'
  );
$$;
create or replace function is_admin() returns boolean language sql stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

-- ===== RLS =====
alter table profiles enable row level security;
alter table vehicles enable row level security;
alter table vehicle_references enable row level security;
alter table submissions enable row level security;
alter table submission_images enable row level security;
alter table verification_requests enable row level security;
alter table memberships enable row level security;
alter table payments enable row level security;
alter table login_activity enable row level security;
alter table announcements enable row level security;

create policy profiles_self on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_update_self on profiles for update using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin on profiles for all using (is_admin()) with check (is_admin());

create policy veh_read on vehicles for select using ((status = 'published' and is_active_member()) or is_admin());
create policy veh_admin_write on vehicles for all using (is_admin()) with check (is_admin());
create policy refs_read on vehicle_references for select using (is_active_member() or is_admin());
create policy refs_admin_write on vehicle_references for all using (is_admin()) with check (is_admin());

create policy sub_owner on submissions for all using (user_id = auth.uid() or is_admin()) with check (user_id = auth.uid() or is_admin());
create policy subimg_owner on submission_images for all using (exists (select 1 from submissions s where s.id = submission_id and (s.user_id = auth.uid() or is_admin())));
create policy vr_owner on verification_requests for all using (user_id = auth.uid() or is_admin()) with check (user_id = auth.uid() or is_admin());
create policy mem_owner on memberships for select using (user_id = auth.uid() or is_admin());
create policy pay_owner on payments for select using (user_id = auth.uid() or is_admin());
create policy login_owner on login_activity for select using (user_id = auth.uid() or is_admin());
create policy ann_read on announcements for select using (auth.uid() is not null);
create policy ann_admin on announcements for all using (is_admin()) with check (is_admin());
