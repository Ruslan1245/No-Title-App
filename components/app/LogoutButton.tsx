import { logoutAction } from "@/lib/actions/auth";
import { LogOut } from "@/components/ui/icons";

export function LogoutButton() {
  return (
    <form action={logoutAction}>
      <button type="submit" className="btn btn-ghost" style={{ marginTop: 16 }}>
        <LogOut size={15} /> Log out
      </button>
    </form>
  );
}
