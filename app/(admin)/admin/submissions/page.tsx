import { SubmissionsClient } from "@/components/admin/SubmissionsClient";
import { getAdminSubmissions } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionsPage() {
  const rows = await getAdminSubmissions();
  return <SubmissionsClient rows={rows} />;
}
