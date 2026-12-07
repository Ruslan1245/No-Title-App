/* Inline icon set — paths ported verbatim from the NTMC prototype so the
   port stays 1:1 with the canonical design (no icon-library version drift). */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number; sw?: number };

function I({ size = 16, sw = 2, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {children}
    </svg>
  );
}

export const Grid = (p: P) => (<I {...p}><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></I>);
export const Search = (p: P) => (<I {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4-4" /></I>);
export const Filter = (p: P) => (<I {...p}><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></I>);
export const Plus = (p: P) => (<I {...p}><path d="M12 5v14M5 12h14" /></I>);
export const PlusCircle = (p: P) => (<I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></I>);
export const FileIcon = (p: P) => (<I {...p}><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" /><path d="M14 2v6h6" /></I>);
export const Card = (p: P) => (<I {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></I>);
export const User = (p: P) => (<I {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0112 0v1" /></I>);
export const Users = (p: P) => (<I {...p}><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /></I>);
export const Bell = (p: P) => (<I {...p}><path d="M18 8a6 6 0 00-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 01-3.4 0" /></I>);
export const Shield = (p: P) => (<I {...p}><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" /></I>);
export const ShieldCheck = (p: P) => (<I {...p}><path d="M12 2l8 3v6c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V5l8-3z" /><path d="M9 12l2 2 4-4" /></I>);
export const Check = (p: P) => (<I {...p}><path d="M20 6L9 17l-5-5" /></I>);
export const Lock = (p: P) => (<I {...p}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></I>);
export const Clock = (p: P) => (<I {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></I>);
export const Database = (p: P) => (<I {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /></I>);
export const Menu = (p: P) => (<I {...p}><path d="M3 12h18M3 6h18M3 18h18" /></I>);
export const ArrowLeft = (p: P) => (<I {...p}><path d="M19 12H5M12 19l-7-7 7-7" /></I>);
export const Truck = (p: P) => (<I {...p}><path d="M5 17h14l-1.5-5.5A2 2 0 0015.6 10H8.4a2 2 0 00-1.9 1.5L5 17z" /><circle cx="7.5" cy="17.5" r="1.5" /><circle cx="16.5" cy="17.5" r="1.5" /></I>);
export const ClipboardCheck = (p: P) => (<I {...p}><path d="M9 11l3 3 8-8" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" /></I>);
export const Eye = (p: P) => (<I {...p}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></I>);
export const Edit = (p: P) => (<I {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></I>);
export const Trash = (p: P) => (<I {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></I>);
export const Ban = (p: P) => (<I {...p}><circle cx="12" cy="12" r="9" /><path d="M4.9 4.9l14.2 14.2" /></I>);
export const LogOut = (p: P) => (<I {...p}><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><path d="M16 17l5-5-5-5M21 12H9" /></I>);
export const Upload = (p: P) => (<I {...p}><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><path d="M17 8l-5-5-5 5" /><path d="M12 3v12" /></I>);
export const Maximize = (p: P) => (<I {...p}><path d="M15 3h6v6" /><path d="M9 21H3v-6" /><path d="M21 3l-7 7" /><path d="M3 21l7-7" /></I>);
export const X = (p: P) => (<I {...p}><path d="M18 6L6 18" /><path d="M6 6l12 12" /></I>);
export const ImageIcon = (p: P) => (<I {...p}><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="M21 15l-5-5L5 21" /></I>);
export const Info = (p: P) => (<I {...p}><path d="M12 9v4M12 17h.01" /><circle cx="12" cy="12" r="9" /></I>);
export const Dollar = (p: P) => (<I {...p}><path d="M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" /></I>);
export const Announce = (p: P) => (<I {...p}><path d="M3 11l18-5v12L3 14v-3z" /></I>);
export const Monitor = (p: P) => (<I {...p}><rect x="2" y="4" width="20" height="14" rx="2" /><path d="M8 20h8" /></I>);
export const Gear = (p: P) => (<I {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M5 5l2 2M17 17l2 2M2 12h3M19 12h3M5 19l2-2M17 7l2-2" /></I>);

/* Diamond-X brand mark (own viewBox + stroke width). */
export function DiamondMark({ size = 38, sw = 1.6 }: { size?: number; sw?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={sw} className="text-tan">
      <rect x="11" y="11" width="26" height="26" transform="rotate(45 24 24)" />
      <path d="M19.5 19.5l9 9M28.5 19.5l-9 9" />
    </svg>
  );
}

/* Car line-art — used in thumbs, dossier image and table rows. */
export function CarIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 54" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M8 40h104M18 40c0-13 10-22 24-22h20c10 0 16 4 24 12l14 4c6 2 8 4 8 8" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 18l6 10h40l-10-10z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="36" cy="42" r="7" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="90" cy="42" r="7" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}
