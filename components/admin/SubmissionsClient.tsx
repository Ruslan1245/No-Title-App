"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CarIcon } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import { useToast } from "@/components/ui/Toast";
import { moderateSubmission } from "@/lib/actions/admin";
import type { AdminSubmissionRow } from "@/lib/admin-data";

export function SubmissionsClient({ rows }: { rows: AdminSubmissionRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handle(id: string, decision: "approved" | "rejected" | "changes_requested") {
    let feedback: string | undefined;
    if (decision === "changes_requested" || decision === "rejected") {
      const prompt = decision === "changes_requested"
        ? "What needs to change before this can be approved?"
        : "Why is this submission being rejected?";
      const input = window.prompt(prompt);
      if (input === null || input.trim() === "") return; // cancelled or empty — require an explanation
      feedback = input.trim();
    } else {
      feedback = window.prompt("Optional note for the investigator (leave blank to skip):") || undefined;
    }

    setBusyId(id);
    const res = await moderateSubmission(id, decision, feedback);
    setBusyId(null);
    if ("error" in res) { toast(res.error); return; }
    toast(decision === "approved" ? "Submission approved" : decision === "rejected" ? "Submission rejected" : "Changes requested");
    router.refresh();
  }

  return (
    <>
      <div className="page-head">
        <h2>Submission moderation</h2>
        <p>Review contributions and their simulated quality reports.</p>
      </div>
      {rows.length === 0 ? (
        <div className="empty">
          <h3>Nothing to review</h3>
          <p>New contributions will appear here once investigators submit them.</p>
        </div>
      ) : (
        <div className="grid" style={{ gap: 14 }}>
          {rows.map((m) => (
            <div className="panel card" key={m.id}>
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
                  <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                    <b style={{ fontSize: 15, color: "var(--cream)" }}>{m.vehicleLabel}</b>
                  </div>
                  <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>by {m.userName} · {m.agency} · {m.date}</p>
                  <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
                    {m.quality != null ? (
                      <span className={`chip ${m.quality >= 85 ? "chip-ok" : m.quality >= 70 ? "chip-warn" : "chip-err"}`}>
                        <span className="dot" /> Quality {m.quality}
                      </span>
                    ) : null}
                    <StatusChip value={m.status} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-primary btn-sm" onClick={() => handle(m.id, "approved")} disabled={busyId === m.id}>Approve</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => handle(m.id, "changes_requested")} disabled={busyId === m.id}>Changes</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handle(m.id, "rejected")} disabled={busyId === m.id}>Reject</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
