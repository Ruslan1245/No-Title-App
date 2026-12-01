import { MOD } from "@/lib/demo-data";
import { CarIcon } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import { DemoButton } from "@/components/app/DemoButton";

export default function AdminSubmissionsPage() {
  return (
    <>
      <div className="page-head">
        <h2>Submission moderation</h2>
        <p>Review contributions and their simulated quality reports.</p>
      </div>
      <div className="grid" style={{ gap: 14 }}>
        {MOD.map((m) => (
          <div className="panel card" key={m.v + m.u}>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
              <div className="veh-thumb" style={{ width: 120, aspectRatio: "4/3", border: "1px solid var(--line)", flex: "0 0 auto" }}>
                <CarIcon />
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <b style={{ fontSize: 15, color: "var(--cream)" }}>{m.v}</b>
                  <span className="demo-tag">Demo img</span>
                </div>
                <p style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>by {m.u} · {m.ag} · {m.d}</p>
                <div style={{ display: "flex", gap: 8, marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`chip ${m.q >= 85 ? "chip-ok" : m.q >= 70 ? "chip-warn" : "chip-err"}`}><span className="dot" /> Quality {m.q}</span>
                  <StatusChip value={m.s} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <DemoButton msg="Demo — approved" className="btn btn-primary btn-sm">Approve</DemoButton>
                <DemoButton msg="Demo — changes requested" className="btn btn-ghost btn-sm">Changes</DemoButton>
                <DemoButton msg="Demo — rejected" className="btn btn-danger btn-sm">Reject</DemoButton>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
