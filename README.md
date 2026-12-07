# NTMC — Investigator Portal (Next.js) 
 
Full-stack rebuild of the NTMC investigator-portal prototype: all 20 screens ported
1:1 to React (App Router), with real Supabase auth, Postgres + RLS, and live
vehicle search. Runs in **demo mode** (fictional data, no backend required) until
Supabase env vars are set, so it's explorable immediately and upgrades to live
data with zero code changes. 
 
## Stack   
Next.js 14 (App Router) · React · TypeScript · Tailwind · Supabase (Postgres/Auth/RLS) ·
PWA-ready manifest · Vercel hosting.
  
## Quick start
```bash 
npm install
npm run dev                  # http://localhost:3000 — demo mode, no setup needed
```

## Connecting a real database (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Copy `.env.example` to `.env.local` and fill in the Project URL, anon key and
   service-role key (Project Settings → API).
3. Run the SQL files against your project, in order (SQL Editor, or `supabase db push`):
   - `supabase/migrations/0001_init.sql` — schema, enums, RLS policies
   - `supabase/migrations/0002_profile_trigger.sql` — auto-creates a `profiles` row +
     a pending `verification_requests` row whenever someone registers
   - `supabase/migrations/0003_membership_admin_write.sql` — lets admins activate/cancel
     `memberships` rows; without it, approving a user never grants vehicle access
   - `supabase/migrations/0004_refs_read_published_only.sql` — hides draft reference
     (VIN etch-location) zones from investigators, same published-gate as vehicles
   - `supabase/migrations/0005_vin_columns.sql` — adds `vehicles.vin` / `submissions.vin`,
     columns the app already reads/writes but that were missing from migrations
   - `supabase/migrations/0006_submission_images_description.sql` — per-photo location
     note, needed since one contribution can now attach several VIN etch-location photos
   - `supabase/migrations/0007_submission_photo_path.sql` — separate column for a
     submission's general vehicle photo, distinct from its VIN etch-location zone photos
   - `supabase/migrations/0008_user_deletion_cascades.sql` — lets "delete user" actually
     complete: loosens FKs so deleting a profile doesn't get blocked by their own activity
   - `supabase/migrations/0009_require_confirmed_email.sql` — a `profiles` /
     `verification_requests` row is only created once the user confirms their email,
     so admins never see an unconfirmed signup in the Verification queue
   - `supabase/seed.sql` — 18 fictional vehicles + placeholder reference points
4. Create the two demo accounts (investigator + admin), auto-approved and ready to sign in:
   ```bash
   export $(cat .env.local | xargs)   # load env into the shell
   npm run seed:demo
   ```
   This creates `investigator@demo.gov` / `admin@demo.gov` (password `demo-password`),
   approves both, and gives the investigator an active annual membership.
5. Restart `npm run dev`. The app now reads/writes the real database — registration
   creates a real pending account, login enforces verification + role gating via
   `middleware.ts`, and vehicle search/dossier pages query Postgres (RLS-guarded).
6. Set `APP_URL` to this deployment's real URL (e.g. `https://your-app.vercel.app`,
   `http://localhost:3000` for local dev) — `registerAction` uses it to build the
   confirmation-email link, so this is also what fixes "the email link points at
   localhost" if it's currently wrong. Then, in the Supabase dashboard:
   - **Authentication → URL Configuration**: set **Site URL** to the production URL,
     and add both the production URL and `http://localhost:3000` (each with `/**`) to
     **Redirect URLs** — Supabase silently ignores `emailRedirectTo` for any URL not
     on this allow-list.
   - **Authentication → Email Templates → Confirm signup**: optionally paste in
     `supabase/email-templates/confirm-signup.html` for a dark/gold template that
     matches the app instead of Supabase's generic default.

## Deploying

1. Push this repo to GitHub.
2. Import it in [Vercel](https://vercel.com/new).
3. Add the same variables from `.env.local` to the Vercel project (Settings → Environment
   Variables) — including `APP_URL` set to the real `https://<project>.vercel.app` URL,
   not `http://localhost:3000`.
4. Deploy. No build config needed — it's a standard Next.js app.

## Compliance posture (see `files/NTMC-fullstack-handoff.md` for the full spec)
Implemented in this pass:
- Fictional seed data only — no real concealed-identification locations anywhere.
- RBAC (`investigator` / `admin`) enforced in `middleware.ts` **and** Postgres RLS
  (`is_admin()`, `is_active_member()` in the migration).
- No vehicle/reference data is readable by an unapproved or inactive account —
  gated at both layers.
- Verification lifecycle: register → `profiles.verification_status='pending'` →
  admin approves → full access.

Deferred to a follow-up pass (flagged, not silently dropped):
- **2FA/MFA enrollment & enforcement** — Supabase supports TOTP; the current
  login is password-only. Add MFA enrollment UI + a challenge step in
  `lib/actions/auth.ts` before handling real sensitive data.
- **Stripe billing** (test mode) — membership/payments tables exist; checkout +
  webhook + customer portal aren't wired yet (membership page is still demo-only).
- **Verification-document upload + auto-purge job** — `verification_documents`
  table + `purge_after` column exist; the signed-upload flow and the scheduled
  purge function aren't built yet.
- **Rate limiting + audit logging** on search/admin actions — `audit_logs` /
  `security_events` tables exist; nothing writes to them yet.
- **Next.js version**: pinned to `14.2.35` (patched within the 14.x line). A
  couple of advisory CVEs only affect self-hosted custom servers / Pages-Router
  i18n / `next/image` optimization — none of which this app uses, and it's
  deployed on managed Vercel infra. Upgrading to Next 15/16 is a bigger lift
  (async `cookies()`/`params`/`searchParams`) — worth doing as a dedicated pass.

## Structure
- `app/(public)` — landing (hero, network, how-it-works, verification, pricing, FAQ)
- `app/(auth)` — login / register / verification-pending
- `app/(app)` — investigator portal (gated): dashboard, search, vehicles/[id],
  contribute, submissions, membership, account
- `app/(admin)` — admin console (admin-only): overview, users, vehicles,
  submissions, verification, subscriptions, security, settings
- `components/ui` — design-system primitives (icons, chips, toast, toggle)
- `components/app`, `components/admin` — feature components
- `lib/supabase` — server/browser Supabase clients + config check
- `lib/data.ts`, `lib/session.ts` — data access (Supabase when configured, demo fallback otherwise)
- `lib/actions/auth.ts` — register / login / logout server actions
- `lib/demo-data.ts` — fictional demo data (used standalone and as a fallback)
- `supabase/` — migrations + seed
- `scripts/seed-demo-users.mjs` — creates & approves the two demo accounts
- `middleware.ts` — auth + role + verification gating
