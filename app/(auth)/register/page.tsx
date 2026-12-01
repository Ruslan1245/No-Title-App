import Link from "next/link";
import { AuthShell } from "@/components/site/AuthShell";
import { registerAction } from "@/lib/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function Register({ searchParams }: { searchParams: { error?: string } }) {
  const live = isSupabaseConfigured();
  return (
    <AuthShell eyebrow="Request access" quote="Open to sworn officers and official investigators." note={live ? "We confirm your assignment, then respond by email." : "Demo mode — submitting goes straight to the verification tracker."}>
      <h2 className="display text-[34px] text-cream">Request access</h2>
      <p className="text-muted text-sm mt-2 mb-7">We confirm your assignment, then respond by email.</p>
      {searchParams.error ? <div className="form-error">{searchParams.error}</div> : null}
      <form action={registerAction}>
        <div className="grid grid-cols-2 gap-3.5 mb-4">
          <div><label className="flabel">First name</label><input className="input" name="firstName" defaultValue={live ? "" : "Jordan"} /></div>
          <div><label className="flabel">Last name</label><input className="input" name="lastName" defaultValue={live ? "" : "Reyes"} /></div>
        </div>
        <div className="mb-4"><label className="flabel">Agency email</label><input className="input" name="email" type="email" required defaultValue={live ? "" : "j.reyes@agency.gov"} /></div>
        <div className="mb-4"><label className="flabel">Password</label><PasswordInput name="password" required minLength={8} defaultValue={live ? "" : "demo-password"} /></div>
        <div className="mb-4"><label className="flabel">Agency or organization</label><input className="input" name="agencyName" defaultValue={live ? "" : "Metro Auto Theft Unit"} /></div>
        <div className="mb-6">
          <label className="flabel">Professional role</label>
          <select className="select" name="roleTitle" defaultValue="Field investigator">
            <option>Field investigator</option>
            <option>Detective</option>
            <option>Task force officer</option>
            <option>Insurance investigator</option>
          </select>
        </div>
        <button type="submit" className="btn btn-primary btn-block">Submit request &rarr;</button>
      </form>
      <p className="text-center text-[13.5px] text-muted mt-[22px]">Already approved? <Link href="/login" className="text-tan font-semibold">Log in</Link></p>
    </AuthShell>
  );
}
