import Link from "next/link";
import { Check } from "lucide-react";

const COLS = [
  ["[ A ]", "Across jurisdictions", "A vehicle pulled in one state is often retagged in another. The directory follows the vehicle, not the county line."],
  ["[ B ]", "Investigators only", "Every member is verified before access is granted. No civilians, no vendors — only people who work these cases."],
  ["[ C ]", "Built by the job", "Records are contributed and reviewed by investigators, with quality checks before anything is published."],
];
const STEPS = [
  ["01", "Request access", "Create an account with your agency details and professional role."],
  ["02", "Get verified", "An administrator confirms your assignment before anything happens."],
  ["03", "Search records", "Look up a vehicle and open its structured reference on any device."],
  ["04", "Contribute back", "Submit new reference images; automated quality checks guide review."],
];
const FAQ = [
  ["Who can use the platform?", "Access is limited to credentialed auto-theft investigators. Every account is manually reviewed, and ongoing access is confirmed against agency employment."],
  ["Where does the reference data come from?", "Records are contributed by verified members and reviewed before publishing. In this prototype, all records are fictional demonstration data."],
  ["Is my verification document stored?", "The production design scans employment documents for verification and purges them automatically rather than retaining sensitive information."],
  ["Can I use it on my phone?", "Yes. It's a mobile-first progressive web app you can install to your home screen on iOS and Android — no app store required."],
  ["How is account sharing prevented?", "2-factor sign-in, session controls and login-activity monitoring. Advanced sharing detection is planned for production."],
];

