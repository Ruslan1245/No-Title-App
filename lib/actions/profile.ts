"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AVATAR_BUCKET } from "@/lib/data";

export type ActionResult = { ok: true } | { error: string };

export async function uploadAvatar(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return { ok: true }; // demo mode — nothing to persist

  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Not signed in." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };

  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const path = `${user.id}.${ext}`;

  const { error: uploadErr } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type || "image/jpeg" });
  if (uploadErr) return { error: uploadErr.message };

  const { error: profErr } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", user.id);
  if (profErr) return { error: profErr.message };

  revalidatePath("/", "layout");
  return { ok: true };
}
