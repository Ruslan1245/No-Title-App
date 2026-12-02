"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CarIcon, Search } from "@/components/ui/icons";
import type { Vehicle } from "@/lib/demo-data";

function VehicleCard({ v }: { v: Vehicle }) {
  return (
    <Link href={`/vehicles/${v.id}`} className="card veh-card">
      <div className="veh-thumb">
        <span className="yr mono">{v.year}</span>
        {v.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={v.imageUrl} alt={`${v.make} ${v.model}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <CarIcon />
        )}
        <span className="cnt chip chip-info">{v.refs} refs</span>
      </div>
      <div className="veh-body">
        <b>{v.make} {v.model}</b>
        <div className="m">{v.body} · {v.year}</div>
        {v.vin ? <div className="m" style={{ marginTop: 2 }}>VIN {v.vin}</div> : null}
        <div className="foot">
          <span className="mono">{v.id}</span>
          <span className="chip chip-info">Open →</span>
        </div>
      </div>
    </Link>
  );
}

export function SearchClient({
  vehicles, models, years,
}: {
  vehicles: Vehicle[];
  models: Record<string, string[]>;
  years: number[];
}) {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [vin, setVin] = useState("");
  const [applied, setApplied] = useState({ make: "", model: "", year: "" });

  const modelOptions = useMemo(
    () => (make ? models[make] || [] : Object.values(models).flat()),
    [make, models]
  );

  const results = useMemo(() => {
    const vinNeedle = vin.trim().toUpperCase();
    return vehicles.filter(
      (v) =>
        (!applied.make || v.make === applied.make) &&
        (!applied.model || v.model === applied.model) &&
        (!applied.year || String(v.year) === applied.year) &&
        (!vinNeedle || (v.vin || "").toUpperCase().includes(vinNeedle))
    );
  }, [vehicles, applied, vin]);

  const reset = () => { setMake(""); setModel(""); setYear(""); setVin(""); setApplied({ make: "", model: "", year: "" }); };

  return (
    <>
      <div className="page-head">
        <h2>Vehicle search</h2>
        <p>Filter the reference directory. <span className="demo-tag">Demo data</span></p>
      </div>

      <div className="card search-console">
        <div className="toolbar" style={{ marginBottom: 14 }}>
          <div className="search-input">
            <Search size={16} />
            <input placeholder="Search by VIN…" value={vin} onChange={(e) => setVin(e.target.value)} />
          </div>
        </div>
        <div className="search-fields">
          <div>
            <label>Make</label>
            <select className="select" value={make} onChange={(e) => { setMake(e.target.value); setModel(""); }}>
              <option value="">Any make</option>
              {Object.keys(models).map((m) => <option key={m} value={m}>{m}</option>)}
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
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn-primary" onClick={() => setApplied({ make, model, year })}>Search</button>
            <button className="btn btn-ghost" onClick={reset}>Reset</button>
          </div>
        </div>
      </div>

      {results.length > 0 ? (
        <>
          <div style={{ margin: "18px 2px 0", color: "var(--muted)", fontSize: 12, fontFamily: "var(--mono)", letterSpacing: ".06em", textTransform: "uppercase" }}>
            <b style={{ color: "var(--tan)" }}>{results.length}</b> record{results.length > 1 ? "s" : ""} · demonstration data
          </div>
          <div className="veh-grid">
            {results.map((v) => <VehicleCard key={v.id} v={v} />)}
          </div>
        </>
      ) : (
        <div className="empty">
          <div className="ic"><Search size={26} sw={1.8} /></div>
          <h3>No records match</h3>
          <p>Try a broader make or year, or reset the filters.</p>
          <button className="btn btn-soft btn-sm" style={{ marginTop: 14 }} onClick={reset}>Reset filters</button>
        </div>
      )}
    </>
  );
}
