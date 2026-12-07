/* Server-side data access. Reads from Supabase (RLS-guarded) when configured,
   otherwise falls back to fictional demo data so the app runs before a live
   database is connected. All functions are safe to call from Server Components. */
import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { VEHICLES, findVehicle, MYSUBS, type Vehicle } from "@/lib/demo-data";

export type { Vehicle };

export type VehicleFilter = { make?: string; model?: string; year?: string | number };

export const VEHICLE_IMAGE_BUCKET = "vehicle-images";
export const AVATAR_BUCKET = "avatars";

export async function getSignedUrl(bucket: string, path?: string | null, expiresIn = 3600): Promise<string | undefined> {
  if (!path) return undefined;
  try {
    const admin = createAdminClient();
    const { data } = await admin.storage.from(bucket).createSignedUrl(path, expiresIn);
    return data?.signedUrl;
  } catch {
    return undefined;
  }
}

export async function getVehicleImageUrl(path?: string | null): Promise<string | undefined> {
  return getSignedUrl(VEHICLE_IMAGE_BUCKET, path);
}

export async function getAvatarUrl(path?: string | null): Promise<string | undefined> {
  return getSignedUrl(AVATAR_BUCKET, path);
}

export function updatedLabel(iso?: string | null): string {
  if (!iso) return "Recently";
  const then = new Date(iso).getTime();
  const days = Math.floor((Date.now() - then) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} week${days < 14 ? "" : "s"} ago`;
  return `${Math.floor(days / 30)} month${days < 60 ? "" : "s"} ago`;
}

export async function getVehicles(filter: VehicleFilter = {}): Promise<Vehicle[]> {
  if (!isSupabaseConfigured()) {
    return VEHICLES.filter(
      (v) =>
        (!filter.make || v.make === filter.make) &&
        (!filter.model || v.model === filter.model) &&
        (!filter.year || v.year === Number(filter.year))
    );
  }

  try {
    const supabase = createClient();
    let q = supabase.from("vehicles").select("*").eq("status", "published");
    if (filter.make) q = q.eq("make", filter.make);
    if (filter.model) q = q.eq("model", filter.model);
    if (filter.year) q = q.eq("year", Number(filter.year));
    const { data, error } = await q.order("make").order("model");
    if (error || !data) throw error;

    // refs counts — only zones an investigator would actually see on the
    // detail page count here: published, and with a photo attached (an
    // empty placeholder zone isn't a real reference point yet).
    const ids = data.map((r) => r.id);
    const counts: Record<string, number> = {};
    if (ids.length) {
      const { data: refs } = await supabase
        .from("vehicle_references")
        .select("vehicle_id")
        .in("vehicle_id", ids)
        .eq("status", "published")
        .not("image_path", "is", null);
      (refs || []).forEach((r) => { counts[r.vehicle_id] = (counts[r.vehicle_id] || 0) + 1; });
    }
    return Promise.all(data.map(async (r) => ({
      id: r.id,
      make: r.make,
      model: r.model,
      year: r.year,
      body: r.body_style || "—",
      refs: counts[r.id] || 0,
      updated: updatedLabel(r.updated_at),
      status: r.status === "published" ? "Published" : "Draft",
      imageUrl: await getVehicleImageUrl(r.image_path),
      vin: r.vin || undefined,
      createdAt: r.created_at,
    })));
  } catch {
    return VEHICLES;
  }
}

export type RefPoint = { id: string; zone: string; description: string; code: string; imageUrl?: string };

export async function getVehicleWithRefs(
  id: string
): Promise<{ vehicle: Vehicle; refs: RefPoint[] } | null> {
  if (!isSupabaseConfigured()) {
    const v = findVehicle(id);
    if (!v) return null;
    const zones = ["A", "B", "C", "D", "E"].slice(0, v.refs);
    return {
      vehicle: v,
      refs: zones.map((z, i) => ({
        id: z,
        zone: z,
        description: "Demonstration placeholder — no real location shown",
        code: `REF·${z}${i + 1}`,
      })),
    };
  }

  try {
    const supabase = createClient();
    const { data: r, error } = await supabase.from("vehicles").select("*").eq("id", id).single();
    if (error || !r) return null;
    // Only published zones with a photo attached are shown here — draft
    // zones are admin-only (same published-gate as the vehicle record
    // itself, see veh_read RLS), and an empty zone with no photo yet isn't
    // a real reference point — no point showing investigators an empty
    // dropdown for it.
    const { data: refs } = await supabase
      .from("vehicle_references")
      .select("*")
      .eq("vehicle_id", id)
      .eq("status", "published")
      .not("image_path", "is", null)
      .order("zone_label");
    const vehicle: Vehicle = {
      id: r.id, make: r.make, model: r.model, year: r.year,
      body: r.body_style || "—", refs: (refs || []).length,
      updated: updatedLabel(r.updated_at),
      status: r.status === "published" ? "Published" : "Draft",
      imageUrl: await getVehicleImageUrl(r.image_path),
      vin: r.vin || undefined,
    };
    return {
      vehicle,
      refs: await Promise.all((refs || []).map(async (x, i) => ({
        id: x.id,
        zone: x.zone_label || String.fromCharCode(65 + i),
        description: x.description || "",
        code: x.ref_code || `REF·${i + 1}`,
        imageUrl: await getVehicleImageUrl(x.image_path),
      }))),
    };
  } catch {
    return null;
  }
}

export type MySubmission = { id: string; title: string; vehicle: string; date: string; status: string; feedback: string; vin: string };

const SUB_STATUS_LABEL: Record<string, string> = {
  pending_review: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
  changes_requested: "Changes requested",
  draft: "Draft",
};

export async function getMyActiveSubmissionsCount(): Promise<number> {
  if (!isSupabaseConfigured()) {
    return MYSUBS.filter((s) => s.s === "Pending review" || s.s === "Changes requested").length;
  }
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return 0;
    const { count } = await supabase
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("status", ["pending_review", "changes_requested"]);
    return count || 0;
  } catch {
    return 0;
  }
}

export async function getMySubmissions(): Promise<MySubmission[]> {
  if (!isSupabaseConfigured()) {
    return MYSUBS.map((s, i) => ({ id: String(i), title: s.t, vehicle: s.v, date: s.d, status: s.s, feedback: s.fb, vin: "" }));
  }

  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from("submissions")
      .select("id, title, type, status, reviewer_feedback, created_at, vin, vehicles(make, model, year)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error || !data) return [];

    type VehicleRow = { make: string; model: string; year: number };
    const oneOrFirst = <T,>(v: T | T[] | null | undefined): T | undefined => (Array.isArray(v) ? v[0] : v ?? undefined);

    return data.map((r) => {
      const v = oneOrFirst<VehicleRow>(r.vehicles as unknown as VehicleRow | VehicleRow[]);
      return {
        id: r.id,
        title: r.title || r.type || "Submission",
        vehicle: v ? `${v.make} ${v.model} ${v.year}` : "—",
        date: new Date(r.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
        status: SUB_STATUS_LABEL[r.status] || r.status,
        feedback: r.reviewer_feedback || "—",
        vin: r.vin || "—",
      };
    });
  } catch {
    return [];
  }
}

export type SubmissionPhoto = { imageUrl?: string; description: string };

export type SubmissionDetail = {
  id: string;
  title: string;
  type: string;
  description: string;
  comments: string;
  vehicle: string;
  date: string;
  status: string;
  feedback: string;
  quality: number | null;
  vehiclePhotoUrl?: string;
  photos: SubmissionPhoto[];
  vin: string;
};

export async function getMySubmissionDetail(id: string): Promise<SubmissionDetail | null> {
  if (!isSupabaseConfigured()) {
    const idx = Number(id);
    const s = MYSUBS[idx];
    if (!s) return null;
    return {
      id, title: s.t, type: "New reference image", description: "Demonstration submission — no live data connected.",
      comments: "", vehicle: s.v, date: s.d, status: s.s, feedback: s.fb, quality: null, vin: "", photos: [],
    };
  }

  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: r, error } = await supabase
      .from("submissions")
      .select("id, title, type, description, comments, status, reviewer_feedback, quality_score, created_at, vin, photo_path, vehicles(make, model, year)")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();
    if (error || !r) return null;

    const { data: images } = await supabase
      .from("submission_images")
      .select("image_path, description")
      .eq("submission_id", id)
      .order("id");

    type VehicleRow = { make: string; model: string; year: number };
    const oneOrFirst = <T,>(v: T | T[] | null | undefined): T | undefined => (Array.isArray(v) ? v[0] : v ?? undefined);
    const v = oneOrFirst<VehicleRow>(r.vehicles as unknown as VehicleRow | VehicleRow[]);

    return {
      id: r.id,
      title: r.title || r.type || "Submission",
      type: r.type || "—",
      description: r.description || "",
      comments: r.comments || "",
      vehicle: v ? `${v.make} ${v.model} ${v.year}` : "—",
      date: new Date(r.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }),
      status: SUB_STATUS_LABEL[r.status] || r.status,
      feedback: r.reviewer_feedback || "—",
      quality: r.quality_score,
      vehiclePhotoUrl: await getVehicleImageUrl(r.photo_path),
      photos: await Promise.all((images || []).map(async (img) => ({
        imageUrl: await getVehicleImageUrl(img.image_path),
        description: img.description || "",
      }))),
      vin: r.vin || "—",
    };
  } catch {
    return null;
  }
}
