import { UsersClient } from "@/components/admin/UsersClient";
import { USERS } from "@/lib/demo-data";

export default function AdminUsersPage() {
  return <UsersClient users={USERS} />;
}
