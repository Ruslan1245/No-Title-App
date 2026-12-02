"use client";
import { useState } from "react";
import { Maximize } from "./icons";

export function ImageLightbox({ src, alt }: { src: string; alt: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => setOpen(true)}
        aria-label="View full size"
        style={{ position: "absolute", top: 10, right: 10, zIndex: 3, background: "rgba(10,9,6,.7)" }}
      >
        <Maximize size={16} />
      </button>

      {open ? (
        <div
          onClick={() => setOpen(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.88)", zIndex: 300, display: "grid", placeItems: "center", cursor: "zoom-out" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            style={{ width: "80vw", height: "80vh", maxWidth: "80vw", maxHeight: "80vh", objectFit: "contain", borderRadius: 6, boxShadow: "0 20px 60px -20px rgba(0,0,0,.8)" }}
          />
        </div>
      ) : null}
    </>
  );
}
