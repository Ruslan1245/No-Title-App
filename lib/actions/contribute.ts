"use server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type ActionResult = { ok: true } | { error: string };

export async function createSubmission(input: {
  vehicleId: string;
  type: string;
  description: string;
  comments: string;
  qualityScore: number;
}): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }; // demo mode — nothing to persist

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const { error } = await supabase.from("submissions").insert({
    user_id: user.id,
    vehicle_id: input.vehicleId || null,
    title: `${input.type} submission`,
    type: input.type,
    description: input.description,
    comments: input.comments,
    status: "pending_review",
    quality_score: input.qualityScore || null,
  });
  if (error) return { error: error.message };
  return { ok: true };
}
