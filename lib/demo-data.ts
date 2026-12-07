/* Fictional demonstration data only — ported verbatim from the prototype.
   NEVER place real concealed-identification locations here. Reference points
   are labelled placeholders. Used as seed parity + as a graceful fallback so
   the app renders before a live Supabase database is connected. */

export type Vehicle = {
  id: string; make: string; model: string; year: number; body: string;
  refs: number; updated: string; status: "Published" | "Draft"; imageUrl?: string; vin?: string;
  createdAt?: string;
};

export const MODELS: Record<string, string[]> = {
  Toyota: ["Camry", "Corolla", "RAV4"], Honda: ["Civic", "Accord", "CR-V"],
  Ford: ["F-150", "Escape", "Explorer"], Chevrolet: ["Silverado", "Malibu", "Equinox"],
  Nissan: ["Altima", "Rogue"], BMW: ["3 Series", "X5"], Tesla: ["Model 3", "Model Y"],
};

const RAW: [string, string, number, string][] = [
  ["Toyota", "Camry", 2021, "Sedan"], ["Toyota", "Corolla", 2019, "Sedan"], ["Toyota", "RAV4", 2022, "SUV"],
  ["Honda", "Civic", 2020, "Sedan"], ["Honda", "Accord", 2018, "Sedan"], ["Honda", "CR-V", 2023, "SUV"],
  ["Ford", "F-150", 2021, "Pickup"], ["Ford", "Escape", 2019, "SUV"], ["Ford", "Explorer", 2022, "SUV"],
  ["Chevrolet", "Silverado", 2020, "Pickup"], ["Chevrolet", "Malibu", 2017, "Sedan"], ["Chevrolet", "Equinox", 2021, "SUV"],
  ["Nissan", "Altima", 2019, "Sedan"], ["Nissan", "Rogue", 2022, "SUV"],
  ["BMW", "3 Series", 2020, "Sedan"], ["BMW", "X5", 2021, "SUV"],
  ["Tesla", "Model 3", 2022, "Sedan"], ["Tesla", "Model Y", 2023, "SUV"],
];

const UPDATED = ["3 days ago", "1 week ago", "2 weeks ago", "Today"];

export const VEHICLES: Vehicle[] = RAW.map(([make, model, year, body], i) => ({
  id: "VH" + (1000 + i),
  make, model, year, body,
  refs: 3 + ((year + model.length) % 3),
  updated: UPDATED[(year + model.length) % 4],
  status: year % 7 === 0 ? "Draft" : "Published",
}));

export function findVehicle(id: string) {
  return VEHICLES.find((v) => v.id === id);
}

export const YEARS = [...new Set(VEHICLES.map((v) => v.year))].sort((a, b) => b - a);

export const USERS = [
  { n: "Jordan Reyes", e: "j.reyes@agency.gov", ag: "Metro Auto Theft Unit", d: "12 Feb 2026", vf: "Verified", mb: "Annual", st: "Active" },
  { n: "Priya Nair", e: "p.nair@statepd.gov", ag: "State Police — VCU", d: "10 Feb 2026", vf: "Verified", mb: "Monthly", st: "Active" },
  { n: "Marcus Webb", e: "m.webb@ins-co.com", ag: "Hartline Insurance", d: "09 Feb 2026", vf: "Pending", mb: "—", st: "Active" },
  { n: "Dana Olsen", e: "d.olsen@county.gov", ag: "County Sheriff", d: "07 Feb 2026", vf: "Verified", mb: "Annual", st: "Active" },
  { n: "Sam Carter", e: "s.carter@fleetsec.com", ag: "FleetSec Ltd", d: "05 Feb 2026", vf: "Suspended", mb: "Monthly", st: "Suspended" },
  { n: "Lena Hoffmann", e: "l.hoffmann@statepd.gov", ag: "State Police — VCU", d: "03 Feb 2026", vf: "Verified", mb: "Annual", st: "Active" },
  { n: "Omar Haddad", e: "o.haddad@agency.gov", ag: "Metro Auto Theft Unit", d: "01 Feb 2026", vf: "Pending", mb: "—", st: "Active" },
  { n: "Grace Liu", e: "g.liu@unknown.net", ag: "(unverified)", d: "29 Jan 2026", vf: "Rejected", mb: "—", st: "Rejected" },
];

