"use client";
import { useState } from "react";

export type VehicleFormValues = {
  make: string;
  model: string;
  year: string;
  bodyStyle: string;
  status: "draft" | "published";
  vin: string;
};

export function VehicleFormModal({
  title, initial, onCancel, onSubmit, submitting, error,
}: {
  title: string;
  initial: VehicleFormValues;
  onCancel: () => void;
  onSubmit: (values: VehicleFormValues) => void;
  submitting: boolean;
  error?: string;
}) {
  const [values, setValues] = useState(initial);

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 150, display: "grid", placeItems: "center", padding: 20 }}
      onClick={onCancel}
    >
      <div className="card" style={{ width: "100%", maxWidth: 440, padding: 28 }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 20, color: "var(--cream)", marginBottom: 18, letterSpacing: ".01em" }}>
          {title}
        </h3>
        {error ? <div className="form-error">{error}</div> : null}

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
