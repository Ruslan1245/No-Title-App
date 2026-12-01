import Link from "next/link";
import { Diamond } from "@/components/ui/Diamond";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function AuthShell({ eyebrow, quote, note, children }: { eyebrow: string; quote: string; note?: string; children: React.ReactNode }) {
  const live = isSupabaseConfigured();
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <aside className="hidden lg:flex flex-col justify-between p-14 border-r border-line" style={{ background: "radial-gradient(700px 500px at 20% 0%, rgba(203,176,120,.08), transparent 60%), var(--ink)" }}>
        <Link href="/" className="flex items-center gap-3"><Diamond size={30} /><span className="display text-base">NTMC<span className="block font-mono text-[8.5px] font-medium tracking-[.18em] text-muted mt-0.5">Investigator Portal</span></span></Link>
        <div><span className="eyebrow">{eyebrow}</span><p className="display text-[30px] leading-none mt-5 max-w-[16ch] text-cream">{quote}</p>{note ? <p className="text-muted mt-4 text-sm">{note}</p> : null}</div>
        {!live ? (
          <div className="border border-line border-l-2 border-l-tan p-4 bg-ink-2">
            <div className="font-mono text-[10px] tracking-[.16em] uppercase text-muted mb-2">Demo credentials</div>
            <div className="font-mono text-[13px] text-cream-dim">investigator@demo.gov</div>
            <div className="font-mono text-[13px] text-muted">any password · no backend connected yet</div>
          </div>
        ) : <div />}
      </aside>
      <main className="flex items-center justify-center p-10 bg-bg"><div className="w-full max-w-[420px]">{children}</div></main>
    </div>
  );
}
