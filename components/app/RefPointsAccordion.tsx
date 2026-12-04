"use client";
import { useState } from "react";
import type { RefPoint } from "@/lib/data";

export function RefPointsAccordion({ refs }: { refs: RefPoint[] }) {
  const [openIds, setOpenIds] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <div className="ref-points">
      {refs.map((r) => {
        const open = openIds.has(r.id);
        return (
          <div className={`ref-point${open ? " ref-point-open" : ""}`} key={r.id}>
            <button type="button" className="ref-point-head" onClick={() => toggle(r.id)}>
              <div className="rn">{r.zone}</div>
              <div><b>Reference zone {r.zone}</b><span>{open ? "Tap to collapse" : "Tap to view VIN etch location"}</span></div>
              <span className="mono">{r.code}</span>
            </button>
            {open ? (
              <div className="ref-point-body">
                {r.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.imageUrl} alt={`Zone ${r.zone} VIN etch location`} className="ref-point-img" />
                ) : (
                  <div className="ref-point-img ref-point-img-empty">No photo yet</div>
                )}
                <p>{r.description || "No description yet."}</p>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
