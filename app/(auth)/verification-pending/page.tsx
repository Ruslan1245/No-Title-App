import Link from "next/link";

export default function Pending() {
  return (
    <div className="min-h-screen grid place-items-center p-8 text-center" style={{ background: "radial-gradient(800px 500px at 50% -10%, rgba(203,176,120,.07), transparent 60%), var(--bg)" }}>
      <div className="card max-w-[540px] p-11">
        <span className="chip chip-warn"><span className="dot" /> Confirm your email</span>
        <h2 className="display text-[30px] text-cream mt-4">Check your inbox</h2>
        <p className="text-cream-dim text-lg mt-3">We&rsquo;ve sent a confirmation link to the email you registered with. Your application only reaches an administrator for review once you confirm it — then you&rsquo;ll get another email the moment access is approved, usually within one business day.</p>
        <div className="flex gap-2.5 justify-center flex-wrap mt-7">
          <Link href="/login" className="btn btn-primary">Back to login</Link>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
