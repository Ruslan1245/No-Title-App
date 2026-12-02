"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CarIcon, Edit, Trash } from "@/components/ui/icons";
import { DemoButton } from "@/components/app/DemoButton";
import { StatusChip } from "@/components/ui/StatusChip";
import { useToast } from "@/components/ui/Toast";
import { createVehicle, updateVehicle, deleteVehicle } from "@/lib/actions/vehicles";
import { VehicleFormModal, type VehicleFormValues } from "./VehicleFormModal";
import type { Vehicle } from "@/lib/demo-data";

const EMPTY_FORM: VehicleFormValues = {
  make: "", model: "", year: String(new Date().getFullYear()), bodyStyle: "", status: "published", vin: "", photo: null,
};

type ModalState = null | { mode: "add" } | { mode: "edit"; vehicle: Vehicle };

export function VehiclesClient({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [modal, setModal] = useState<ModalState>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();

  // Derived from the live list (not a static mapping) so filters never miss
  // makes/models an admin has actually added.
  const makes = useMemo(() => [...new Set(vehicles.map((v) => v.make))].sort(), [vehicles]);
  const modelsByMake = useMemo(() => {
    const map: Record<string, string[]> = {};
    vehicles.forEach((v) => {
      (map[v.make] ||= []);
      if (!map[v.make].includes(v.model)) map[v.make].push(v.model);
    });
    Object.values(map).forEach((arr) => arr.sort());
    return map;
  }, [vehicles]);
  const years = useMemo(() => [...new Set(vehicles.map((v) => v.year))].sort((a, b) => b - a), [vehicles]);
  const modelOptions = make ? (modelsByMake[make] || []) : [...new Set(vehicles.map((v) => v.model))].sort();

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return vehicles.filter(
      (v) =>
        (!needle || (v.make + " " + v.model).toLowerCase().includes(needle) || (v.vin || "").toLowerCase().includes(needle)) &&
        (!make || v.make === make) &&
        (!model || v.model === model) &&
        (!year || String(v.year) === year)
    );
  }, [vehicles, q, make, model, year]);

  function resetFilters() { setQ(""); setMake(""); setModel(""); setYear(""); }
  function openAdd() { setFormError(undefined); setModal({ mode: "add" }); }
  function openEdit(v: Vehicle) { setFormError(undefined); setModal({ mode: "edit", vehicle: v }); }

  async function handleSubmit(values: VehicleFormValues) {
    const yearNum = parseInt(values.year, 10);
    const input = { make: values.make, model: values.model, year: yearNum, bodyStyle: values.bodyStyle, status: values.status, vin: values.vin, photo: values.photo };
    setSubmitting(true);
    setFormError(undefined);
    const res = modal && modal.mode === "edit" ? await updateVehicle(modal.vehicle.id, input) : await createVehicle(input);
    setSubmitting(false);
    if ("error" in res) { setFormError(res.error); return; }
    toast(modal && modal.mode === "edit" ? "Vehicle updated" : "Vehicle added");
    setModal(null);
    router.refresh();
  }

  async function handleDelete(v: Vehicle) {
    if (!window.confirm(`Delete ${v.make} ${v.model} ${v.year}? This cannot be undone.`)) return;
    const res = await deleteVehicle(v.id);
    if ("error" in res) { toast(res.error); return; }
    toast("Vehicle deleted");
    router.refresh();
  }

  return (
    <>
      <div className="page-head">
        <h2>Vehicle management</h2>
        <p>Manage reference records. <span className="demo-tag">Live data</span></p>
      </div>

      <div className="toolbar" style={{ flexWrap: "wrap" }}>
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Search make, model or VIN…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: "auto" }} value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
          <option value="">Any make</option>
          {makes.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="select" style={{ width: "auto" }} value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="">Any model</option>
          {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="select" style={{ width: "auto" }} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Any year</option>
          {years.map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
        {(q || make || model || year) ? <button className="btn btn-ghost btn-sm" onClick={resetFilters}>Reset</button> : null}
        <DemoButton msg="Demo — CSV import" className="btn btn-soft btn-sm">Import CSV</DemoButton>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>Add vehicle</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Record</th><th>VIN</th><th>Year</th><th>Refs</th><th>Status</th><th>Updated</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} style={{ textAlign: "center", color: "var(--muted)", padding: 34 }}>No vehicles match your filters.</td></tr>
            ) : rows.map((v) => (
              <tr key={v.id} style={{ cursor: "pointer" }} onClick={() => router.push(`/admin/vehicles/${v.id}`)}>
                <td>
                  <div className="cell-user">
                    <div className="l-ic" style={{ width: 34, height: 34, color: "var(--muted-2)", overflow: "hidden" }}>
                      {v.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={v.imageUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <span style={{ width: 24, display: "grid" }}><CarIcon /></span>
                      )}
                    </div>
                    <div><b>{v.make} {v.model}</b><span>{v.body} · {v.id}</span></div>
                  </div>
                </td>
                <td className="mono">{v.vin || "—"}</td>
                <td className="mono">{v.year}</td>
                <td className="mono">{v.refs}</td>
                <td><StatusChip value={v.status} /></td>
                <td style={{ color: "var(--muted)" }}>{v.updated}</td>
                <td onClick={(e) => e.stopPropagation()}>
                  <div className="t-actions">
                    <button title="Edit" onClick={() => openEdit(v)}><Edit size={14} /></button>
                    <button title="Delete" onClick={() => handleDelete(v)}><Trash size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal ? (
        <VehicleFormModal
          title={modal.mode === "edit" ? "Edit vehicle" : "Add vehicle"}
          initial={
            modal.mode === "edit"
              ? {
                  make: modal.vehicle.make,
                  model: modal.vehicle.model,
                  year: String(modal.vehicle.year),
                  bodyStyle: modal.vehicle.body === "—" ? "" : modal.vehicle.body,
                  status: modal.vehicle.status === "Published" ? "published" : "draft",
                  vin: modal.vehicle.vin || "",
                  photo: null,
                }
              : EMPTY_FORM
          }
          currentImageUrl={modal.mode === "edit" ? modal.vehicle.imageUrl : undefined}
          onCancel={() => setModal(null)}
          onSubmit={handleSubmit}
          submitting={submitting}
          error={formError}
        />
      ) : null}
    </>
  );
}
