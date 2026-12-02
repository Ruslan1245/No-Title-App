"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CarIcon, Search } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import type { AdminSubmissionRow } from "@/lib/admin-data";

export function SubmissionsClient({ rows }: { rows: AdminSubmissionRow[] }) {
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const needle = q.trim().toUpperCase();
    if (!needle) return rows;
    return rows.filter(
      (m) => m.vin.toUpperCase().includes(needle) || m.vehicleLabel.toUpperCase().includes(needle) || m.userName.toUpperCase().includes(needle)
    );
  }, [rows, q]);

  return (
    <>
      <div className="page-head">
        <h2>Submission moderation</h2>
        <p>Review contributions and their quality reports. Click a card for full details.</p>
      </div>

      {rows.length > 0 ? (
        <div className="toolbar">
          <div className="search-input">
            <Search size={16} />
            <input placeholder="Search by VIN, vehicle or investigator…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      ) : null}

      {rows.length === 0 ? (
        <div className="empty">
          <h3>Nothing to review</h3>
          <p>New contributions will appear here once investigators submit them.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <h3>No matches</h3>
          <p>Try a different VIN, vehicle or investigator name.</p>
        </div>
      ) : (
        <div className="grid" style={{ gap: 14 }}>
          {filtered.map((m) => (
            <Link href={`/admin/submissions/${m.id}`} className="panel card" key={m.id} style={{ display: "block" }}>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
                <div className="veh-thumb" style={{ width: 120, aspectRatio: "4/3", border: "1px solid var(--line)", flex: "0 0 auto", overflow: "hidden" }}>
                  {m.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={m.imageUrl} alt={m.vehicleLabel} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <CarIcon />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <b style={{ fontSize: 15, color: "var(--cream)" }}>{m.vehicleLabel}</b>
                  <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>
                    VIN {m.vin} · by {m.userName} · {m.agency} · {m.date}
                  </p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
                    {m.quality != null ? (
                      <span className={`chip ${m.quality >= 85 ? "chip-ok" : m.quality >= 70 ? "chip-warn" : "chip-err"}`}>
                        <span className="dot" /> Quality {m.quality}
                      </span>
                    ) : null}
                    <StatusChip value={m.status} />
                  </div>
                </div>
                <span className="chip chip-info">Open →</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
