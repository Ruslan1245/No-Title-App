import { DemoButton } from "@/components/app/DemoButton";
import { AvatarUploader } from "@/components/app/AvatarUploader";
import { Toggle } from "@/components/ui/Toggle";
import { getProfile } from "@/lib/session";

export default async function AdminSettingsPage() {
  const p = await getProfile("admin");

  return (
    <>
      <div className="page-head">
        <h2>Platform settings</h2>
        <p>General configuration. <span className="demo-tag">Demo</span></p>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>General</h3></div>
          <div className="field"><label>Application name</label><input className="input" defaultValue="NTMC — Investigator Portal" /></div>
          <AvatarUploader currentUrl={p.avatarUrl} label="Upload your photo" />
          <DemoButton msg="Demo — settings saved" className="btn btn-ghost btn-sm">Save</DemoButton>
        </div>
        <div className="panel card">
          <div className="ph"><h3>Preferences</h3></div>
          <div className="set-row"><div className="st-main"><b>Require manual verification</b><span>Approve each investigator by hand</span></div><Toggle defaultOn /></div>
          <div className="set-row"><div className="st-main"><b>Periodic re-verification</b><span>Re-confirm agency employment</span></div><Toggle defaultOn /></div>
          <div className="set-row"><div className="st-main"><b>Auto-purge verification docs</b><span>Delete documents after scanning</span></div><Toggle defaultOn /></div>
          <div className="set-row"><div className="st-main"><b>New-submission emails</b><span>Notify moderators</span></div><Toggle defaultOn /></div>
        </div>
      </div>
    </>
  );
}
