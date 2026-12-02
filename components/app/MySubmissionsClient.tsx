"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import type { MySubmission } from "@/lib/data";

export function MySubmissionsClient({ subs }: { subs: MySubmission[] }) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const needle = q.trim().toUpperCase();
    if (!needle) return subs;
    return subs.filter((s) => s.vin.toUpperCase().includes(needle) || s.vehicle.toUpperCase().includes(needle));
  }, [subs, q]);

  return (
    <>
      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Search by VIN or vehicle…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty">
          <h3>No matches</h3>
          <p>Try a different VIN or vehicle.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Submission</th><th>VIN</th><th>Vehicle</th><th>Date</th><th>Status</th><th>Reviewer feedback</th></tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} style={{ cursor: "pointer" }}>
                  <td>
                    <Link href={`/submissions/${s.id}`} style={{ color: "var(--cream)", fontWeight: 600, display: "block" }}>
                      {s.title}
                    </Link>
                  </td>
                  <td className="mono">{s.vin}</td>
                  <td>{s.vehicle}</td>
                  <td className="mono">{s.date}</td>
                  <td><StatusChip value={s.status} /></td>
                  <td style={{ color: "var(--muted)" }}>{s.feedback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
