import Link from "next/link";

export default function Pending() {
  return (
    <div className="min-h-screen grid place-items-center p-8 text-center" style={{ background: "radial-gradient(800px 500px at 50% -10%, rgba(203,176,120,.07), transparent 60%), var(--bg)" }}>
      <div className="card max-w-[540px] p-11">
        <span className="chip chip-ok"><span className="dot" /> Under review</span>
        <h2 className="display text-[30px] text-cream mt-4">Your request is being reviewed</h2>
        <p className="text-cream-dim text-lg mt-3">An administrator is confirming your agency assignment. You&rsquo;ll get an email at your agency address the moment access is approved — usually within one business day.</p>
        <div className="flex gap-2.5 justify-center flex-wrap mt-7">
          <Link href="/dashboard" className="btn btn-primary">Preview the portal</Link>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
        <p className="text-muted text-[11px] mt-5 font-mono tracking-[.06em] uppercase">Prototype — approval is simulated</p>
      </div>
    </div>
  );
}
