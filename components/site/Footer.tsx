export function Footer() {
  return (
    <footer className="bg-ink border-t border-line pt-14 pb-8">
      <div className="wrap">
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr] gap-8 pb-8 border-b border-line">
          <div>
            <span className="eyebrow">About</span>
            <div className="display text-[30px] mt-3 bg-gradient-to-b from-[#F3ECD9] via-[#B9A985] to-[#E7DCC2] bg-clip-text text-transparent">No Title Motor Company</div>
            <p className="display text-[17px] text-tan mt-4 leading-tight">The merch keeps the lights on.<br />The network is the mission.</p>
          </div>
          {[["Platform", ["How it works", "Verification", "Membership"]], ["Legal", ["Privacy policy", "Terms of service", "Data handling"]], ["Contact", ["Request a call", "Support"]]].map(([h, items]) => (
            <div key={h as string}>
              <h5 className="font-mono text-[11px] tracking-[.18em] uppercase text-tan mb-4">{h as string}</h5>
              {(items as string[]).map((i) => <a key={i} className="block text-cream-dim text-[13.5px] py-1 hover:text-tan cursor-pointer">{i}</a>)}
            </div>
          ))}
        </div>
        <div className="flex justify-between items-center pt-6 font-mono text-[11px] tracking-[.1em] uppercase text-muted flex-wrap gap-2.5">
          <span>© 2026 NTMC — prototype · all data simulated</span>
          <span>Not an operational product</span>
        </div>
      </div>
    </footer>
  );
}
