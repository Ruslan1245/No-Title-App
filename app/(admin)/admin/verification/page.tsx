import { VerificationClient } from "@/components/admin/VerificationClient";
import { getAdminVerifications } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminVerificationPage() {
  const rows = await getAdminVerifications();
  return <VerificationClient rows={rows} />;
}
