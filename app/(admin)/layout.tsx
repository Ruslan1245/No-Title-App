import { AppShell } from "@/components/app/AppShell";
import { getProfile } from "@/lib/session";
import { getAdminCounts } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [p, counts] = await Promise.all([getProfile("admin"), getAdminCounts()]);
  return (
    <AppShell variant="admin" user={{ name: p.name, org: p.org, initials: p.initials, avatarUrl: p.avatarUrl }} adminCounts={counts}>
      {children}
    </AppShell>
  );
}
