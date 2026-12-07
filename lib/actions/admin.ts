"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { sendEmail, approvedEmailHtml } from "@/lib/email";

export type ActionResult = { ok: true } | { error: string };

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, isAdmin: profile?.role === "admin" };
}

export async function approveUser(userId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const now = new Date().toISOString();
  const { data: profile, error: profErr } = await supabase
    .from("profiles")
    .update({ verification_status: "approved", verified_at: now })
    .eq("id", userId)
    .select("first_name")
    .single();
  if (profErr) return { error: profErr.message };

  await supabase
    .from("verification_requests")
    .update({ status: "approved", decided_at: now, decided_by: user.id })
    .eq("user_id", userId)
    .in("status", ["pending", "under_review"]);

  // Unblocks testing until Stripe billing (real membership purchase) is wired —
  // without this an approved investigator would still see zero search results.
  // Uses the admin (service-role) client because memberships only has a
  // `for select` RLS policy for regular users — a session-scoped upsert here
  // is silently rejected by RLS, leaving status stuck at 'none'.
  const { error: memErr } = await createAdminClient().from("memberships").upsert({
    user_id: userId,
    plan: "monthly",
    status: "active",
    current_period_end: new Date(Date.now() + 30 * 86_400_000).toISOString(),
  });
  if (memErr) return { error: memErr.message };

  await supabase.from("audit_logs").insert({ actor: user.id, action: "verification_approved", target: userId });

  // Best-effort — a failed notification email shouldn't undo the approval
  // itself (and requires RESEND_API_KEY + a verified sending domain).
  const { data: authUser } = await createAdminClient().auth.admin.getUserById(userId);
  if (authUser?.user?.email) {
    await sendEmail({
      to: authUser.user.email,
      subject: "Your investigator access was approved",
      html: approvedEmailHtml(profile?.first_name || ""),
    });
  }

  revalidatePath("/admin/verification");
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function rejectUser(userId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const now = new Date().toISOString();
  const { error: profErr } = await supabase
    .from("profiles")
    .update({ verification_status: "rejected" })
    .eq("id", userId);
  if (profErr) return { error: profErr.message };

  await supabase
    .from("verification_requests")
    .update({ status: "rejected", decided_at: now, decided_by: user.id })
    .eq("user_id", userId)
    .in("status", ["pending", "under_review"]);

  await supabase.from("audit_logs").insert({ actor: user.id, action: "verification_rejected", target: userId });

  revalidatePath("/admin/verification");
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function moderateSubmission(
  id: string,
  decision: "approved" | "rejected" | "changes_requested",
  feedback?: string
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const { error } = await supabase
    .from("submissions")
    .update({ status: decision, reviewer_feedback: feedback || null })
    .eq("id", id);
  if (error) return { error: error.message };

  // Approving a submission publishes its vehicle photo as the vehicle's
  // official reference image, and every attached VIN etch-location photo as
  // its own reference zone — both visible to every investigator.
  if (decision === "approved") {
    const { data: sub } = await supabase.from("submissions").select("vehicle_id, description, vin, photo_path").eq("id", id).single();
    const { data: images } = await supabase
      .from("submission_images")
      .select("image_path, description")
      .eq("submission_id", id)
      .order("id");

    if (sub?.vehicle_id) {
      if (sub.photo_path) {
        await supabase
          .from("vehicles")
          .update({ image_path: sub.photo_path, updated_at: new Date().toISOString() })
          .eq("id", sub.vehicle_id);
      }

      // Each submitted VIN etch-location photo + its location note becomes a new,
      // immediately-published reference zone for that vehicle — this is how
      // investigator contributions reach the "VIN etch locations" list
      // every active member sees on the vehicle detail page.
      if (images && images.length) {
        const { data: existingRefs } = await supabase
          .from("vehicle_references")
          .select("zone_label")
          .eq("vehicle_id", sub.vehicle_id);
        const used = new Set((existingRefs || []).map((r) => r.zone_label));
        const nextZoneLetter = () => {
          for (let i = 0; i < 26; i++) {
            const letter = String.fromCharCode(65 + i);
            if (!used.has(letter)) { used.add(letter); return letter; }
          }
          return null;
        };

        for (const img of images) {
          const zone = nextZoneLetter();
          if (!zone) break; // out of A-Z zone letters for this vehicle
          await supabase.from("vehicle_references").insert({
            vehicle_id: sub.vehicle_id,
            zone_label: zone,
            ref_code: sub.vin || null,
            description: img.description || sub.description || null,
            image_path: img.image_path,
            status: "published",
            created_by: user.id,
          });
        }
      }

      revalidatePath("/search");
      revalidatePath(`/vehicles/${sub.vehicle_id}`);
      revalidatePath(`/admin/vehicles/${sub.vehicle_id}`);
      revalidatePath("/admin/vehicles");
    }
  }

  await supabase.from("audit_logs").insert({ actor: user.id, action: `submission_${decision}`, target: id });

  revalidatePath("/admin/submissions");
  return { ok: true };
}

export async function suspendUser(userId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  // No dedicated "suspended" status exists yet — reusing 'reverify' blocks
  // portal access (middleware requires verification_status='approved') while
  // the membership is cancelled, without destroying the account.
  const { error: profErr } = await supabase
    .from("profiles")
    .update({ verification_status: "reverify" })
    .eq("id", userId);
  if (profErr) return { error: profErr.message };

  const { error: memErr } = await createAdminClient()
    .from("memberships")
    .update({ status: "canceled" })
    .eq("user_id", userId);
  if (memErr) return { error: memErr.message };

  await supabase.from("audit_logs").insert({ actor: user.id, action: "user_suspended", target: userId });

  revalidatePath("/admin/users");
  return { ok: true };
}

export async function deleteUser(userId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  if (userId === user.id) return { error: "You can't delete your own account." };

  const { data: target } = await supabase.from("profiles").select("role").eq("id", userId).single();
  if (target?.role === "admin") {
    const { count } = await supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "admin");
    if ((count || 0) <= 1) return { error: "Can't delete the only remaining admin." };
  }

  // Audit entry first — deleting the auth user cascades to `profiles`, so
  // there'd be nothing left to look up afterwards. `audit_logs.target` is a
  // plain text column (no FK), so it survives the deletion untouched.
  await supabase.from("audit_logs").insert({ actor: user.id, action: "user_deleted", target: userId });

  const admin = createAdminClient();
  // Best-effort — an avatar that never existed shouldn't block the deletion.
  await admin.storage.from("avatars").remove([`${userId}.jpg`, `${userId}.jpeg`, `${userId}.png`, `${userId}.webp`]);

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  revalidatePath("/admin/verification");
  return { ok: true };
}
