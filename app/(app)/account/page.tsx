import { getProfile } from "@/lib/session";
import { SESSIONS } from "@/lib/demo-data";
import { StatusChip } from "@/components/ui/StatusChip";
import { Toggle } from "@/components/ui/Toggle";
import { DemoButton, DemoLink } from "@/components/app/DemoButton";
import { LogoutButton } from "@/components/app/LogoutButton";
import { MfaPanel } from "@/components/app/MfaPanel";
import { AvatarUploader } from "@/components/app/AvatarUploader";
import { listMfaFactors } from "@/lib/actions/mfa";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Monitor } from "@/components/ui/icons";

export default async function AccountPage() {
  const [p, factors] = await Promise.all([getProfile("investigator"), listMfaFactors()]);

  return (
    <>
      <div className="page-head">
        <h2>Account &amp; security</h2>
        <p>Profile, verification and sessions. <span className="demo-tag">Simulated</span></p>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Personal information</h3><DemoLink msg="Demo — edit profile">Edit</DemoLink></div>
          <AvatarUploader currentUrl={p.avatarUrl} />
          <div className="kv" style={{ marginTop: 0 }}>
            <div className="k"><div className="lab">Name</div><div className="val">{p.name}</div></div>
            <div className="k"><div className="lab">Email</div><div className="val">{p.email}</div></div>
            <div className="k"><div className="lab">Agency</div><div className="val">{p.org}</div></div>
            <div className="k"><div className="lab">Role</div><div className="val">{p.roleTitle}</div></div>
          </div>
          <div className="set-row" style={{ marginTop: 8 }}>
            <div className="st-main"><b>Verification status</b><span>Re-verification due in {p.reverifyDue || "58 days"}</span></div>
            <StatusChip value="Verified" />
          </div>
        </div>
        <div className="panel card">
          <div className="ph"><h3>Security</h3></div>
          <MfaPanel factors={factors} configured={isSupabaseConfigured()} />
          <div className="set-row">
            <div className="st-main"><b>Change password</b><span>Last changed 3 months ago</span></div>
            <DemoButton msg="Demo — change password">Change</DemoButton>
          </div>
          <div className="set-row">
            <div className="st-main"><b>Login alerts</b><span>Email me about new sign-ins</span></div>
            <Toggle defaultOn />
          </div>
        </div>
      </div>

      <div className="panel card" style={{ marginTop: 16 }}>
        <div className="ph"><h3>Active sessions &amp; recent activity</h3><DemoLink msg="Demo — signed out others">Sign out others</DemoLink></div>
        {SESSIONS.map((s) => (
          <div className="list-row" key={s.dev}>
            <div className="l-ic"><Monitor size={18} /></div>
            <div className="l-main">
              <b>{s.dev}{s.cur ? <span className="chip chip-ok" style={{ padding: "1px 7px", marginLeft: 4 }}>This device</span> : null}</b>
              <span>{s.loc} · {s.d}</span>
            </div>
            {!s.cur ? <div className="l-end"><DemoButton msg="Demo — session ended">End</DemoButton></div> : null}
          </div>
        ))}
      </div>

      <LogoutButton />
    </>
  );
}