export const MYSUBS = [
  { t: "Camry reference — zone A", v: "Toyota Camry 2021", d: "14 Feb 2026", s: "Approved", fb: "Clear image, published." },
  { t: "F-150 reference set", v: "Ford F-150 2021", d: "12 Feb 2026", s: "Pending review", fb: "—" },
  { t: "Civic reference — update", v: "Honda Civic 2020", d: "10 Feb 2026", s: "Changes requested", fb: "Re-shoot with better lighting." },
  { t: "Rogue reference", v: "Nissan Rogue 2022", d: "08 Feb 2026", s: "Draft", fb: "—" },
  { t: "Malibu reference", v: "Chevrolet Malibu 2017", d: "05 Feb 2026", s: "Rejected", fb: "Duplicate of existing record." },
];

export const MOD = [
  { u: "Priya Nair", ag: "State Police — VCU", v: "Toyota RAV4 2022", d: "Today", q: 91, s: "Pending" },
  { u: "Dana Olsen", ag: "County Sheriff", v: "Ford Explorer 2022", d: "Today", q: 78, s: "Pending" },
  { u: "Lena Hoffmann", ag: "State Police — VCU", v: "BMW X5 2021", d: "Yesterday", q: 64, s: "Pending" },
];

export const VERIF = [
  { n: "Marcus Webb", ag: "Hartline Insurance", d: "09 Feb 2026", s: "Under review" },
  { n: "Omar Haddad", ag: "Metro Auto Theft Unit", d: "01 Feb 2026", s: "Under review" },
  { n: "Tara Singh", ag: "City PD — Fraud", d: "31 Jan 2026", s: "Pending" },
  { n: "Grace Liu", ag: "(unverified)", d: "29 Jan 2026", s: "Flagged" },
  { n: "Ben Alvarez", ag: "FleetSec Ltd", d: "28 Jan 2026", s: "Pending" },
];

export const PAYMENTS = [
  { who: "Jordan Reyes", pl: "Annual", amt: "$99.00", d: "14 Mar 2026", s: "Paid" },
  { who: "Priya Nair", pl: "Monthly", amt: "$9.99", d: "10 Feb 2026", s: "Paid" },
  { who: "Dana Olsen", pl: "Annual", amt: "$99.00", d: "07 Feb 2026", s: "Paid" },
  { who: "Sam Carter", pl: "Monthly", amt: "$9.99", d: "05 Feb 2026", s: "Failed" },
];

export const SEC = [
  { t: "New sign-in", who: "j.reyes@agency.gov", loc: "Chicago, US · Chrome", s: "ok", d: "2m ago" },
  { t: "2FA challenge passed", who: "p.nair@statepd.gov", loc: "Denver, US · Safari", s: "ok", d: "18m ago" },
  { t: "Multiple failed logins", who: "g.liu@unknown.net", loc: "Unknown · Tor exit", s: "err", d: "1h ago" },
  { t: "New device sign-in", who: "d.olsen@county.gov", loc: "Austin, US · Mobile", s: "warn", d: "3h ago" },
  { t: "Account suspended by admin", who: "s.carter@fleetsec.com", loc: "Admin console", s: "warn", d: "1d ago" },
  { t: "Verification document purged", who: "l.hoffmann@statepd.gov", loc: "Automated", s: "ok", d: "1d ago" },
];

export const SESSIONS = [
  { dev: "Chrome · Windows", loc: "Chicago, US", cur: true, d: "Active now" },
  { dev: "Safari · iPhone", loc: "Chicago, US", cur: false, d: "2h ago" },
  { dev: "Edge · Windows", loc: "Detroit, US", cur: false, d: "Yesterday" },
];

export const ACTIVITY = [
  { t: "Priya Nair submitted a contribution", s: "ok", d: "4m ago" },
  { t: "Verification approved — Dana Olsen", s: "ok", d: "22m ago" },
  { t: "Flagged login — g.liu@unknown.net", s: "err", d: "1h ago" },
  { t: "New annual subscription", s: "ok", d: "2h ago" },
  { t: "Vehicle record published — Honda CR-V", s: "ok", d: "3h ago" },
];

/* Membership-growth chart series (admin overview). */
export const CHART = {
  active: [420, 470, 540, 610, 690, 760, 820, 900, 980, 1080, 1180, 1284],
  sign: [40, 52, 70, 74, 82, 78, 66, 86, 82, 104, 102, 112],
  months: ["M", "A", "M", "J", "J", "A", "S", "O", "N", "D", "J", "F"],
};
