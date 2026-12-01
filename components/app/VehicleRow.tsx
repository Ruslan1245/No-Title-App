import Link from "next/link";
import { CarIcon } from "@/components/ui/icons";
import type { Vehicle } from "@/lib/demo-data";

export function VehicleRow({ v }: { v: Vehicle }) {
  return (
    <div className="list-row">
      <div className="l-ic" style={{ color: "var(--muted-2)" }}>
        <span style={{ width: 24, display: "grid" }}><CarIcon /></span>
      </div>
      <div className="l-main">
        <b>{v.make} {v.model}</b>
        <span>{v.year} · {v.id}</span>
      </div>
      <div className="l-end">
        <Link href={`/vehicles/${v.id}`} className="btn btn-ghost btn-sm">Open</Link>
      </div>
    </div>
  );
}
