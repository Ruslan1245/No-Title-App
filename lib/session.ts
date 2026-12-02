/* Resolves the current user for the app shells. Uses the Supabase session +
   profile when configured; otherwise returns a fictional demo identity so the
   portal is explorable before auth is wired. */
import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAvatarUrl } from "@/lib/data";

export type Profile = {
  id: string | null;
  name: string;
  email: string;
  org: string;
  roleTitle: string;
  role: "investigator" | "admin";
  verificationStatus: string;
  initials: string;
  reverifyDue?: string | null;
  avatarUrl?: string;
};

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

const DEMO_INVESTIGATOR: Profile = {
  id: null, name: "Jordan Reyes", email: "j.reyes@agency.gov",
  org: "Metro Auto Theft Unit", roleTitle: "Field investigator",
  role: "investigator", verificationStatus: "approved", initials: "JR",
  reverifyDue: "58 days",
};
const DEMO_ADMIN: Profile = {
  id: null, name: "Alex Dunn", email: "a.dunn@ntmc.gov",
  org: "Platform administrator", roleTitle: "Administrator",
  role: "admin", verificationStatus: "approved", initials: "AD",
};

export async function getProfile(fallback: "investigator" | "admin" = "investigator"): Promise<Profile> {
  const demo = fallback === "admin" ? DEMO_ADMIN : DEMO_INVESTIGATOR;
  if (!isSupabaseConfigured()) return demo;

  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return demo;
    const { data: p } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, agency_name, role_title, role, verification_status, reverify_due, avatar_path")
      .eq("id", user.id)
      .single();
    if (!p) return demo;
    const name = `${p.first_name || ""} ${p.last_name || ""}`.trim() || user.email || "Investigator";
    return {
      id: p.id,
      name,
      email: user.email || "",
      org: p.agency_name || "—",
      roleTitle: p.role_title || "Investigator",
      role: p.role === "admin" ? "admin" : "investigator",
      verificationStatus: p.verification_status || "pending",
      initials: initialsOf(name),
      reverifyDue: p.reverify_due,
      avatarUrl: await getAvatarUrl(p.avatar_path),
    };
  } catch {
    return demo;
  }
}
