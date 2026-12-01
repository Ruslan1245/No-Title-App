# NTMC — Investigator Portal (Next.js)

Full-stack rebuild of the NTMC investigator-portal prototype. **Milestone 1** scaffold:
NTMC design system, public landing (pixel-matched), auth screens, gated app/admin stubs,
Supabase schema + RLS + fictional seed, and route-gating middleware.

## Stack
Next.js (App Router) · React · TypeScript · Tailwind · Supabase (Postgres/Auth/Storage/RLS) ·
Stripe (test, later milestone) · PWA (online-only).

## Quick start
```bash
npm install
cp .env.example .env.local   # fill Supabase + Stripe keys
npm run dev                  # http://localhost:3000
```

## Database
1. Create a Supabase project; put its URL + anon + service-role keys in `.env.local`.
2. Run `supabase/migrations/0001_init.sql` then `supabase/seed.sql` (SQL editor or `supabase db push`).
3. Create demo auth users `investigator@demo.gov` and `admin@demo.gov`; insert matching `profiles`
   (`verification_status='approved'`, one with `role='admin'`) and an active `memberships` row for the investigator.

## Compliance (hard requirements — see handoff)
- Fictional seed only; never add real concealed-identification locations.
- Reference data gated by RLS (`is_active_member()`) **and** middleware.
- 2FA sign-in; RBAC; verification-document auto-purge; rate-limit + audit on search.
- Payments test mode only in dev.

## Build order (remaining)
Auth wiring → investigator portal (dashboard/search/dossier/contribute/submissions/membership/account)
→ admin (users/vehicles+CSV/submissions/verification/subscriptions/security/settings) → Stripe → PWA/SW
→ document-purge job → deploy (Vercel + Supabase).

## Structure
- `app/(public)` — landing
- `app/(auth)` — login / register / verification-pending
- `app/(app)` — investigator portal (gated)
- `app/(admin)` — admin console (admin-only)
- `components/` — ui + site primitives
- `lib/supabase` — server/client helpers · `lib/mock-data.ts`
- `supabase/` — migration + seed
- `middleware.ts` — auth + role + verification gating
