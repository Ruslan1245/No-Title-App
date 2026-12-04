-- `vehicles.vin` and `submissions.vin` are read/written throughout the app
-- (lib/data.ts, lib/admin-data.ts, lib/actions/vehicles.ts, lib/actions/contribute.ts)
-- but neither column was ever defined in a committed migration — schema drift
-- from a manual change on the live project. Reconciling here so a fresh
-- `supabase db push` of this repo's migrations matches what the app expects.

alter table vehicles add column if not exists vin text;
alter table submissions add column if not exists vin text;
