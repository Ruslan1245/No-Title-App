import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { updatedLabel, getVehicleImageUrl, getAvatarUrl } from "@/lib/data";
import { USERS as DEMO_USERS, VERIF as DEMO_VERIF, MOD as DEMO_MOD, VEHICLES as DEMO_VEHICLES, type Vehicle } from "@/lib/demo-data";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  agency: string;
  registered: string;
  verification: string;
  membership: string;
  avatarUrl?: string;
};

export type AdminVerifRow = {
  requestId: string;
  userId: string;
  name: string;
  agency: string;
  applied: string;
  status: string;
  avatarUrl?: string;
};

async function isCallerAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  return profile?.role === "admin";
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

const VF_LABEL: Record<string, string> = {
  approved: "Verified",
  pending: "Pending",
  under_review: "Pending",
  rejected: "Rejected",
  reverify: "Suspended",
};

type MembershipRow = { plan: string | null; status: string | null };
function oneOrFirst<T>(v: T | T[] | null | undefined): T | undefined {
  return Array.isArray(v) ? v[0] : v ?? undefined;
}

export async function getAdminUsers(): Promise<AdminUserRow[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_USERS.map((u, i) => ({
      id: String(i), name: u.n, email: u.e, agency: u.ag,
      registered: u.d, verification: u.vf, membership: u.mb,
    }));
  }
  if (!(await isCallerAdmin())) return [];

  const supabase = createClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, first_name, last_name, agency_name, verification_status, created_at, avatar_path, memberships(plan, status)")
    .order("created_at", { ascending: false });
  if (!profiles) return [];

  const admin = createAdminClient();
  const { data: authData } = await admin.auth.admin.listUsers({ perPage: 200 });
  const emailById = new Map((authData?.users || []).map((u) => [u.id, u.email || "—"]));

  return Promise.all(profiles.map(async (p) => {
    const m = oneOrFirst<MembershipRow>(p.memberships as unknown as MembershipRow | MembershipRow[]);
    return {
      id: p.id,
      name: `${p.first_name || ""} ${p.last_name || ""}`.trim() || "—",
      email: emailById.get(p.id) || "—",
      agency: p.agency_name || "—",
      registered: fmtDate(p.created_at),
      verification: VF_LABEL[p.verification_status] || p.verification_status,
      membership: m?.status === "active" ? (m.plan === "annual" ? "Annual" : "Monthly") : "—",
      avatarUrl: await getAvatarUrl(p.avatar_path),
    };
  }));
}

export async function getAdminVerifications(): Promise<AdminVerifRow[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_VERIF.map((v, i) => ({
      requestId: String(i), userId: String(i), name: v.n, agency: v.ag, applied: v.d, status: v.s,
    }));
  }
  if (!(await isCallerAdmin())) return [];

  const supabase = createClient();
  // verification_requests has two FKs to profiles (user_id and decided_by) —
  // the embed must be disambiguated by constraint name or PostgREST errors.
  const { data, error } = await supabase
    .from("verification_requests")
    .select("id, user_id, organization, status, applied_at, profiles!verification_requests_user_id_fkey(first_name, last_name, agency_name, avatar_path)")
    .in("status", ["pending", "under_review"])
    .order("applied_at", { ascending: false });
  if (error || !data) return [];

  type ProfileRow = { first_name: string | null; last_name: string | null; agency_name: string | null; avatar_path: string | null };

  return Promise.all(data.map(async (r) => {
    const p = oneOrFirst<ProfileRow>(r.profiles as unknown as ProfileRow | ProfileRow[]);
    const name = p ? `${p.first_name || ""} ${p.last_name || ""}`.trim() : "";
    return {
      requestId: r.id,
      userId: r.user_id,
      name: name || "—",
      agency: r.organization || p?.agency_name || "—",
      applied: fmtDate(r.applied_at),
      status: r.status === "under_review" ? "Under review" : "Pending",
      avatarUrl: await getAvatarUrl(p?.avatar_path),
    };
  }));
}

export type AdminSubmissionRow = {
  id: string;
  vehicleLabel: string;
  userName: string;
  agency: string;
  date: string;
  quality: number | null;
  status: string;
  imageUrl?: string;
  vin: string;
};

export async function getAdminSubmissions(): Promise<AdminSubmissionRow[]> {
  if (!isSupabaseConfigured()) {
    return DEMO_MOD.map((m, i) => ({
      id: String(i), vehicleLabel: m.v, userName: m.u, agency: m.ag, date: m.d, quality: m.q, status: m.s, vin: "",
    }));
  }
  if (!(await isCallerAdmin())) return [];

  const supabase = createClient();
  const { data } = await supabase
    .from("submissions")
    .select("id, status, quality_score, created_at, vin, vehicles(make, model, year), profiles(first_name, last_name, agency_name)")
    .eq("status", "pending_review")
    .order("created_at", { ascending: false });
  if (!data) return [];

  type VehicleRow = { make: string; model: string; year: number };
  type ProfileRow = { first_name: string | null; last_name: string | null; agency_name: string | null };

  const ids = data.map((r) => r.id);
  const imagePathById = new Map<string, string>();
  if (ids.length) {
    const { data: images } = await supabase
      .from("submission_images")
      .select("submission_id, image_path")
      .in("submission_id", ids);
    (images || []).forEach((img) => {
      if (img.image_path && !imagePathById.has(img.submission_id)) imagePathById.set(img.submission_id, img.image_path);
    });
  }

  return Promise.all(data.map(async (r) => {
    const v = oneOrFirst<VehicleRow>(r.vehicles as unknown as VehicleRow | VehicleRow[]);
    const p = oneOrFirst<ProfileRow>(r.profiles as unknown as ProfileRow | ProfileRow[]);
    return {
      id: r.id,
      vehicleLabel: v ? `${v.make} ${v.model} ${v.year}` : "—",
      userName: p ? `${p.first_name || ""} ${p.last_name || ""}`.trim() || "—" : "—",
      agency: p?.agency_name || "—",
      date: fmtDate(r.created_at),
      quality: r.quality_score,
      status: "Pending",
      imageUrl: await getVehicleImageUrl(imagePathById.get(r.id)),
      vin: r.vin || "—",
    };
  }));
}

