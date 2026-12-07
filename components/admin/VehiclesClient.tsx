"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, CarIcon, Edit, Trash } from "@/components/ui/icons";
import { DemoButton } from "@/components/app/DemoButton";
import { StatusChip } from "@/components/ui/StatusChip";
import { useToast } from "@/components/ui/Toast";
import { createVehicle, updateVehicle, deleteVehicle } from "@/lib/actions/vehicles";
import { VehicleFormModal, type VehicleFormValues } from "./VehicleFormModal";
import { FiltersPopover } from "@/components/ui/FiltersPopover";
import type { Vehicle } from "@/lib/demo-data";

const EMPTY_FORM: VehicleFormValues = {
  make: "", model: "", year: String(new Date().getFullYear()), bodyStyle: "", status: "published", vin: "", photo: null,
};

type ModalState = null | { mode: "add" } | { mode: "edit"; vehicle: Vehicle };
type SortKey = "newest" | "oldest" | "az";

function sortVehicles(list: Vehicle[], sort: SortKey): Vehicle[] {
  const arr = [...list];
  if (sort === "az") {
    arr.sort((a, b) => (a.make + a.model).localeCompare(b.make + b.model));
  } else {
    arr.sort((a, b) => {
      const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sort === "oldest" ? at - bt : bt - at;
    });
  }
  return arr;
}

export function VehiclesClient({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");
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
    const filtered = vehicles.filter(
      (v) =>
        (!needle || (v.make + " " + v.model).toLowerCase().includes(needle) || (v.vin || "").toLowerCase().includes(needle)) &&
        (!make || v.make === make) &&
        (!model || v.model === model) &&
        (!year || String(v.year) === year)
    );
    return sortVehicles(filtered, sort);
  }, [vehicles, q, make, model, year, sort]);

  const activeFilterCount = [make, model, year].filter(Boolean).length + (sort !== "newest" ? 1 : 0);
  function resetFilters() { setMake(""); setModel(""); setYear(""); setSort("newest"); }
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
        <FiltersPopover activeCount={activeFilterCount} onReset={resetFilters}>
          <div>
            <label>Make</label>
            <select className="select" value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
              <option value="">Any make</option>
              {makes.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label>Model</label>
            <select className="select" value={model} onChange={(e) => setModel(e.target.value)}>
              <option value="">Any model</option>
              {modelOptions.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label>Year</label>
            <select className="select" value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Any year</option>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label>Sort by</label>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="newest">Date added — newest first</option>
              <option value="oldest">Date added — oldest first</option>
              <option value="az">Make, A–Z</option>
            </select>
          </div>
        </FiltersPopover>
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
