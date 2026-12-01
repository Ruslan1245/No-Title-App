// Creates the two demo accounts (investigator@demo.gov, admin@demo.gov) using the
// Supabase service-role key. Run AFTER the migrations + seed.sql have been applied.
//
//   node scripts/seed-demo-users.mjs
//
// Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment
// (e.g. `export $(cat .env.local | xargs)` first, or run via `dotenv -e .env.local -- node ...`).
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in the environment.");
  process.exit(1);
}

const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

async function upsertUser({ email, password, data }) {
  const { data: existing } = await admin.auth.admin.listUsers();
  const found = existing.users.find((u) => u.email === email);
  if (found) {
    console.log(`Already exists: ${email} (${found.id})`);
    return found.id;
  }
  const { data: created, error } = await admin.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: data,
  });
  if (error) throw error;
  console.log(`Created: ${email} (${created.user.id})`);
  return created.user.id;
}

async function main() {
  const invId = await upsertUser({
    email: "investigator@demo.gov",
    password: "demo-password",
    data: { first_name: "Jordan", last_name: "Reyes", agency_name: "Metro Auto Theft Unit", role_title: "Field investigator" },
  });
  const admId = await upsertUser({
    email: "admin@demo.gov",
    password: "demo-password",
    data: { first_name: "Alex", last_name: "Dunn", agency_name: "Platform administrator", role_title: "Administrator" },
  });

  // Give the trigger (handle_new_user) a moment to insert profiles/verification_requests.
  await new Promise((r) => setTimeout(r, 500));

  const now = new Date().toISOString();

  await admin.from("profiles").update({
    verification_status: "approved", verified_at: now,
  }).eq("id", invId);
  await admin.from("memberships").upsert({
    user_id: invId, plan: "annual", status: "active",
    current_period_end: new Date(Date.now() + 365 * 86_400_000).toISOString(),
  });

  await admin.from("profiles").update({
    role: "admin", verification_status: "approved", verified_at: now,
  }).eq("id", admId);

  // Keep verification_requests in sync so the admin "Verification" queue
  // (which only lists pending/under_review rows) doesn't disagree with Users.
  for (const id of [invId, admId]) {
    await admin.from("verification_requests")
      .update({ status: "approved", decided_at: now, decided_by: admId })
      .eq("user_id", id);
  }

  console.log("Demo accounts ready: investigator@demo.gov / admin@demo.gov (password: demo-password)");
}

main().catch((e) => { console.error(e); process.exit(1); });
