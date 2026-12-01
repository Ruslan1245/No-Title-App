"use client";
import { useState } from "react";
import { Eye } from "@/components/ui/icons";

export function PasswordInput({
  name, defaultValue, required, minLength,
}: { name: string; defaultValue?: string; required?: boolean; minLength?: number }) {
  const [show, setShow] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <input
        className="input"
        style={{ paddingRight: 44 }}
        name={name}
        type={show ? "text" : "password"}
        required={required}
        minLength={minLength}
        defaultValue={defaultValue}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        style={{
          position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
          background: "transparent", border: 0, color: "var(--muted)", display: "grid", placeItems: "center", padding: 4,
        }}
      >
        {show ? <EyeOff /> : <Eye size={17} sw={1.8} />}
      </button>
    </div>
  );
}

function EyeOff() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M6.61 6.61C3.46 8.56 1 12 1 12s4 8 11 8a9.3 9.3 0 005.39-1.73M1 1l22 22" />
    </svg>
  );
}
