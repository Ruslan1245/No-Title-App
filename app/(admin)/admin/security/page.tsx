import { SEC } from "@/lib/demo-data";
import { ShieldCheck } from "@/components/ui/icons";
import { DemoLink } from "@/components/app/DemoButton";

export default function AdminSecurityPage() {
  return (
    <>
      <div className="page-head">
        <h2>Security &amp; activity</h2>
        <p>Login activity, suspicious events and admin logs. <span className="demo-tag">Fictional</span></p>
      </div>

      <div className="grid g-3" style={{ marginBottom: 16 }}>
        <div className="stat card"><div className="lab">Active sessions</div><div className="v">318</div></div>
        <div className="stat card"><div className="lab">Flagged this week</div><div className="v" style={{ color: "var(--warning)" }}>4</div></div>
        <div className="stat card"><div className="lab">Blocked sign-ins</div><div className="v" style={{ color: "var(--error)" }}>11</div></div>
      </div>

      <div className="panel card">
        <div className="ph"><h3>Event log</h3><DemoLink msg="Demo — export log">Export</DemoLink></div>
        {SEC.map((s) => (
          <div className="list-row" key={s.t + s.d}>
            <div className="l-ic" style={{ color: s.s === "err" ? "var(--error)" : s.s === "warn" ? "var(--warning)" : "var(--success)" }}>
              <ShieldCheck size={16} />
            </div>
            <div className="l-main"><b style={{ fontSize: 13 }}>{s.t}</b><span>{s.who} · {s.loc}</span></div>
            <div className="l-end" style={{ color: "var(--muted)", fontSize: 11.5, fontFamily: "var(--mono)" }}>{s.d}</div>
          </div>
        ))}
      </div>
    </>
  );
}
