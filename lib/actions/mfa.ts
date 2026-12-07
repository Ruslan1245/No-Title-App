"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type TotpFactor = { id: string; status: string };

export async function listMfaFactors(): Promise<TotpFactor[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createClient();
  const { data } = await supabase.auth.mfa.listFactors();
  return data?.totp || [];
}

export async function enrollTotp(): Promise<
  { factorId: string; qrCode: string; secret: string } | { error: string }
> {
  if (!isSupabaseConfigured()) return { error: "Connect Supabase first." };
  const supabase = createClient();
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp" });
  if (error || !data) return { error: error?.message || "Could not start enrollment." };
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

export async function verifyTotpEnrollment(
  factorId: string,
  code: string
): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient();
  const { data: challenge, error: challengeErr } = await supabase.auth.mfa.challenge({ factorId });
  if (challengeErr || !challenge) return { error: challengeErr?.message || "Could not start verification." };
  const { error: verifyErr } = await supabase.auth.mfa.verify({ factorId, challengeId: challenge.id, code });
  if (verifyErr) return { error: "Incorrect code. Try again." };
  return { ok: true };
}

export async function unenrollTotp(factorId: string): Promise<{ ok: true } | { error: string }> {
  const supabase = createClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) return { error: error.message };
  return { ok: true };
}

export async function verifyLoginChallengeAction(formData: FormData) {
  if (!isSupabaseConfigured()) redirect("/dashboard");

  const code = String(formData.get("code") || "").trim();
  const supabase = createClient();

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.find((f) => f.status === "verified");
  if (!factor) redirect("/login");

  const { data: challenge, error: challengeErr } = await supabase.auth.mfa.challenge({ factorId: factor.id });
  if (challengeErr || !challenge) {
    redirect(`/login/verify?error=${encodeURIComponent("Could not start verification. Try again.")}`);
  }

  const { error: verifyErr } = await supabase.auth.mfa.verify({
    factorId: factor.id,
    challengeId: challenge.id,
    code,
  });
  if (verifyErr) {
    redirect(`/login/verify?error=${encodeURIComponent("Incorrect code. Try again.")}`);
  }

  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase
    .from("profiles")
    .select("role, verification_status")
    .eq("id", user!.id)
    .single();

  if (profile?.verification_status !== "approved") redirect("/verification-pending?confirmed=1");
  redirect(profile?.role === "admin" ? "/admin" : "/dashboard");
}
