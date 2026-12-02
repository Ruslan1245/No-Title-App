"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type ActionResult = { ok: true; id?: string } | { error: string };

export type VehicleInput = {
  make: string;
  model: string;
  year: number;
  bodyStyle: string;
  status: "draft" | "published";
  vin: string;
};

const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false as const };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return { supabase, user, isAdmin: profile?.role === "admin" };
}

function validate(input: VehicleInput): string | null {
  if (!input.make.trim()) return "Make is required.";
  if (!input.model.trim()) return "Model is required.";
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(input.year) || input.year < 1980 || input.year > currentYear + 1) {
    return `Year must be between 1980 and ${currentYear + 1}.`;
  }
  if (input.status !== "draft" && input.status !== "published") return "Invalid status.";
  if (input.vin && !VIN_RE.test(input.vin)) return "VIN must be 17 characters (letters and digits only, no I/O/Q).";
  return null;
}

export async function createVehicle(input: VehicleInput): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const err = validate(input);
  if (err) return { error: err };

  const { data, error } = await supabase
    .from("vehicles")
    .insert({
      make: input.make.trim(),
      model: input.model.trim(),
      year: input.year,
      body_style: input.bodyStyle.trim() || null,
      status: input.status,
      vin: input.vin.trim().toUpperCase() || null,
      created_by: user.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: error?.message || "Could not create vehicle." };

  await supabase.from("audit_logs").insert({ actor: user.id, action: "vehicle_created", target: data.id });

  revalidatePath("/admin/vehicles");
  revalidatePath("/search");
  return { ok: true, id: data.id };
}

export async function updateVehicle(id: string, input: VehicleInput): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { error: "Connect a database first." };
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return { error: "Admin access required." };

  const err = validate(input);
  if (err) return { error: err };

  const { error } = await supabase
    .from("vehicles")
    .update({
      make: input.make.trim(),
      model: input.model.trim(),
      year: input.year,
      body_style: input.bodyStyle.trim() || null,
      status: input.status,
      vin: input.vin.trim().toUpperCase() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };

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
