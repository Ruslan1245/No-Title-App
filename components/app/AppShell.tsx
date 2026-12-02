"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ToastProvider, useToast } from "@/components/ui/Toast";
import { Diamond } from "@/components/ui/Diamond";
import {
  Grid, Search, Plus, PlusCircle, FileIcon, Card, User, Users, Truck,
  ClipboardCheck, Shield, ShieldCheck, Gear, Bell, Menu,
} from "@/components/ui/icons";
import type { ComponentType } from "react";

type IconC = ComponentType<{ size?: number }>;
type NavItem = { href: string; label: string; icon: IconC; badge?: number };
type NavGroup = { group: string; items: NavItem[] };
export type ShellUser = { name: string; org: string; initials: string; avatarUrl?: string };

function UserAvatar({ user, className = "avatar", style }: { user: ShellUser; className?: string; style?: React.CSSProperties }) {
  if (user.avatarUrl) {
    return (
      <div className={className} style={{ overflow: "hidden", ...style }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={user.avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
    );
  }
  return <div className={className} style={style}>{user.initials}</div>;
}

export type InvNavCounts = { submissions: number };

function buildInvNav(counts?: InvNavCounts): NavGroup[] {
  return [
    { group: "Investigate", items: [
      { href: "/dashboard", label: "Dashboard", icon: Grid },
      { href: "/search", label: "Vehicle search", icon: Search },
      { href: "/contribute", label: "Contribute", icon: Plus },
      { href: "/submissions", label: "My submissions", icon: FileIcon, badge: counts?.submissions },
    ]},
    { group: "Account", items: [
      { href: "/membership", label: "Membership", icon: Card },
      { href: "/account", label: "Account & security", icon: User },
    ]},
  ];
}
const INV_MOBILE: { href: string; label: string; icon: IconC }[] = [
  { href: "/dashboard", label: "Home", icon: Grid },
  { href: "/search", label: "Search", icon: Search },
  { href: "/contribute", label: "Add", icon: PlusCircle },
  { href: "/submissions", label: "Mine", icon: FileIcon },
  { href: "/account", label: "Account", icon: User },
];
const INV_TITLES: [string, [string, string]][] = [
  ["/dashboard", ["Dashboard", "Field reference workspace"]],
  ["/search", ["Vehicle search", "Find a reference record"]],
  ["/vehicles", ["Vehicle record", "Structured reference"]],
  ["/contribute", ["Contribute", "Add a reference"]],
  ["/submissions", ["My submissions", "Track your contributions"]],
  ["/membership", ["Membership", "Plan & billing"]],
  ["/account", ["Account & security", "Profile & sessions"]],
];

export type AdminNavCounts = { submissions: number; verifications: number };

function buildAdmNav(counts?: AdminNavCounts): NavGroup[] {
  return [
    { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: Grid }] },
    { group: "Manage", items: [
      { href: "/admin/users", label: "Users", icon: Users },
      { href: "/admin/vehicles", label: "Vehicles", icon: Truck },
      { href: "/admin/submissions", label: "Submissions", icon: ClipboardCheck, badge: counts?.submissions },
      { href: "/admin/verification", label: "Verification", icon: Shield, badge: counts?.verifications },
      { href: "/admin/subscriptions", label: "Subscriptions", icon: Card },
    ]},
    { group: "System", items: [
      { href: "/admin/security", label: "Security & activity", icon: ShieldCheck },
      { href: "/admin/settings", label: "Settings", icon: Gear },
    ]},
  ];
}
const ADM_TITLES: [string, [string, string]][] = [
  ["/admin/users", ["Users", "Manage accounts"]],
  ["/admin/vehicles", ["Vehicles", "Manage records"]],
  ["/admin/submissions", ["Submissions", "Moderate contributions"]],
  ["/admin/verification", ["Verification", "Access requests"]],
  ["/admin/subscriptions", ["Subscriptions", "Revenue & plans"]],
  ["/admin/security", ["Security", "Activity & logs"]],
  ["/admin/settings", ["Settings", "Configuration"]],
  ["/admin", ["Dashboard", "Platform overview"]],
];

