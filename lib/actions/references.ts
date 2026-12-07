"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { VEHICLE_IMAGE_BUCKET } from "@/lib/data";

export type ActionResult = { ok: true; id?: string } | { error: string };

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, isAdmin: profile?.role === "admin" };
}

type ParsedZoneInput = { zoneLabel: string; refCode: string; description: string; status: "draft" | "published"; photo: File | null };

function parseZoneFormData(formData: FormData): ParsedZoneInput | { error: string } {
  const zoneLabel = String(formData.get("zoneLabel") || "").trim();
  const refCode = String(formData.get("refCode") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const status = String(formData.get("status") || "");
  const photo = formData.get("photo");

  if (!zoneLabel) return { error: "Zone label is required." };
  if (status !== "draft" && status !== "published") return { error: "Invalid status." };

  return {
    zoneLabel, refCode, description, status,
    photo: photo instanceof File && photo.size > 0 ? photo : null,
  };
}

// Server Actions can't accept a File nested inside a plain object argument —
// only FormData (or a bare File) serializes reliably across the RSC boundary.
// Callers build a FormData from the form's values instead of passing them directly.
async function uploadRefPhoto(
  supabase: ReturnType<typeof createClient>,
  refId: string,
  photo: File
): Promise<string | null> {
  const ext = (photo.name.split(".").pop() || "jpg").toLowerCase();
  const path = `refs/${refId}.${ext}`;
  const { error } = await supabase.storage
    .from(VEHICLE_IMAGE_BUCKET)
    .upload(path, photo, { upsert: true, contentType: photo.type || "image/jpeg" });
  return error ? null : path;
}

export async function addReferenceZone(vehicleId: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const parsed = parseZoneFormData(formData);
  if ("error" in parsed) return parsed;
  // A zone with no photo is just an empty placeholder — don't create one.
  if (!parsed.photo) return { error: "Attach a photo to add a reference zone." };

  const { data, error } = await supabase
    .from("vehicle_references")
    .insert({
      vehicle_id: vehicleId,
      zone_label: parsed.zoneLabel.toUpperCase(),
      ref_code: parsed.refCode || null,
      description: parsed.description || null,
      status: parsed.status,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message || "Could not create reference zone." };

  if (parsed.photo) {
    const path = await uploadRefPhoto(supabase, data.id, parsed.photo);
    if (path) await supabase.from("vehicle_references").update({ image_path: path }).eq("id", data.id);
  }

  await supabase.from("audit_logs").insert({ actor: user.id, action: "reference_zone_created", target: data.id });

  revalidatePath(`/admin/vehicles/${vehicleId}`);
  revalidatePath(`/vehicles/${vehicleId}`);
  return { ok: true, id: data.id };
}

export async function updateReferenceZone(
  id: string,
  vehicleId: string,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const parsed = parseZoneFormData(formData);
  if ("error" in parsed) return parsed;

  const { error } = await supabase
    .from("vehicle_references")
    .update({
      zone_label: parsed.zoneLabel.toUpperCase(),
      ref_code: parsed.refCode || null,
      description: parsed.description || null,
      status: parsed.status,
    })
    .eq("id", id);
  if (error) return { error: error.message };

  if (parsed.photo) {
    const path = await uploadRefPhoto(supabase, id, parsed.photo);
    if (path) await supabase.from("vehicle_references").update({ image_path: path }).eq("id", id);
  }

  await supabase.from("audit_logs").insert({ actor: user.id, action: "reference_zone_updated", target: id });

  revalidatePath(`/admin/vehicles/${vehicleId}`);
  revalidatePath(`/vehicles/${vehicleId}`);
  return { ok: true };
}

export async function deleteReferenceZone(id: string, vehicleId: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const { error } = await supabase.from("vehicle_references").delete().eq("id", id);
  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({ actor: user.id, action: "reference_zone_deleted", target: id });

  revalidatePath(`/admin/vehicles/${vehicleId}`);
  revalidatePath(`/vehicles/${vehicleId}`);
  return { ok: true };
}
