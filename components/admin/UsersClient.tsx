"use client";
import { useMemo, useState } from "react";
import { Search, Eye, Check, Ban } from "@/components/ui/icons";
import { DemoButton } from "@/components/app/DemoButton";
import { StatusChip } from "@/components/ui/StatusChip";
import type { USERS as UsersType } from "@/lib/demo-data";

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("");
}

export function UsersClient({ users }: { users: typeof UsersType }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return users.filter(
      (u) => (!needle || (u.n + u.e + u.ag).toLowerCase().includes(needle)) && (!status || u.vf === status)
    );
  }, [users, q, status]);

  return (
    <>
      <div className="page-head">
        <h2>User management</h2>
        <p>Review, approve, suspend and manage investigator accounts.</p>
      </div>

      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Search by name, email or agency…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>Verified</option>
          <option>Pending</option>
          <option>Suspended</option>
          <option>Rejected</option>
        </select>
        <DemoButton msg="Demo — export CSV" className="btn btn-soft btn-sm">Export</DemoButton>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Investigator</th><th>Agency</th><th>Registered</th><th>Verification</th><th>Membership</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: 34 }}>No users match your filters.</td></tr>
            ) : rows.map((u) => (
              <tr key={u.e}>
                <td>
                  <div className="cell-user">
                    <div className="avatar">{initialsOf(u.n)}</div>
                    <div><b>{u.n}</b><span>{u.e}</span></div>
                  </div>
                </td>
                <td>{u.ag}</td>
                <td className="mono">{u.d}</td>
                <td><StatusChip value={u.vf} /></td>
                <td>{u.mb === "—" ? <span style={{ color: "var(--muted-2)" }}>—</span> : <span className="chip chip-neutral">{u.mb}</span>}</td>
                <td>
                  <div className="t-actions">
                    <DemoButton msg={`Demo — view ${u.n}`} title="View" className="">
                      <Eye size={14} />
                    </DemoButton>
                    <DemoButton msg="Demo — approved" title="Approve" className="">
                      <Check size={14} sw={2.2} />
                    </DemoButton>
                    <DemoButton msg="Demo — suspended" title="Suspend" className="">
                      <Ban size={14} />
                    </DemoButton>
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
