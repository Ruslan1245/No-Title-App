"use client";
import { useToast } from "@/components/ui/Toast";

/* A button (or link-styled element) that fires a demo toast. Used for the many
   prototype actions that are simulated in this MVP (edit, export, cancel, …). */
export function DemoButton({
  msg, className = "btn btn-ghost btn-sm", children, title, style,
}: {
  msg: string; className?: string; children: React.ReactNode; title?: string; style?: React.CSSProperties;
}) {
  const toast = useToast();
  return (
    <button className={className} title={title} style={style} onClick={() => toast(msg)}>
      {children}
    </button>
  );
}

/* Anchor-styled demo action (for ".ph a" links and footer links). */
export function DemoLink({ msg, className, children, style }: { msg: string; className?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  const toast = useToast();
  return (
    <a className={className} style={{ cursor: "pointer", ...style }} onClick={() => toast(msg)}>
      {children}
    </a>
  );
}
