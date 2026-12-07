"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function str(fd: FormData, key: string) {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim() : "";
}

export async function registerAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect("/verification-pending"); // demo mode — no backend wired yet
  }

  const email = str(formData, "email");
  const password = str(formData, "password");
  const firstName = str(formData, "firstName");
  const lastName = str(formData, "lastName");
  const agencyName = str(formData, "agencyName");
  const roleTitle = str(formData, "roleTitle");

  if (!email || !password || password.length < 8) {
    redirect(`/register?error=${encodeURIComponent("Enter a valid email and an 8+ character password.")}`);
  }

  const supabase = createClient();
  const siteUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { first_name: firstName, last_name: lastName, agency_name: agencyName, role_title: roleTitle },
      // Without this, Supabase falls back to the project's dashboard "Site
      // URL" for the confirmation-email link — which is what was sending
      // every confirmation link to localhost regardless of where the app
      // is actually deployed. Also requires this URL to be added to the
      // Supabase project's Redirect URLs allow-list, or it's ignored.
      emailRedirectTo: `${siteUrl}/verification-pending?confirmed=1`,
    },
  });

  if (error) {
    redirect(`/register?error=${encodeURIComponent(error.message)}`);
  }

  redirect("/verification-pending");
}

export async function loginAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect("/dashboard"); // demo mode — explore without a backend
  }

  const email = str(formData, "email");
  const password = str(formData, "password");

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    redirect(`/login?error=${encodeURIComponent(error?.message || "Invalid email or password.")}`);
  }

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    redirect("/login/verify");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, verification_status")
    .eq("id", data.user.id)
    .single();

  // A successful sign-in means the email is already confirmed (Supabase
  // wouldn't have allowed it otherwise) — always show the "under review"
  // copy here, never the pre-confirmation "check your inbox" one.
  if (profile?.verification_status !== "approved") redirect("/verification-pending?confirmed=1");
  redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
