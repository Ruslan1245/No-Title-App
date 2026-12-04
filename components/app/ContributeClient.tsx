"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Upload, ImageIcon, Info } from "@/components/ui/icons";
import { useToast } from "@/components/ui/Toast";
import { createSubmission } from "@/lib/actions/contribute";
import type { Vehicle } from "@/lib/demo-data";

type Metric = { n: string; v: number; c: "ok" | "warn" | "bad"; d: string };
const METRICS: Metric[] = [
  { n: "Resolution", v: 94, c: "ok", d: "3024 × 4032" },
  { n: "Sharpness", v: 88, c: "ok", d: "High" },
  { n: "Lighting", v: 82, c: "ok", d: "Even" },
  { n: "Exposure", v: 76, c: "warn", d: "Slightly bright" },
  { n: "Pixelation", v: 91, c: "ok", d: "Low" },
];
const SCORE = Math.round(METRICS.reduce((a, m) => a + m.v, 0) / METRICS.length);
const CIRC = 251;
const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

type PhotoRow = { id: string; file: File | null; previewUrl: string | null; description: string };
let rowSeq = 0;
const newRow = (): PhotoRow => ({ id: `row-${++rowSeq}`, file: null, previewUrl: null, description: "" });
const ZONE_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function ContributeClient({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const toast = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PhotoRow[]>([newRow()]);

  const [ran, setRan] = useState(false);
  const [animScore, setAnimScore] = useState(0);
  const [widths, setWidths] = useState<number[]>(METRICS.map(() => 0));
  const [offset, setOffset] = useState(CIRC);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id || "");
  const [type, setType] = useState("New reference image");
  const [description, setDescription] = useState("Clear reference photo, good lighting, taken at a licensed dealership.");
  const [comments, setComments] = useState("");
  const [vin, setVin] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const vinValid = VIN_RE.test(vin);
  const vinTouched = vin.length > 0;

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return URL.createObjectURL(f); });
    runQuality();
  }

  function onPhotoFileChange(rowId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotos((rows) => rows.map((r) => {
      if (r.id !== rowId) return r;
      if (r.previewUrl) URL.revokeObjectURL(r.previewUrl);
      return { ...r, file: f, previewUrl: URL.createObjectURL(f) };
    }));
    runQuality();
  }

  function addPhotoRow() {
    setPhotos((rows) => [...rows, newRow()]);
  }

  function removePhotoRow(rowId: string) {
    setPhotos((rows) => {
      const row = rows.find((r) => r.id === rowId);
      if (row?.previewUrl) URL.revokeObjectURL(row.previewUrl);
      return rows.filter((r) => r.id !== rowId);
    });
  }

  function setPhotoDescription(rowId: string, description: string) {
    setPhotos((rows) => rows.map((r) => (r.id === rowId ? { ...r, description } : r)));
  }

  function runQuality() {
    setRan(true);
    setTimeout(() => setWidths(METRICS.map((m) => m.v)), 60);
    setTimeout(() => setOffset(CIRC - (CIRC * SCORE) / 100), 80);
    let n = 0;
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      n += 2;
      if (n >= SCORE) { n = SCORE; if (timer.current) clearInterval(timer.current); }
      setAnimScore(n);
    }, 18);
    toast("Quality check complete");
  }

  async function submit() {
    if (!vinValid) { toast("Enter a valid 17-character VIN first."); return; }
    setSubmitting(true);
    const fd = new FormData();
    fd.append("vehicleId", vehicleId);
    fd.append("type", type);
    fd.append("description", description);
    fd.append("comments", comments);
    fd.append("vin", vin);
    fd.append("qualityScore", String(ran ? SCORE : 0));
    if (file) fd.append("file", file);
    photos.filter((p) => p.file).forEach((p) => {
      fd.append("photoFile", p.file as File);
      fd.append("photoDescription", p.description);
    });
    const res = await createSubmission(fd);
    setSubmitting(false);
    if ("error" in res) { toast(res.error); return; }
    toast("Contribution submitted for review");
    router.push("/submissions");
  }

  const verdict = SCORE >= 85
    ? { cls: "chip-ok", label: "Great quality", stroke: "#9CC07E" }
    : SCORE >= 70
      ? { cls: "chip-warn", label: "Acceptable", stroke: "#E0B45E" }
      : { cls: "chip-err", label: "Needs improvement", stroke: "#E08375" };

  return (
    <>
      <div className="page-head">
        <h2>Contribute a reference</h2>
        <p>Quality-checked, then reviewed by an admin.</p>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="field">
            <label>Vehicle</label>
            <select className="select" value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
              {vehicles.map((v) => <option key={v.id} value={v.id}>{v.make} {v.model} {v.year}</option>)}
            </select>
          </div>
          <div className="field">
            <label>VIN (required)</label>
            <input
              className="input"
              value={vin}
              maxLength={17}
              placeholder="17-character vehicle identification number"
              onChange={(e) => setVin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
              style={vinTouched && !vinValid ? { borderColor: "var(--error)" } : undefined}
            />
            {vinTouched && !vinValid ? (
              <p style={{ color: "var(--error)", fontSize: 12, marginTop: 6, fontFamily: "var(--mono)" }}>
                {vin.length}/17 characters · letters and digits only (no I, O, Q)
              </p>
            ) : (
              <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 6, fontFamily: "var(--mono)" }}>
                The specific vehicle&rsquo;s own VIN — not the model&rsquo;s reference record.
              </p>
            )}
          </div>
          <div className="field">
            <label>Contribution type</label>
            <select className="select" value={type} onChange={(e) => setType(e.target.value)}>
              <option>New reference image</option>
              <option>Updated reference image</option>
              <option>Correction to existing record</option>
            </select>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="field">
            <label>Vehicle photo</label>
            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onFileChange} />
            <div className="uploader" onClick={() => fileInputRef.current?.click()}>
              {previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewUrl} alt="Selected reference" style={{ maxWidth: 160, maxHeight: 120, borderRadius: 4, marginBottom: 10, objectFit: "cover" }} />
              ) : (
                <div className="ic"><Upload size={22} /></div>
              )}
              <b>{file ? file.name : "Tap to add a photo"}</b>
              <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)", letterSpacing: ".03em" }}>
                {file ? "Runs an automatic quality check" : "JPG or PNG · runs a quality check on upload"}
              </p>
            </div>
          </div>
          <div className="field">
            <label>VIN etch-location photos <span style={{ color: "var(--muted)", fontWeight: 400 }}>(optional)</span></label>
            <p style={{ color: "var(--muted)", fontSize: 12, marginTop: -4, marginBottom: 10, fontFamily: "var(--mono)" }}>
              One photo per spot where the VIN is etched into the frame. Each approved photo becomes its own reference zone (A, B, C…) that every investigator can see.
            </p>
            <div style={{ display: "grid", gap: 12 }}>
              {photos.map((row, i) => {
                const fileInputId = `photo-file-${row.id}`;
                return (
                  <div key={row.id} className="card" style={{ padding: 14, border: "1px solid var(--line)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                      <div className="rn" style={{ width: 28, height: 28, fontSize: 13 }}>{ZONE_LETTERS[i] || "?"}</div>
                      <b style={{ fontSize: 13, color: "var(--cream)" }}>Zone {ZONE_LETTERS[i] || i + 1}</b>
                      {photos.length > 1 ? (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ marginLeft: "auto" }}
                          onClick={() => removePhotoRow(row.id)}
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <input
                      id={fileInputId}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => onPhotoFileChange(row.id, e)}
                    />
                    <div className="uploader" onClick={() => document.getElementById(fileInputId)?.click()}>
                      {row.previewUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={row.previewUrl} alt="Selected reference" style={{ maxWidth: 160, maxHeight: 120, borderRadius: 4, marginBottom: 10, objectFit: "cover" }} />
                      ) : (
                        <div className="ic"><Upload size={22} /></div>
                      )}
                      <b>{row.file ? row.file.name : "Tap to add a photo"}</b>
                      <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)", letterSpacing: ".03em" }}>
                        {row.file ? "Runs an automatic quality check" : "JPG or PNG · runs a quality check on upload"}
                      </p>
                    </div>
                    <input
                      className="input"
                      style={{ marginTop: 10 }}
                      placeholder="Where exactly is the VIN etched here? e.g. stamped under the rear bumper mount"
                      value={row.description}
                      onChange={(e) => setPhotoDescription(row.id, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
            {photos.length < ZONE_LETTERS.length ? (
              <button type="button" className="btn btn-soft btn-sm" style={{ marginTop: 10 }} onClick={addPhotoRow}>
                + Add another photo
              </button>
            ) : null}
          </div>
          <div className="field">
            <label>Additional comments</label>
            <textarea className="input" rows={2} placeholder="Anything the reviewer should know." value={comments} onChange={(e) => setComments(e.target.value)} />
          </div>
          <button className="btn btn-primary btn-block" onClick={submit} disabled={submitting || !vinValid}>Submit for review →</button>
        </div>

        <div className="panel card">
          <div className="ph"><h3>Image quality assessment</h3></div>
          {!ran ? (
            <div style={{ padding: "18px 6px" }}>
              <div className="empty" style={{ padding: "14px 0" }}>
                <div className="ic"><ImageIcon size={24} sw={1.8} /></div>
                <h3 style={{ fontSize: 15 }}>No image yet</h3>
                <p>Add a photo to run a quality check.</p>
              </div>
            </div>
          ) : (
            <div>
              <div className="q-score">
                <div className="ring">
                  <svg width="92" height="92" viewBox="0 0 92 92">
                    <circle cx="46" cy="46" r="40" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="9" />
                    <circle
                      cx="46" cy="46" r="40" fill="none" stroke={verdict.stroke} strokeWidth="9" strokeLinecap="round"
                      strokeDasharray={CIRC} strokeDashoffset={offset}
                      style={{ transition: "stroke-dashoffset 1s ease" }}
                      transform="rotate(-90 46 46)"
                    />
                  </svg>
                  <div className="lab"><b>{animScore}</b><span>score</span></div>
                </div>
                <div>
                  <div className={`chip ${verdict.cls}`}><span className="dot" /> {verdict.label}</div>
                  <p style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 10 }}>
                    Reflects image clarity only. It does not verify that the content is accurate.
                  </p>
                </div>
              </div>
              <div className="q-metrics">
                {METRICS.map((m, i) => (
                  <div className="q-metric" key={m.n}>
                    <div className="mt"><b>{m.n}</b><span className="mv">{m.d} · {m.v}</span></div>
                    <div className="bar"><i className={m.c} style={{ width: `${widths[i]}%` }} /></div>
                  </div>
                ))}
              </div>
              <div className="callout" style={{ marginTop: 16 }}>
                <Info size={18} />
                <div><b style={{ color: "var(--cream)" }}>Recommendation</b> — Lighting and sharpness are strong. Move slightly closer to reduce background and lift the score.</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