export type AdminCounts = { submissions: number; verifications: number };

export async function getAdminCounts(): Promise<AdminCounts> {
  if (!isSupabaseConfigured()) {
    return { submissions: DEMO_MOD.length, verifications: DEMO_VERIF.length };
  }
  if (!(await isCallerAdmin())) return { submissions: 0, verifications: 0 };

  const supabase = createClient();
  const [{ count: submissions }, { count: verifications }] = await Promise.all([
    supabase.from("submissions").select("id", { count: "exact", head: true }).eq("status", "pending_review"),
    supabase.from("verification_requests").select("id", { count: "exact", head: true }).in("status", ["pending", "under_review"]),
  ]);
  return { submissions: submissions || 0, verifications: verifications || 0 };
}

// Unlike lib/data.ts's getVehicles() (which only returns published records for
// the investigator-facing search), admins need to see drafts too.
export async function getAdminVehicles(): Promise<Vehicle[]> {
  if (!isSupabaseConfigured()) return DEMO_VEHICLES;
  if (!(await isCallerAdmin())) return [];

  const supabase = createClient();
  const { data, error } = await supabase.from("vehicles").select("*").order("make").order("model");
  if (error || !data) return [];

  const ids = data.map((v) => v.id);
  const counts: Record<string, number> = {};
  if (ids.length) {
    const { data: refs } = await supabase.from("vehicle_references").select("vehicle_id").in("vehicle_id", ids);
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
  })));
}

export type AdminSubmissionDetail = {
  id: string;
  vehicleLabel: string;
  userName: string;
  agency: string;
  date: string;
  type: string;
  description: string;
  comments: string;
  quality: number | null;
  status: string;
  imageUrl?: string;
  userAvatarUrl?: string;
  vin: string;
};

const SUB_STATUS_LABEL: Record<string, string> = {
  pending_review: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  changes_requested: "Changes requested",
  draft: "Draft",
};

export async function getAdminSubmissionDetail(id: string): Promise<AdminSubmissionDetail | null> {
  if (!isSupabaseConfigured()) {
    const idx = Number(id);
    const m = DEMO_MOD[idx];
    if (!m) return null;
    return {
      id, vehicleLabel: m.v, userName: m.u, agency: m.ag, date: m.d,
      type: "New reference image", description: "Demonstration submission — no live data connected.",
      comments: "", quality: m.q, status: m.s, vin: "",
    };
  }
  if (!(await isCallerAdmin())) return null;

  const supabase = createClient();
  const { data: r, error } = await supabase
    .from("submissions")
    .select("id, type, description, comments, status, quality_score, created_at, vin, vehicles(make, model, year), profiles(first_name, last_name, agency_name, avatar_path)")
    .eq("id", id)
    .single();
  if (error || !r) return null;

  const { data: img } = await supabase
    .from("submission_images")
    .select("image_path")
    .eq("submission_id", id)
    .limit(1)
    .maybeSingle();

  type VehicleRow = { make: string; model: string; year: number };
  type ProfileRow = { first_name: string | null; last_name: string | null; agency_name: string | null; avatar_path: string | null };
  const v = oneOrFirst<VehicleRow>(r.vehicles as unknown as VehicleRow | VehicleRow[]);
  const p = oneOrFirst<ProfileRow>(r.profiles as unknown as ProfileRow | ProfileRow[]);

  return {
    id: r.id,
    vehicleLabel: v ? `${v.make} ${v.model} ${v.year}` : "—",
    userName: p ? `${p.first_name || ""} ${p.last_name || ""}`.trim() || "—" : "—",
    agency: p?.agency_name || "—",
    date: fmtDate(r.created_at),
    type: r.type || "—",
    description: r.description || "",
    comments: r.comments || "",
    quality: r.quality_score,
    status: SUB_STATUS_LABEL[r.status] || r.status,
    userAvatarUrl: await getAvatarUrl(p?.avatar_path),
    vin: r.vin || "—",
    imageUrl: await getVehicleImageUrl(img?.image_path),
  };
}

export type AdminRefPoint = { id: string; zone: string; description: string; code: string; status: string; imageUrl?: string };

export async function getAdminVehicleDetail(
  id: string
): Promise<{ vehicle: Vehicle; refs: AdminRefPoint[] } | null> {
  if (!isSupabaseConfigured()) {
    const v = DEMO_VEHICLES.find((x) => x.id === id);
    if (!v) return null;
    const zones = ["A", "B", "C", "D", "E"].slice(0, v.refs);
    return {
      vehicle: v,
      refs: zones.map((z, i) => ({ id: z, zone: z, description: "Demonstration placeholder — no real location shown", code: `REF·${z}${i + 1}`, status: "Published" })),
    };
  }
  if (!(await isCallerAdmin())) return null;

  const supabase = createClient();
  const { data: r, error } = await supabase.from("vehicles").select("*").eq("id", id).single();
  if (error || !r) return null;

  const { data: refs } = await supabase
    .from("vehicle_references")
    .select("*")
    .eq("vehicle_id", id)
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
      status: x.status === "published" ? "Published" : "Draft",
      imageUrl: await getVehicleImageUrl(x.image_path),
    }))),
  };
}
