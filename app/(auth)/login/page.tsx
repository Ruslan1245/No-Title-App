import Link from "next/link";
import { AuthShell } from "@/components/site/AuthShell";
import { loginAction } from "@/lib/actions/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PasswordInput } from "@/components/ui/PasswordInput";

export default function Login({ searchParams }: { searchParams: { error?: string; confirmed?: string } }) {
  const live = isSupabaseConfigured();
  return (
    <AuthShell eyebrow="Secure access" quote="Every sign-in is logged and rate-limited." note={live ? "Sign in with your investigator account." : "Demo mode — Supabase isn't connected yet, so any submit continues straight to the portal."}>
      <h2 className="display text-[34px] text-cream">Welcome back</h2>
      <p className="text-muted text-sm mt-2 mb-7">Sign in to the investigator portal.</p>
      {searchParams.confirmed ? (
        <div className="chip chip-ok" style={{ marginBottom: 18 }}>
          <span className="dot" /> Email confirmed — your application is now with an admin for review.
        </div>
      ) : null}
      {searchParams.error ? <div className="form-error">{searchParams.error}</div> : null}
      <form action={loginAction}>
        <div className="mb-4"><label className="flabel">Email</label><input className="input" name="email" type="email" required defaultValue={live ? "" : "investigator@demo.gov"} /></div>
        <div className="mb-6"><label className="flabel">Password</label><PasswordInput name="password" required defaultValue={live ? "" : "demo-password"} /></div>
        <button type="submit" className="btn btn-primary btn-block">Sign in</button>
      </form>
      <p className="text-center text-[13.5px] text-muted mt-[22px]">New investigator? <Link href="/register" className="text-tan font-semibold">Request access</Link></p>
    </AuthShell>
  );
}