export default function Landing() {
  return (
    <>
      {/* HERO */}
      <section className="relative border-b border-line" style={{ background: "radial-gradient(900px 600px at 82% 8%, rgba(203,176,120,.08), transparent 60%), var(--bg)" }}>
        <div className="wrap grid lg:grid-cols-[1.1fr_.9fr] gap-12 items-center py-14 lg:py-24">
          <div>
            <span className="eyebrow">A reference network for auto theft investigators</span>
            <h1 className="display text-[clamp(44px,7vw,86px)] leading-[.9] text-cream mt-5">Confirm a vehicle&rsquo;s true identity. Anywhere the case goes.</h1>
            <p className="text-cream-dim text-lg mt-6 max-w-[50ch]">A secure reference directory for credentialed investigators. Search by make, model and year to pull structured identification references — built and reviewed by the people who work these cases.</p>
            <div className="flex gap-3 mt-8 flex-wrap">
              <Link href="/register" className="btn btn-primary">Request access &rarr;</Link>
              <Link href="/login" className="btn btn-ghost">Log in</Link>
            </div>
          </div>
          <div className="grid place-items-center">
            <svg viewBox="0 0 300 300" fill="none" stroke="currentColor" strokeWidth="2" className="w-[min(78%,360px)] text-tan opacity-90">
              <rect x="60" y="60" width="180" height="180" transform="rotate(45 150 150)" />
              <rect x="92" y="92" width="116" height="116" transform="rotate(45 150 150)" opacity=".5" />
              <circle cx="150" cy="140" r="26" /><path d="M168 158l20 20" />
              <path d="M120 150h60M150 120v60" opacity=".35" />
            </svg>
          </div>
        </div>
      </section>

      {/* NETWORK */}
      <section className="wrap py-20" id="network">
        <div className="max-w-[66ch] mb-11">
          <span className="eyebrow">The network</span>
          <h2 className="display text-[clamp(30px,4.4vw,52px)] leading-[.94] text-cream mt-4">The rings work across borders. So should the people chasing them.</h2>
        </div>
        <div className="grid md:grid-cols-3 border-t border-line2">
          {COLS.map(([mk, h, p], i) => (
            <div key={i} className={`py-7 px-0 md:px-7 ${i > 0 ? "md:border-l border-line" : ""}`}>
              <div className="font-mono text-[11px] tracking-[.2em] text-tan">{mk}</div>
              <h3 className="display text-2xl text-cream mt-2.5 mb-2.5">{h}</h3>
              <p className="text-cream-dim text-sm">{p}</p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW */}
      <section className="py-20 border-t border-line bg-ink-2" id="how">
        <div className="wrap">
          <div className="max-w-[66ch] mb-11"><span className="eyebrow">How it works</span><h2 className="display text-[clamp(30px,4.4vw,52px)] leading-[.94] text-cream mt-4">Four steps from request to result.</h2></div>
          <div className="grid md:grid-cols-4">
            {STEPS.map(([n, h, p], i) => (
              <div key={n} className={`pt-7 px-0 md:px-6 pb-2.5 border-t border-line2 ${i > 0 ? "md:border-l border-line" : ""}`}>
                <div className="display text-[46px] text-tan leading-none">{n}</div>
                <h4 className="display text-[19px] text-cream mt-2.5 mb-2">{h}</h4>
                <p className="text-cream-dim text-sm">{p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* VERIFICATION */}
      <section className="wrap py-20" id="verify">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="eyebrow">Verification</span>
            <h2 className="display text-[clamp(30px,4.4vw,48px)] leading-[.94] text-cream mt-3.5">Everyone in the room is vetted.</h2>
            <p className="text-cream-dim text-lg mt-4">Because this information is sensitive, every account passes human review before it can search. In production, continued access is confirmed against agency employment on a recurring schedule.</p>
            <div className="grid gap-4 mt-5">
              {[["Manual approval first", "Early investigators are approved by hand, one by one."], ["Official email only", "Access is confirmed against your agency address, never a personal one."], ["Sensitive documents are purged", "Verification documents are scanned and deleted, never retained."]].map(([b, p]) => (
                <div key={b} className="flex gap-3 items-start">
                  <div className="flex-none w-[26px] h-[26px] border border-line2 rounded-sm grid place-items-center text-tan mt-px"><Check size={14} /></div>
                  <div><b className="block font-semibold text-[14.5px] text-cream">{b}</b><p className="text-sm text-cream-dim">{p}</p></div>
                </div>
              ))}
            </div>
            <div className="flex gap-[18px] items-baseline border border-line border-l-2 border-l-tan bg-ink-2 mt-6 p-5 flex-wrap">
              <span className="font-mono text-[11px] tracking-[.2em] uppercase text-tan flex-none">Ground rules</span>
              <p className="text-cream-dim text-[14.5px]">No case files. No PII. The directory confirms identity references — the work itself stays on official channels.</p>
            </div>
          </div>
          <div className="bg-ink-2 border border-line p-8">
            <h3 className="display text-[22px] text-cream">Verification lifecycle</h3>
            <div className="grid gap-3 mt-5">
              {[["Request submitted", "Agency, role and contact captured at sign-up."], ["Under review", "An administrator confirms your assignment."], ["Approved & active", "Full access, with recurring re-verification."]].map(([b, s]) => (
                <div key={b} className="flex gap-3.5 items-center p-3.5 border border-line rounded-sm bg-[rgba(255,255,255,.02)]">
                  <div className="w-[34px] h-[34px] border border-line2 rounded-sm text-tan grid place-items-center flex-none font-mono text-xs">•</div>
                  <div><b className="text-cream text-sm block">{b}</b><span className="text-muted text-[12.5px]">{s}</span></div>
                </div>
              ))}
            </div>
            <p className="text-muted text-xs mt-4 font-mono tracking-[.04em]">Prototype — every verification step is simulated.</p>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-20 border-t border-line bg-ink-2" id="pricing">
        <div className="wrap">
          <div className="max-w-[66ch] mx-auto mb-11 text-center"><span className="eyebrow justify-center">Membership</span><h2 className="display text-[clamp(30px,4.4vw,52px)] leading-[.94] text-cream mt-4">Keeps the lights on. The network is the mission.</h2></div>
          <div className="grid md:grid-cols-2 max-w-[780px] mx-auto border border-line">
            {[["Monthly", "$9.99", "/ month", "Flexible, billed monthly.", ["Full reference directory", "Community contributions", "2-factor secured sign-in"], false],
              ["Annual", "$99", "/ year", "Save ~17% vs monthly", ["Everything in monthly", "Priority verification review", "Early access to new modules"], true]].map(([name, v, per, note, items, featured]) => (
              <div key={name as string} className={`p-8 md:border-l border-line first:border-l-0 border-t md:border-t-0 border-line relative ${featured ? "bg-ink-2" : ""}`}>
                {featured ? <span className="chip chip-info absolute top-[18px] right-[22px]">Best value</span> : null}
                <h3 className="display text-[22px] text-cream">{name as string}</h3>
                <div className="flex items-baseline gap-2 mt-4 mb-1"><span className="display text-[56px] text-cream leading-none">{v as string}</span><span className="text-muted font-mono text-[13px]">{per as string}</span></div>
                <p className={`font-mono text-xs tracking-[.04em] ${featured ? "text-tan uppercase" : "text-muted"}`}>{note as string}</p>
                <ul className="list-none p-0 my-[22px] grid gap-3">
                  {(items as string[]).map((i) => <li key={i} className="flex gap-2.5 text-sm text-cream-dim"><Check size={16} className="text-tan flex-none" /> {i}</li>)}
                </ul>
                <Link href="/register" className={`btn btn-block ${featured ? "btn-primary" : "btn-ghost"}`}>{featured ? "Choose annual \u2192" : "Choose monthly"}</Link>
              </div>
            ))}
          </div>
          <p className="text-center text-muted text-[11px] mt-6 font-mono tracking-[.08em] uppercase"><span className="chip chip-info">Demo</span> &nbsp; Payments are simulated &middot; no real transactions</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap py-20" id="faq">
        <div className="max-w-[66ch] mb-11"><span className="eyebrow">FAQ</span><h2 className="display text-[clamp(30px,4.4vw,52px)] leading-[.94] text-cream mt-4">Common questions.</h2></div>
        <div className="grid max-w-[820px] border-t border-line">
          {FAQ.map(([q, a], i) => (
            <details key={i} open={i === 0} className="border-b border-line px-1 group">
              <summary className="list-none cursor-pointer py-5 px-1 font-semibold text-base text-cream flex justify-between items-center gap-4">{q}<span className="text-tan font-mono text-lg transition group-open:rotate-45">+</span></summary>
              <p className="text-cream-dim text-[14.5px] px-1 pb-5">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
