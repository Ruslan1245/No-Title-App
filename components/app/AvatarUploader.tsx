"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { uploadAvatar } from "@/lib/actions/profile";

export function AvatarUploader({ currentUrl, label = "Upload photo" }: { currentUrl?: string; label?: string }) {
  const router = useRouter();
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | undefined>(currentUrl);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview((prev) => { if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev); return URL.createObjectURL(file); });

    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadAvatar(fd);
    setBusy(false);
    if ("error" in res) { toast(res.error); return; }
    toast("Photo updated");
    router.refresh();
  }

  return (
    <div className="field">
      <label>Photo</label>
      <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onChange} />
      <button
        type="button"
        className="uploader"
        style={{ padding: 20, width: "100%" }}
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" style={{ width: 64, height: 64, borderRadius: 4, objectFit: "cover", margin: "0 auto 10px", display: "block" }} />
        ) : (
          <b>{label}</b>
        )}
        <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>
          {busy ? "Uploading…" : "PNG or JPG · click to change"}
        </p>
      </button>
    </div>
  );
}
