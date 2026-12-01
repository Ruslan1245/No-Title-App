"use client";
import { useState } from "react";
import Link from "next/link";
import { Diamond } from "@/components/ui/Diamond";
import { Menu } from "@/components/ui/icons";

const NAV: [string, string][] = [
  ["How it works", "#how"], ["Verification", "#verify"], ["Membership", "#pricing"], ["FAQ", "#faq"],
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="topstrip">NO TITLE. NO BORDERS. ONE NETWORK.</div>
      <header className="sticky top-0 z-50 border-b border-line bg-[rgba(10,9,6,.9)] backdrop-blur">
        <div className="wrap flex items-center h-[76px] gap-7 relative">
          <nav className="hidden md:flex gap-8">
            {NAV.map(([l, h]) => (
              <a key={h} href={h} className="font-mono text-[11.5px] tracking-[.14em] uppercase text-cream-dim hover:text-tan">{l}</a>
            ))}
          </nav>
          <Link href="/" className="absolute left-1/2 -translate-x-1/2" onClick={() => setOpen(false)}>
            <Diamond />
          </Link>

          <div className="hidden md:flex ml-auto gap-2.5 items-center">
            <Link href="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Request access</Link>
          </div>

          <button
            className="icon-btn md:hidden ml-auto"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <Menu size={18} />
          </button>
        </div>

        {open ? (
          <div className="md:hidden border-t border-line bg-[rgba(10,9,6,.98)]">
            <nav className="wrap flex flex-col py-4 gap-1">
              {NAV.map(([l, h]) => (
                <a
                  key={h}
                  href={h}
                  onClick={() => setOpen(false)}
                  className="font-mono text-[12px] tracking-[.14em] uppercase text-cream-dim py-2.5"
                >
                  {l}
                </a>
              ))}
              <div className="flex gap-2.5 mt-3">
                <Link href="/login" className="btn btn-ghost btn-sm flex-1" onClick={() => setOpen(false)}>Log in</Link>
                <Link href="/register" className="btn btn-primary btn-sm flex-1" onClick={() => setOpen(false)}>Request access</Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>
    </>
  );
}
