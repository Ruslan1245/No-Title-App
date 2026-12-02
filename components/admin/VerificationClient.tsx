"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { StatusChip } from "@/components/ui/StatusChip";
import { useToast } from "@/components/ui/Toast";
import { approveUser, rejectUser } from "@/lib/actions/admin";
import type { AdminVerifRow } from "@/lib/admin-data";

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function VerificationClient({ rows }: { rows: AdminVerifRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handle(action: "approve" | "reject", row: AdminVerifRow) {
    setBusyId(row.requestId);
    const res = action === "approve" ? await approveUser(row.userId) : await rejectUser(row.userId);
    setBusyId(null);
    if ("error" in res) toast(res.error);
    else { toast(action === "approve" ? "Applicant approved" : "Applicant rejected"); router.refresh(); }
  }

  return (
    <>
      <div className="page-head">
        <h2>Verification requests</h2>
        <p>Approve or reject access. <span className="demo-tag">No real documents processed</span></p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Applicant</th><th>Organization</th><th>Applied</th><th>Status</th><th style={{ textAlign: "right" }}>Decision</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: "center", color: "var(--muted)", padding: 34 }}>No pending requests.</td></tr>
            ) : rows.map((v) => (
              <tr key={v.requestId}>
                <td>
                  <div className="cell-user">
                    <div className="avatar" style={{ overflow: "hidden" }}>
                      {v.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={v.avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        initialsOf(v.name)
                      )}
                    </div>
                    <div><b>{v.name}</b></div>
                  </div>
                </td>
                <td>{v.agency}</td>
                <td className="mono">{v.applied}</td>
                <td><StatusChip value={v.status} /></td>
                <td>
                  <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button className="btn btn-primary btn-sm" onClick={() => handle("approve", v)} disabled={busyId === v.requestId}>Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handle("reject", v)} disabled={busyId === v.requestId}>Reject</button>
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
