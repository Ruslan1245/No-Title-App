"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { updateVehicle, deleteVehicle } from "@/lib/actions/vehicles";
import { VehicleFormModal, type VehicleFormValues } from "./VehicleFormModal";
import type { Vehicle } from "@/lib/demo-data";

export function VehicleDetailActions({ vehicle }: { vehicle: Vehicle }) {
  const router = useRouter();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  async function handleSubmit(values: VehicleFormValues) {
    const yearNum = parseInt(values.year, 10);
    setSubmitting(true);
    setError(undefined);
    const res = await updateVehicle(vehicle.id, {
      make: values.make, model: values.model, year: yearNum, bodyStyle: values.bodyStyle, status: values.status, vin: values.vin, photo: values.photo,
    });
    setSubmitting(false);
    if ("error" in res) { setError(res.error); return; }
    toast("Vehicle updated");
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!window.confirm(`Delete ${vehicle.make} ${vehicle.model} ${vehicle.year}? This cannot be undone.`)) return;
    const res = await deleteVehicle(vehicle.id);
    if ("error" in res) { toast(res.error); return; }
    toast("Vehicle deleted");
    router.push("/admin/vehicles");
    router.refresh();
  }

  return (
    <>
      <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
        <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit vehicle</button>
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete vehicle</button>
      </div>

      {editing ? (
        <VehicleFormModal
          title="Edit vehicle"
          initial={{
            make: vehicle.make,
            model: vehicle.model,
            year: String(vehicle.year),
            bodyStyle: vehicle.body === "—" ? "" : vehicle.body,
            status: vehicle.status === "Published" ? "published" : "draft",
            vin: vehicle.vin || "",
            photo: null,
          }}
          currentImageUrl={vehicle.imageUrl}
          onCancel={() => setEditing(false)}
          onSubmit={handleSubmit}
          submitting={submitting}
          error={error}
        />
      ) : null}
    </>
  );
}