function titleFor(pathname: string, map: [string, [string, string]][]): [string, string] {
  let best: [string, string] = ["", ""];
  let bestLen = -1;
  for (const [key, val] of map) {
    if (pathname === key || pathname.startsWith(key + "/") || (key === pathname)) {
      if (key.length > bestLen) { best = val; bestLen = key.length; }
    }
  }
  if (bestLen === -1) {
    // prefix fallback (e.g. /admin matched by startsWith)
    for (const [key, val] of map) {
      if (pathname.startsWith(key) && key.length > bestLen) { best = val; bestLen = key.length; }
    }
  }
  return best;
}

function isActive(href: string, pathname: string) {
  if (href === "/admin" || href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(href + "/");
}

function TopbarBell() {
  const toast = useToast();
  return (
    <button className="icon-btn" onClick={() => toast("Demo — 2 new announcements")} aria-label="Notifications">
      <Bell size={18} />
      <span className="ping" />
    </button>
  );
}

function Shell({ variant, user, adminCounts, invCounts, children }: { variant: "inv" | "admin"; user: ShellUser; adminCounts?: AdminNavCounts; invCounts?: InvNavCounts; children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const nav = variant === "inv" ? buildInvNav(invCounts) : buildAdmNav(adminCounts);
  const titles = variant === "inv" ? INV_TITLES : ADM_TITLES;
  const brandSmall = variant === "inv" ? "Investigator Portal" : "Admin Console";
  const [title, sub] = titleFor(pathname, titles);

  return (
    <div className={`app ${variant === "inv" ? "has-mobile-nav" : ""}`}>
      {drawer ? (
        <div
          onClick={() => setDrawer(false)}
          style={{ position: "fixed", inset: 0, zIndex: 99 }}
          aria-hidden="true"
        />
      ) : null}
      <aside className={`sidebar ${drawer ? "drawer" : ""}`}>
        <div className="brand">
          <Link href="/" className="logo">
            <span className="diamond"><Diamond size={26} /></span>
            <span className="wm" style={{ fontSize: 16 }}>NTMC<small>{brandSmall}</small></span>
          </Link>
        </div>
        <nav>
          {nav.map((g) => (
            <div key={g.group}>
              <div className="nav-group">{g.group}</div>
              {g.items.map((it) => {
                const Icon = it.icon;
                return (
                  <Link
                    key={it.href}
                    href={it.href}
                    className={`nav-item ${isActive(it.href, pathname) ? "on" : ""}`}
                    onClick={() => setDrawer(false)}
                  >
                    <Icon size={16} /> {it.label}
                    {it.badge ? <span className="badge">{it.badge}</span> : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="me">
          <UserAvatar user={user} />
          <div className="info"><b>{user.name}</b><span>{user.org}</span></div>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <button className="icon-btn hamburger" onClick={() => setDrawer((d) => !d)} aria-label="Menu"><Menu size={18} /></button>
          <div>
            <h1>{title}</h1>
            <div className="sub">{sub}</div>
          </div>
          <div className="right">
            {variant === "inv" ? (
              <>
                <TopbarBell />
                <Link href="/account" style={{ textDecoration: "none" }}>
                  <UserAvatar user={user} />
                </Link>
              </>
            ) : (
              <>
                <div className="search-input" style={{ minWidth: 200, maxWidth: 240 }}>
                  <Search size={16} />
                  <input placeholder="Search console…" />
                </div>
                <UserAvatar user={user} />
              </>
            )}
          </div>
        </div>

        <div className="content">{children}</div>

        {variant === "inv" ? (
          <nav className="mobile-nav">
            {INV_MOBILE.map((it) => {
              const Icon = it.icon;
              return (
                <Link key={it.href} href={it.href} className={isActive(it.href, pathname) ? "on" : ""}>
                  <Icon size={19} />{it.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

export function AppShell(props: { variant: "inv" | "admin"; user: ShellUser; adminCounts?: AdminNavCounts; invCounts?: InvNavCounts; children: React.ReactNode }) {
  return (
    <ToastProvider>
      <Shell {...props} />
    </ToastProvider>
  );
}
