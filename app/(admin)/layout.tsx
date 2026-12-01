import { AppShell } from "@/components/app/AppShell";
import { getProfile } from "@/lib/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await getProfile("admin");
  return (
    <AppShell variant="admin" user={{ name: p.name, org: p.org, initials: p.initials }}>
      {children}
    </AppShell>
  );
}
