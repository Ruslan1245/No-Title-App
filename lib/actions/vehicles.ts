"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { VEHICLE_IMAGE_BUCKET } from "@/lib/data";

export type ActionResult = { ok: true; id?: string } | { error: string };

const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, isAdmin: profile?.role === "admin" };
}

type ParsedVehicleInput = {
  make: string; model: string; year: number; bodyStyle: string;
  status: "draft" | "published"; vin: string; photo: File | null;
};

function parseVehicleFormData(formData: FormData): ParsedVehicleInput | { error: string } {
  const make = String(formData.get("make") || "").trim();
  const model = String(formData.get("model") || "").trim();
  const year = parseInt(String(formData.get("year") || ""), 10);
  const bodyStyle = String(formData.get("bodyStyle") || "").trim();
  const status = String(formData.get("status") || "");
  const vin = String(formData.get("vin") || "").trim().toUpperCase();
  const photo = formData.get("photo");

  if (!make) return { error: "Make is required." };
  if (!model) return { error: "Model is required." };
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1980 || year > currentYear + 1) {
    return { error: `Year must be between 1980 and ${currentYear + 1}.` };
  }
  if (status !== "draft" && status !== "published") return { error: "Invalid status." };
  if (vin && !VIN_RE.test(vin)) return { error: "VIN must be 17 characters (letters and digits only, no I/O/Q)." };

  return {
    make, model, year, bodyStyle, status, vin,
    photo: photo instanceof File && photo.size > 0 ? photo : null,
  };
}

// Server Actions can't accept a File nested inside a plain object argument —
// only FormData (or a bare File) serializes reliably across the RSC boundary.
// Callers build a FormData from the form's values instead of passing them directly.
async function uploadVehiclePhoto(
  supabase: ReturnType<typeof createClient>,
  vehicleId: string,
  photo: File
): Promise<string | null> {
  const ext = (photo.name.split(".").pop() || "jpg").toLowerCase();
  const path = `vehicles/${vehicleId}.${ext}`;
  const { error } = await supabase.storage
    .from(VEHICLE_IMAGE_BUCKET)
    .upload(path, photo, { upsert: true, contentType: photo.type || "image/jpeg" });
  return error ? null : path;
}

export async function createVehicle(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const parsed = parseVehicleFormData(formData);
  if ("error" in parsed) return parsed;

  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      make: parsed.make,
      model: parsed.model,
      year: parsed.year,
      body_style: parsed.bodyStyle || null,
      status: parsed.status,
      vin: parsed.vin || null,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message || "Could not create vehicle." };

  if (parsed.photo) {
    const path = await uploadVehiclePhoto(supabase, data.id, parsed.photo);
    if (path) await supabase.from("vehicles").update({ image_path: path }).eq("id", data.id);
  }

  // Every vehicle ships with one default reference zone ("A") so there is
  // always a place to attach the VIN etch-location photo/description from —
  // admins fill it in (or add more zones) from the vehicle detail page.
  await supabase.from("vehicle_references").insert({
    vehicle_id: data.id,
    zone_label: "A",
    ref_code: parsed.vin || null,
    status: parsed.status,
    created_by: user.id,
  });

  await supabase.from("audit_logs").insert({ actor: user.id, action: "vehicle_created", target: data.id });

  revalidatePath("/admin/vehicles");
  revalidatePath("/search");
  return { ok: true, id: data.id };
}

export async function updateVehicle(id: string, formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const parsed = parseVehicleFormData(formData);
  if ("error" in parsed) return parsed;

  const { error } = await supabase
    .from("vehicles")
    .update({
      make: parsed.make,
      model: parsed.model,
      year: parsed.year,
      body_style: parsed.bodyStyle || null,
      status: parsed.status,
      vin: parsed.vin || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };

  if (parsed.photo) {
    const path = await uploadVehiclePhoto(supabase, id, parsed.photo);
    if (path) await supabase.from("vehicles").update({ image_path: path }).eq("id", id);
  }

  await supabase.from("audit_logs").insert({ actor: user.id, action: "vehicle_updated", target: id });

  revalidatePath("/admin/vehicles");
  revalidatePath("/search");
  revalidatePath(`/vehicles/${id}`);
  return { ok: true };
}

export async function deleteVehicle(id: string): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const { error } = await supabase.from("vehicles").delete().eq("id", id);
  if (error) return { error: error.message };

  await supabase.from("audit_logs").insert({ actor: user.id, action: "vehicle_deleted", target: id });

  revalidatePath("/admin/vehicles");
  revalidatePath("/search");
  return { ok: true };
}
