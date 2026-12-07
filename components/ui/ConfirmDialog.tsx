"use client";

export function ConfirmDialog({
  title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false,
  submitting = false, error, onConfirm, onCancel,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  submitting?: boolean;
  error?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", zIndex: 160, display: "grid", placeItems: "center", padding: 20 }}
      onClick={onCancel}
    >
      <div className="card" style={{ width: "100%", maxWidth: 420, padding: 28 }} onClick={(e) => e.stopPropagation()}>
        <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 20, color: "var(--cream)", marginBottom: 14, letterSpacing: ".01em" }}>
          {title}
        </h3>
        {error ? <div className="form-error">{error}</div> : null}
        <div style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.5, marginBottom: 22 }}>{message}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button
            className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
            style={{ flex: 1 }}
            disabled={submitting}
            onClick={onConfirm}
          >
            {submitting ? "Working…" : confirmLabel}
          </button>
          <button className="btn btn-ghost" onClick={onCancel} disabled={submitting}>{cancelLabel}</button>
        </div>
      </div>
    </div>
  );
}
