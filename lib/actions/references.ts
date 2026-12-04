"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { VEHICLE_IMAGE_BUCKET } from "@/lib/data";

export type ActionResult = { ok: true; id?: string } | { error: string };

export type ReferenceZoneInput = {
  zoneLabel: string;
  refCode: string;
  description: string;
  status: "draft" | "published";
  photo?: File | null;
};

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, isAdmin: profile?.role === "admin" };
}

function validate(input: ReferenceZoneInput): string | null {
  if (!input.zoneLabel.trim()) return "Zone label is required.";
  if (input.status !== "draft" && input.status !== "published") return "Invalid status.";
  return null;
}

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

export async function addReferenceZone(vehicleId: string, input: ReferenceZoneInput): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const err = validate(input);
  if (err) return { error: err };

  const { data, error } = await supabase
    .from("vehicle_references")
    .insert({
      vehicle_id: vehicleId,
      zone_label: input.zoneLabel.trim().toUpperCase(),
      ref_code: input.refCode.trim() || null,
      description: input.description.trim() || null,
      status: input.status,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message || "Could not create reference zone." };

  if (input.photo) {
    const path = await uploadRefPhoto(supabase, data.id, input.photo);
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
  input: ReferenceZoneInput
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const err = validate(input);
  if (err) return { error: err };

  const { error } = await supabase
    .from("vehicle_references")
    .update({
      zone_label: input.zoneLabel.trim().toUpperCase(),
      ref_code: input.refCode.trim() || null,
      description: input.description.trim() || null,
      status: input.status,
    })
    .eq("id", id);
  if (error) return { error: error.message };

  if (input.photo) {
    const path = await uploadRefPhoto(supabase, id, input.photo);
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
