"use client";
import { useEffect, useRef, useState } from "react";
import { Filter } from "./icons";

// Shared by both the admin vehicle list and the investigator search page —
// keep this presentational only (no filter-apply semantics) so each page can
// wire instant or deferred filtering as it already does.
export function FiltersPopover({
  activeCount, onReset, onApply, applyLabel = "Apply", children, align = "left",
}: {
  activeCount: number;
  onReset: () => void;
  onApply?: () => void;
  applyLabel?: string;
  children: React.ReactNode;
  align?: "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="filters-anchor" ref={ref}>
      <button type="button" className="btn btn-soft btn-sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <Filter size={14} /> Filters
        {activeCount > 0 ? <span className="filter-count">{activeCount}</span> : null}
      </button>
      {open ? (
        <div className={`filters-popover ${align === "right" ? "fp-right" : "fp-left"}`}>
          <div className="filters-popover-body">{children}</div>
          <div className="filters-popover-footer">
            <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>Reset</button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => { onApply?.(); setOpen(false); }}
            >
              {onApply ? applyLabel : "Done"}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
