import { UsersClient } from "@/components/admin/UsersClient";
import { getAdminUsers } from "@/lib/admin-data";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const users = await getAdminUsers();
  return <UsersClient users={users} />;
}
