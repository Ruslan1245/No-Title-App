import { AppShell } from "@/components/app/AppShell";
import { getProfile } from "@/lib/session";
import { getMyActiveSubmissionsCount } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [p, submissionsCount] = await Promise.all([getProfile("investigator"), getMyActiveSubmissionsCount()]);
  return (
    <AppShell variant="inv" user={{ name: p.name, org: p.org, initials: p.initials, avatarUrl: p.avatarUrl }} invCounts={{ submissions: submissionsCount }}>
      {children}
    </AppShell>
  );
}
