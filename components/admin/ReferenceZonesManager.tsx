"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { addReferenceZone, updateReferenceZone, deleteReferenceZone } from "@/lib/actions/references";
import { ReferenceZoneFormModal, type ReferenceZoneFormValues } from "./ReferenceZoneFormModal";
import { StatusChip } from "@/components/ui/StatusChip";
import type { AdminRefPoint } from "@/lib/admin-data";

function nextZoneLabel(refs: { zone: string }[]): string {
  const used = new Set(refs.map((r) => r.zone));
  for (let i = 0; i < 26; i++) {
    const letter = String.fromCharCode(65 + i);
    if (!used.has(letter)) return letter;
  }
  return "A";
}

function toFormData(values: ReferenceZoneFormValues): FormData {
  const fd = new FormData();
  fd.append("zoneLabel", values.zoneLabel);
  fd.append("refCode", values.refCode);
  fd.append("description", values.description);
  fd.append("status", values.status);
  if (values.photo) fd.append("photo", values.photo);
  return fd;
}

export function ReferenceZonesManager({ vehicleId, refs }: { vehicleId: string; refs: AdminRefPoint[] }) {
  const router = useRouter();
  const toast = useToast();
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<AdminRefPoint | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function handleAdd(values: ReferenceZoneFormValues) {
    setSubmitting(true);
    setError(undefined);
    const res = await addReferenceZone(vehicleId, toFormData(values));
    setSubmitting(false);
    if ("error" in res) { setError(res.error); return; }
    toast("Reference zone added");
    setAdding(false);
    router.refresh();
  }

  async function handleEdit(values: ReferenceZoneFormValues) {
    if (!editing) return;
    setSubmitting(true);
    setError(undefined);
    const res = await updateReferenceZone(editing.id, vehicleId, toFormData(values));
    setSubmitting(false);
    if ("error" in res) { setError(res.error); return; }
    toast("Reference zone updated");
    setEditing(null);
    router.refresh();
  }

  async function handleDelete(r: AdminRefPoint) {
    if (!window.confirm(`Delete reference zone ${r.zone}? This cannot be undone.`)) return;
    const res = await deleteReferenceZone(r.id, vehicleId);
    if ("error" in res) { toast(res.error); return; }
    toast("Reference zone deleted");
    router.refresh();
  }

  return (
    <>
      {refs.length === 0 ? (
        <div className="empty"><h3>No reference zones yet</h3><p>Add the first VIN etch location below.</p></div>
      ) : (
        <div className="ref-points">
          {refs.map((r) => {
            const open = openIds.has(r.id);
            const toggle = () => setOpenIds((prev) => {
              const next = new Set(prev);
              if (next.has(r.id)) next.delete(r.id); else next.add(r.id);
              return next;
            });
            return (
              <div className={`ref-point${open ? " ref-point-open" : ""}`} key={r.id}>
                <button type="button" className="ref-point-head" onClick={toggle}>
                  <div className="rn">{r.zone}</div>
                  <div><b>Reference zone {r.zone}</b><span>{open ? "Tap to collapse" : "Tap to view"}</span></div>
                  <StatusChip value={r.status} className="mono" />
                  <span className="mono">{r.code}</span>
                </button>
                {open ? (
                  <div className="ref-point-body">
                    {r.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={r.imageUrl} alt={`Zone ${r.zone} VIN etch location`} className="ref-point-img" />
                    ) : (
                      <div className="ref-point-img ref-point-img-empty">No photo yet</div>
                    )}
                    <p>{r.description || "No description yet."}</p>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setEditing(r)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r)}>Delete</button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <button className="btn btn-soft btn-sm" style={{ marginTop: 12 }} onClick={() => setAdding(true)}>
        Add reference zone
      </button>

      {adding ? (
        <ReferenceZoneFormModal
          title="Add reference zone"
          initial={{ zoneLabel: nextZoneLabel(refs), refCode: "", description: "", status: "published", photo: null }}
          onCancel={() => setAdding(false)}
          onSubmit={handleAdd}
          submitting={submitting}
          error={error}
        />
      ) : null}

      {editing ? (
        <ReferenceZoneFormModal
          title={`Edit reference zone ${editing.zone}`}
          initial={{
            zoneLabel: editing.zone,
            refCode: editing.code,
            description: editing.description,
            status: editing.status === "Published" ? "published" : "draft",
            photo: null,
          }}
          currentImageUrl={editing.imageUrl}
          onCancel={() => setEditing(null)}
          onSubmit={handleEdit}
          submitting={submitting}
          error={error}
        />
      ) : null}
    </>
  );
}
