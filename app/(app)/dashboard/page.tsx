import Link from "next/link";
import { getProfile } from "@/lib/session";
import { getVehicles } from "@/lib/data";
import { VehicleRow } from "@/components/app/VehicleRow";
import { Search, Database, Announce, Shield } from "@/components/ui/icons";

export default async function Dashboard() {
  const [p, vehicles] = await Promise.all([getProfile("investigator"), getVehicles()]);
  const firstName = p.name.split(" ")[0];
  const pick = (idx: number[]) => idx.map((i) => vehicles[i % vehicles.length]).filter(Boolean);
  const recent = pick([0, 6, 15]);
  const added = pick([17, 5, 8]);

  return (
    <>
      <div className="page-head">
        <h2>Good afternoon, {firstName}.</h2>
        <p>You&rsquo;re verified and active. Here&rsquo;s your workspace.</p>
      </div>

      <div className="grid g-3" style={{ marginBottom: 16 }}>
        <div className="stat card">
          <span className="chip chip-ok"><span className="dot" /> Verified</span>
          <div style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, marginTop: 14, color: "var(--cream)", letterSpacing: ".01em" }}>Active investigator</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>Re-verification in {p.reverifyDue || "58 days"}</div>
        </div>
        <div className="stat card">
          <span className="chip chip-info">Annual</span>
          <div style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, marginTop: 14, color: "var(--cream)", letterSpacing: ".01em" }}>Membership active</div>
          <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4, fontFamily: "var(--mono)" }}>Renews 14 Mar 2027</div>
        </div>
        <div className="stat card">
          <div className="lab"><span className="ic"><Database size={15} /></span> Records available</div>
          <div className="v">{vehicles.length}</div>
          <div className="delta up">+6 this week</div>
        </div>
      </div>

      <Link href="/search" className="btn btn-primary" style={{ marginBottom: 20 }}>
        <Search size={16} /> Search a vehicle
      </Link>

      <div className="grid g-2">
        <div className="panel card">
          <div className="ph"><h3>Recently viewed</h3><Link href="/search">Open search</Link></div>
          {recent.map((v) => <VehicleRow key={v.id} v={v} />)}
        </div>
        <div className="panel card">
          <div className="ph"><h3>Recently added</h3><Link href="/search">See all</Link></div>
          {added.map((v) => <VehicleRow key={v.id} v={v} />)}
        </div>
      </div>

      <div className="panel card" style={{ marginTop: 16 }}>
        <div className="ph"><h3>Platform announcements</h3></div>
        <div className="list-row">
          <div className="l-ic" style={{ color: "var(--tan)" }}><Announce size={18} /></div>
          <div className="l-main"><b>24 new vehicle records published</b><span>Common sedans and pickups added by the community · 2 days ago</span></div>
        </div>
        <div className="list-row">
          <div className="l-ic" style={{ color: "var(--tan)" }}><Shield size={18} /></div>
          <div className="l-main"><b>Re-verification window opens next month</b><span>Have your agency confirmation ready · 5 days ago</span></div>
        </div>
      </div>
    </>
  );
}
