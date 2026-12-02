"use server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { VEHICLE_IMAGE_BUCKET } from "@/lib/data";

export type ActionResult = { ok: true } | { error: string };

// Standard VIN: 17 characters, letters (except I/O/Q) and digits.
const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

export async function createSubmission(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }; // demo mode — nothing to persist

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const vehicleId = String(formData.get("vehicleId") || "");
  const type = String(formData.get("type") || "New reference image");
  const description = String(formData.get("description") || "");
  const comments = String(formData.get("comments") || "");
  const qualityScore = Number(formData.get("qualityScore") || 0);
  const vin = String(formData.get("vin") || "").trim().toUpperCase();
  const file = formData.get("file");

  if (!VIN_RE.test(vin)) {
    return { error: "Enter a valid 17-character VIN (letters and digits only, no I/O/Q)." };
  }

  const { data: sub, error: subErr } = await supabase
    .from("submissions")
    .insert({
      user_id: user.id,
      vehicle_id: vehicleId || null,
      title: `${type} submission`,
      type,
      description,
      comments,
      vin,
      status: "pending_review",
      quality_score: qualityScore || null,
    })
    .select("id")
    .single();
  if (subErr || !sub) return { error: subErr?.message || "Could not create submission." };

  if (file instanceof File && file.size > 0) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const path = `submissions/${user.id}/${sub.id}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from(VEHICLE_IMAGE_BUCKET)
      .upload(path, file, { upsert: true, contentType: file.type || "image/jpeg" });

    if (!uploadErr) {
      await supabase.from("submission_images").insert({
        submission_id: sub.id,
        image_path: path,
        quality: qualityScore ? { score: qualityScore } : null,
      });
    }
  }

  return { ok: true };
}
