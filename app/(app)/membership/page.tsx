import { StatusChip } from "@/components/ui/StatusChip";
import { DemoButton } from "@/components/app/DemoButton";
import { Card } from "@/components/ui/icons";

const HISTORY = [{ d: "14 Mar 2026", a: "$99.00" }, { d: "14 Mar 2025", a: "$99.00" }];

export default function MembershipPage() {
  return (
    <>
      <div className="page-head">
        <h2>Membership</h2>
        <p>Manage your plan and billing. <span className="demo-tag">Simulated payments</span></p>
      </div>

      <div className="plan-now">
        <div>
          <div className="lab">Current plan</div>
          <div className="ttl">Annual membership</div>
          <span className="chip chip-ok" style={{ marginTop: 8 }}><span className="dot" /> Active</span>
        </div>
        <div className="pv"><div className="v">$99</div><span>Next billing 14 Mar 2027</span></div>
      </div>

      <div className="grid g-2" style={{ marginTop: 16, alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Payment history</h3></div>
          {HISTORY.map((r) => (
            <div className="list-row" key={r.d}>
              <div className="l-ic" style={{ color: "var(--success)" }}><Card size={16} /></div>
              <div className="l-main"><b>Annual membership</b><span>{r.d}</span></div>
              <div className="l-end">
                <b className="mono" style={{ color: "var(--cream)" }}>{r.a}</b>
                <div><StatusChip value="Paid" /></div>
              </div>
            </div>
          ))}
        </div>
        <div className="panel card">
          <div className="ph"><h3>Manage plan</h3></div>
          <div className="set-row">
            <div className="st-main"><b>Switch to monthly</b><span>$9.99 billed every month</span></div>
            <DemoButton msg="Demo — plan change">Switch</DemoButton>
          </div>
          <div className="set-row">
            <div className="st-main"><b>Update payment method</b><span>Visa ending 4242 (demo)</span></div>
            <DemoButton msg="Demo — payment form">Update</DemoButton>
          </div>
          <div className="set-row">
            <div className="st-main"><b>Cancel subscription</b><span>Keeps access until period ends</span></div>
            <DemoButton msg="Demo — cancellation" className="btn btn-danger btn-sm">Cancel</DemoButton>
          </div>
        </div>
      </div>
    </>
  );
}
