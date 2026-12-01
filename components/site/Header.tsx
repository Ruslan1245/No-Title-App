import Link from "next/link";
import { Diamond } from "@/components/ui/Diamond";

export function Header() {
  return (
    <>
      <div className="topstrip">NO TITLE. NO BORDERS. ONE NETWORK.</div>
      <header className="sticky top-0 z-50 border-b border-line bg-[rgba(10,9,6,.9)] backdrop-blur">
        <div className="wrap flex items-center h-[76px] gap-7 relative">
          <nav className="hidden md:flex gap-8">
            {[["How it works", "#how"], ["Verification", "#verify"], ["Membership", "#pricing"], ["FAQ", "#faq"]].map(([l, h]) => (
              <a key={h} href={h} className="font-mono text-[11.5px] tracking-[.14em] uppercase text-cream-dim hover:text-tan">{l}</a>
            ))}
          </nav>
          <Link href="/" className="absolute left-1/2 -translate-x-1/2"><Diamond /></Link>
          <div className="ml-auto flex gap-2.5 items-center">
            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Request access</Link>
          </div>
        </div>
      </header>
    </>
  );
}
