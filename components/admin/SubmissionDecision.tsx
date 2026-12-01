"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { moderateSubmission } from "@/lib/actions/admin";

export function SubmissionDecision({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const toast = useToast();
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  const decided = status === "Approved" || status === "Rejected";

  async function decide(decision: "approved" | "rejected" | "changes_requested") {
    if ((decision === "changes_requested" || decision === "rejected") && !feedback.trim()) {
      setError("Add a note explaining what needs to change before deciding.");
      return;
    }
    setError("");
    setBusy(decision);
    const res = await moderateSubmission(id, decision, feedback.trim() || undefined);
    setBusy(null);
    if ("error" in res) { toast(res.error); return; }
    toast(decision === "approved" ? "Submission approved" : decision === "rejected" ? "Submission rejected" : "Changes requested");
    router.push("/admin/submissions");
    router.refresh();
  }

  if (decided) {
    return <p style={{ color: "var(--muted)", fontSize: 13.5 }}>This submission has already been decided.</p>;
  }

  return (
    <div>
      <div className="field">
        <label className="flabel">Note to investigator (required for Changes/Reject)</label>
        <textarea
          className="input"
          rows={3}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="e.g. Re-shoot with better lighting."
        />
      </div>
      {error ? <div className="form-error">{error}</div> : null}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn btn-primary btn-sm" onClick={() => decide("approved")} disabled={!!busy}>Approve</button>
        <button className="btn btn-ghost btn-sm" onClick={() => decide("changes_requested")} disabled={!!busy}>Request changes</button>
        <button className="btn btn-danger btn-sm" onClick={() => decide("rejected")} disabled={!!busy}>Reject</button>
      </div>
    </div>
  );
}
