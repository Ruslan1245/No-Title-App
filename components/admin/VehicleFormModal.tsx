"use client";
import { useRef, useState } from "react";
import { Upload } from "@/components/ui/icons";

export type VehicleFormValues = {
  make: string;
  model: string;
  year: string;
  bodyStyle: string;
  status: "draft" | "published";
  vin: string;
  photo: File | null;
};

// Server Actions can't accept a File nested inside a plain object argument —
// only FormData (or a bare File) serializes reliably across the RSC boundary.
export function vehicleValuesToFormData(values: VehicleFormValues): FormData {
  const fd = new FormData();
  fd.append("make", values.make);
  fd.append("model", values.model);
  fd.append("year", values.year);
  fd.append("bodyStyle", values.bodyStyle);
  fd.append("status", values.status);
  fd.append("vin", values.vin);
  if (values.photo) fd.append("photo", values.photo);
  return fd;
}

const SCORE = 86; // simulated quality score, shown once a photo is attached

export function VehicleFormModal({
  title, initial, currentImageUrl, onCancel, onSubmit, submitting, error,
}: {
  title: string;
  initial: VehicleFormValues;
  currentImageUrl?: string;
  onCancel: () => void;
  onSubmit: (values: VehicleFormValues) => void;
  submitting: boolean;
  error?: string;
}) {
  const [values, setValues] = useState(initial);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(currentImageUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreviewUrl((prev) => { if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev); return URL.createObjectURL(file); });
    setValues((v) => ({ ...v, photo: file }));
  }

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 150, display: "grid", placeItems: "center", padding: 20, overflowY: "auto" }}
      onClick={onCancel}
    >
      <div className="card" style={{ width: "100%", maxWidth: 480, padding: 28, margin: "20px 0" }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 20, color: "var(--cream)", marginBottom: 18, letterSpacing: ".01em" }}>
          {title}
        </h3>
        {error ? <div className="form-error">{error}</div> : null}

        <div className="field">
          <label className="flabel">Reference photo</label>
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onFileChange} />
          <div className="uploader" onClick={() => fileInputRef.current?.click()} style={{ padding: 16 }}>
            {previewUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="" style={{ maxWidth: 140, maxHeight: 100, borderRadius: 4, marginBottom: 8, objectFit: "cover" }} />
                <div style={{ display: "flex", gap: 8, justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
                  <span className="chip chip-ok"><span className="dot" /> Quality {SCORE}</span>
                  <span style={{ color: "var(--muted)", fontSize: 12, fontFamily: "var(--mono)" }}>Tap to change</span>
                </div>
              </>
            ) : (
              <>
                <div className="ic" style={{ margin: "0 auto 8px" }}><Upload size={20} /></div>
                <b style={{ fontSize: 13 }}>Tap to add a photo</b>
                <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>Published immediately — no moderation queue for admin uploads</p>
              </>
            )}
          </div>
        </div>

        <div className="row-2" style={{ marginBottom: 14 }}>
          <div><label className="flabel">Make</label><input className="input" value={values.make} onChange={(e) => setValues((v) => ({ ...v, make: e.target.value }))} /></div>
          <div><label className="flabel">Model</label><input className="input" value={values.model} onChange={(e) => setValues((v) => ({ ...v, model: e.target.value }))} /></div>
        </div>
        <div className="row-2" style={{ marginBottom: 14 }}>
          <div><label className="flabel">Year</label><input className="input" type="number" value={values.year} onChange={(e) => setValues((v) => ({ ...v, year: e.target.value }))} /></div>
          <div><label className="flabel">Body style</label><input className="input" placeholder="Sedan, SUV, Pickup…" value={values.bodyStyle} onChange={(e) => setValues((v) => ({ ...v, bodyStyle: e.target.value }))} /></div>
        </div>
        <div className="field">
          <label className="flabel">VIN</label>
          <input
            className="input"
            maxLength={17}
            placeholder="17-character vehicle identification number"
            value={values.vin}
            onChange={(e) => setValues((v) => ({ ...v, vin: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") }))}
          />
        </div>
        <div style={{ marginBottom: 22 }}>
          <label className="flabel">Status</label>
          <select className="select" value={values.status} onChange={(e) => setValues((v) => ({ ...v, status: e.target.value as "draft" | "published" }))}>
            <option value="published">Published — visible to investigators</option>
            <option value="draft">Draft — hidden from investigators</option>
          </select>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn btn-primary" style={{ flex: 1 }} disabled={submitting} onClick={() => onSubmit(values)}>
            {submitting ? "Saving…" : "Save"}
          </button>
          <button className="btn btn-ghost" onClick={onCancel} disabled={submitting}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
