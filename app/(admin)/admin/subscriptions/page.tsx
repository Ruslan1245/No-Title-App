import { PAYMENTS } from "@/lib/demo-data";
import { Card } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import { DemoButton } from "@/components/app/DemoButton";
import { Toggle } from "@/components/ui/Toggle";

export default function AdminSubscriptionsPage() {
  return (
    <>
      <div className="page-head">
        <h2>Subscription management</h2>
        <p>Simulated revenue and plan settings. <span className="demo-tag">Simulated</span></p>
      </div>

      <div className="grid g-4" style={{ marginBottom: 16 }}>
        <div className="stat card"><div className="lab">Active subs</div><div className="v">1,284</div><div className="delta up">+92 this month</div></div>
        <div className="stat card"><div className="lab">Monthly plans</div><div className="v">742</div><div className="delta up">+41</div></div>
        <div className="stat card"><div className="lab">Annual plans</div><div className="v">542</div><div className="delta up">+51</div></div>
        <div className="stat card"><div className="lab">Simulated MRR</div><div className="v">$18,640</div><div className="delta up">+18%</div></div>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Recent payments</h3></div>
          {PAYMENTS.map((p) => (
            <div className="list-row" key={p.who + p.d}>
              <div className="l-ic" style={{ color: p.s === "Paid" ? "var(--success)" : "var(--error)" }}><Card size={16} /></div>
              <div className="l-main"><b>{p.who}</b><span>{p.pl} · {p.d}</span></div>
              <div className="l-end">
                <b className="mono" style={{ color: "var(--cream)" }}>{p.amt}</b>
                <div><StatusChip value={p.s} /></div>
              </div>
            </div>
          ))}
        </div>
        <div className="panel card">
          <div className="ph"><h3>Plan settings</h3></div>
          <div className="set-row">
            <div className="st-main"><b>Monthly price</b><span>Shown on pricing page</span></div>
            <div className="mono" style={{ fontWeight: 700, color: "var(--cream)" }}>$9.99</div>
          </div>
          <div className="set-row">
            <div className="st-main"><b>Annual price</b><span>Shown on pricing page</span></div>
            <div className="mono" style={{ fontWeight: 700, color: "var(--cream)" }}>$99.00</div>
          </div>
          <div className="set-row">
            <div className="st-main"><b>Free trial</b><span>Offer a trial period</span></div>
            <Toggle />
          </div>
          <DemoButton msg="Demo — pricing saved" className="btn btn-ghost btn-sm" style={{ marginTop: 12 }}>Save pricing</DemoButton>
        </div>
      </div>
    </>
  );
}
