/* Status → chip-class mapping, ported from the prototype's vfChip(). */
const MAP: Record<string, string> = {
  Verified: "chip-ok", Pending: "chip-warn", "Under review": "chip-warn", Approved: "chip-ok",
  "Changes requested": "chip-warn", Draft: "chip-neutral", "Pending review": "chip-warn",
  Rejected: "chip-err", Suspended: "chip-err", Flagged: "chip-err", Paid: "chip-ok",
  Failed: "chip-err", Active: "chip-ok", Published: "chip-ok",
};

export function chipClass(value: string) {
  return MAP[value] || "chip-neutral";
}

export function StatusChip({ value, className = "" }: { value: string; className?: string }) {
  return (
    <span className={`chip ${chipClass(value)} ${className}`}>
      <span className="dot" /> {value}
    </span>
  );
}
