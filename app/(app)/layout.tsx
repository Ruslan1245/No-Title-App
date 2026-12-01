import { AppShell } from "@/components/app/AppShell";
import { getProfile } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const p = await getProfile("investigator");
  return (
    <AppShell variant="inv" user={{ name: p.name, org: p.org, initials: p.initials }}>
      {children}
    </AppShell>
  );
}
