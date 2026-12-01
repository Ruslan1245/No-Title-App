"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { enrollTotp, verifyTotpEnrollment, unenrollTotp, type TotpFactor } from "@/lib/actions/mfa";
import { useToast } from "@/components/ui/Toast";

function QrCode({ data }: { data: string }) {
  const svg = data.trim().startsWith("<svg");
  const boxStyle: React.CSSProperties = { background: "#fff", padding: 12, borderRadius: 4, width: 180, height: 180, marginBottom: 12 };
  if (svg) return <div style={boxStyle} dangerouslySetInnerHTML={{ __html: data }} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={data} alt="2FA QR code" style={boxStyle} />;
}

export function MfaPanel({ factors, configured }: { factors: TotpFactor[]; configured: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const verified = factors.find((f) => f.status === "verified");

  const [enrolling, setEnrolling] = useState(false);
  const [enrollData, setEnrollData] = useState<{ factorId: string; qrCode: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!configured) {
    return (
      <div className="set-row">
        <div className="st-main"><b>Two-factor authentication</b><span>Connect a database to enable real 2FA</span></div>
        <span className="chip chip-neutral">Demo</span>
      </div>
    );
  }

  async function startEnroll() {
    setBusy(true); setError("");
    const res = await enrollTotp();
    setBusy(false);
    if ("error" in res) { setError(res.error); return; }
    setEnrollData(res);
    setEnrolling(true);
  }

  async function confirmEnroll() {
    if (!enrollData) return;
    setBusy(true); setError("");
    const res = await verifyTotpEnrollment(enrollData.factorId, code);
    setBusy(false);
    if ("error" in res) { setError(res.error); return; }
    toast("Two-factor authentication enabled");
    setEnrolling(false); setEnrollData(null); setCode("");
    router.refresh();
  }

  async function disable() {
    if (!verified) return;
    setBusy(true); setError("");
    const res = await unenrollTotp(verified.id);
    setBusy(false);
    if ("error" in res) { setError(res.error); return; }
    toast("Two-factor authentication disabled");
    router.refresh();
  }

  if (verified) {
    return (
      <div className="set-row">
        <div className="st-main"><b>Two-factor authentication</b><span>Authenticator app enabled</span></div>
        <button className="btn btn-danger btn-sm" onClick={disable} disabled={busy}>Disable</button>
      </div>
    );
  }

  if (enrolling && enrollData) {
    return (
      <div style={{ padding: "16px 0", borderTop: "1px solid var(--line)" }}>
        <b style={{ display: "block", marginBottom: 10, color: "var(--cream)" }}>Scan with your authenticator app</b>
        <QrCode data={enrollData.qrCode} />
        <p style={{ color: "var(--muted)", fontSize: 12, fontFamily: "var(--mono)", marginBottom: 14 }}>
          Or enter manually: {enrollData.secret}
        </p>
        <div className="field">
          <label className="flabel">6-digit code</label>
          <input className="input" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} maxLength={6} inputMode="numeric" />
        </div>
        {error ? <div className="form-error">{error}</div> : null}
        <div style={{ display: "flex", gap: 8 }}>
          <button className="btn btn-primary btn-sm" onClick={confirmEnroll} disabled={busy || code.length !== 6}>Confirm</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { setEnrolling(false); setEnrollData(null); setError(""); }}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="set-row">
      <div className="st-main"><b>Two-factor authentication</b><span>Not enabled — add an authenticator app</span></div>
      <div>
        <button className="btn btn-primary btn-sm" onClick={startEnroll} disabled={busy}>Enable</button>
        {error ? <div className="form-error" style={{ marginTop: 8 }}>{error}</div> : null}
      </div>
    </div>
  );
}
