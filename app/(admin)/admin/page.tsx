import { ACTIVITY } from "@/lib/demo-data";
import { GrowthChart } from "@/components/admin/GrowthChart";
import { Users, ShieldCheck, Card, Dollar, Database, ClipboardCheck, Shield, Info, Check } from "@/components/ui/icons";

const STATS = [
  { l: "Total users", v: "1,642", d: "+74 this month", up: true, Icon: Users },
  { l: "Verified", v: "1,284", d: "+62", up: true, Icon: ShieldCheck },
  { l: "Active memberships", v: "1,284", d: "+18% MoM", up: true, Icon: Card },
  { l: "Simulated MRR", v: "$18,640", d: "+18%", up: true, Icon: Dollar },
  { l: "Vehicle records", v: "312", d: "+24 this week", up: true, Icon: Database },
  { l: "Pending submissions", v: "7", d: "Needs review", up: false, Icon: ClipboardCheck },
  { l: "Pending verifications", v: "5", d: "Needs review", up: false, Icon: Shield },
  { l: "Flagged sign-ins", v: "4", d: "This week", up: false, Icon: Info },
];

export default function AdminOverview() {
  return (
    <>
      <div className="page-head">
        <h2>Platform overview</h2>
        <p>All figures are fictional demonstration data. <span className="demo-tag">Demo</span></p>
      </div>

      <div className="grid g-4" style={{ marginBottom: 16 }}>
        {STATS.map(({ l, v, d, up, Icon }) => (
          <div className="stat card" key={l}>
            <div className="lab"><span className="ic"><Icon size={15} /></span> {l}</div>
            <div className="v">{v}</div>
            <div className={`delta ${up ? "up" : ""}`} style={up ? undefined : { color: "var(--warning)" }}>{d}</div>
          </div>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: "1.6fr 1fr", alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Membership growth</h3><span className="chip chip-ok">+18% MoM</span></div>
          <GrowthChart />
          <div className="legend">
            <div className="lg"><span className="sw" style={{ background: "var(--tan)" }} /> Active memberships</div>
            <div className="lg"><span className="sw" style={{ background: "var(--muted)" }} /> New sign-ups</div>
          </div>
        </div>
        <div className="panel card">
          <div className="ph"><h3>Recent activity</h3></div>
          {ACTIVITY.map((a) => (
            <div className="list-row" key={a.t}>
              <div className="l-ic" style={{ color: a.s === "err" ? "var(--error)" : "var(--success)" }}>
                {a.s === "err" ? <Info size={16} sw={2.2} /> : <Check size={16} sw={2.2} />}
              </div>
              <div className="l-main"><b style={{ fontSize: 13 }}>{a.t}</b><span>{a.d}</span></div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
