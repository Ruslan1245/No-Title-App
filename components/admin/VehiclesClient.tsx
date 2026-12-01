"use client";
import { useMemo, useState } from "react";
import { Search, CarIcon, Edit, Trash } from "@/components/ui/icons";
import { DemoButton } from "@/components/app/DemoButton";
import { StatusChip } from "@/components/ui/StatusChip";
import type { Vehicle } from "@/lib/demo-data";

export function VehiclesClient({ vehicles }: { vehicles: Vehicle[] }) {
  const [q, setQ] = useState("");
  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return vehicles.filter((v) => (v.make + " " + v.model).toLowerCase().includes(needle));
  }, [vehicles, q]);

  return (
    <>
      <div className="page-head">
        <h2>Vehicle management</h2>
        <p>Manage demonstration records without code. <span className="demo-tag">Demo</span></p>
      </div>

      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Search make or model…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <DemoButton msg="Demo — CSV import" className="btn btn-soft btn-sm">Import CSV</DemoButton>
        <DemoButton msg="Demo — add vehicle" className="btn btn-primary btn-sm">Add vehicle</DemoButton>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Record</th><th>Year</th><th>Refs</th><th>Status</th><th>Updated</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.id}>
                <td>
                  <div className="cell-user">
                    <div className="l-ic" style={{ width: 34, height: 34, color: "var(--muted-2)" }}>
                      <span style={{ width: 24, display: "grid" }}><CarIcon /></span>
                    </div>
                    <div><b>{v.make} {v.model}</b><span>{v.body} · {v.id}</span></div>
                  </div>
                </td>
                <td className="mono">{v.year}</td>
                <td className="mono">{v.refs}</td>
                <td><StatusChip value={v.status} /></td>
                <td style={{ color: "var(--muted)" }}>{v.updated}</td>
                <td>
                  <div className="t-actions">
                    <DemoButton msg="Demo — edit record" title="Edit" className=""><Edit size={14} /></DemoButton>
                    <DemoButton msg="Demo — archived" title="Delete" className=""><Trash size={14} /></DemoButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
