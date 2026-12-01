import { AuthShell } from "@/components/site/AuthShell";
import { verifyLoginChallengeAction } from "@/lib/actions/mfa";
import { OtpInput } from "@/components/app/OtpInput";

export default function LoginVerify({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <AuthShell eyebrow="Two-factor" quote="Enter the 6-digit code from your authenticator app.">
      <div style={{ textAlign: "center" }}>
        <h2 className="display text-[34px] text-cream">Enter your code</h2>
        <p className="text-muted text-sm mt-2 mb-7">Verify it&rsquo;s really you.</p>
        {searchParams.error ? <div className="form-error" style={{ textAlign: "left" }}>{searchParams.error}</div> : null}
        <form action={verifyLoginChallengeAction}>
          <OtpInput name="code" />
          <button type="submit" className="btn btn-primary btn-block">Verify &amp; sign in</button>
        </form>
      </div>
    </AuthShell>
  );
}
