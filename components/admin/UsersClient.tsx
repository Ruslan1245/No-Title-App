"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Eye, Check, Ban, Trash } from "@/components/ui/icons";
import { DemoButton } from "@/components/app/DemoButton";
import { StatusChip } from "@/components/ui/StatusChip";
import { useToast } from "@/components/ui/Toast";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { approveUser, suspendUser, deleteUser } from "@/lib/actions/admin";
import type { AdminUserRow } from "@/lib/admin-data";

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export function UsersClient({ users }: { users: AdminUserRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminUserRow | null>(null);
  const [deleteError, setDeleteError] = useState<string | undefined>();
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);

  const rows = useMemo(() => {
    const needle = q.toLowerCase();
    return users.filter(
      (u) => (!needle || (u.name + u.email + u.agency).toLowerCase().includes(needle)) && (!status || u.verification === status)
    );
  }, [users, q, status]);

  async function handleApprove(id: string) {
    setBusyId(id);
    const res = await approveUser(id);
    setBusyId(null);
    if ("error" in res) toast(res.error);
    else { toast("User approved"); router.refresh(); }
  }

  async function handleSuspend(id: string) {
    setBusyId(id);
    const res = await suspendUser(id);
    setBusyId(null);
    if ("error" in res) toast(res.error);
    else { toast("User suspended"); router.refresh(); }
  }

  async function handleDeleteConfirm() {
    if (!deleting) return;
    setDeleteSubmitting(true);
    setDeleteError(undefined);
    const res = await deleteUser(deleting.id);
    setDeleteSubmitting(false);
    if ("error" in res) { setDeleteError(res.error); return; }
    toast("User deleted");
    setDeleting(null);
    router.refresh();
  }

  return (
    <>
      <div className="page-head">
        <h2>User management</h2>
        <p>Review, approve, suspend and manage investigator accounts.</p>
      </div>

      <div className="toolbar">
        <div className="search-input">
          <Search size={16} />
          <input placeholder="Search by name, email or agency…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="select" style={{ width: "auto" }} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option>Verified</option>
          <option>Pending</option>
          <option>Suspended</option>
          <option>Rejected</option>
        </select>
        <DemoButton msg="Demo — export CSV" className="btn btn-soft btn-sm">Export</DemoButton>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Investigator</th><th>Agency</th><th>Registered</th><th>Verification</th><th>Membership</th><th></th></tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", color: "var(--muted)", padding: 34 }}>No users match your filters.</td></tr>
            ) : rows.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className="cell-user">
                    <div className="avatar" style={{ overflow: "hidden" }}>
                      {u.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={u.avatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        initialsOf(u.name)
                      )}
                    </div>
                    <div><b>{u.name}</b><span>{u.email}</span></div>
                  </div>
                </td>
                <td>{u.agency}</td>
                <td className="mono">{u.registered}</td>
                <td><StatusChip value={u.verification} /></td>
                <td>{u.membership === "—" ? <span style={{ color: "var(--muted-2)" }}>—</span> : <span className="chip chip-neutral">{u.membership}</span>}</td>
                <td>
                  <div className="t-actions">
                    <Link href={`/admin/users/${u.id}`} title="View">
                      <Eye size={14} />
                    </Link>
                    <button title="Approve" className="" onClick={() => handleApprove(u.id)} disabled={busyId === u.id}>
                      <Check size={14} sw={2.2} />
                    </button>
                    <button title="Suspend" className="" onClick={() => handleSuspend(u.id)} disabled={busyId === u.id}>
                      <Ban size={14} />
                    </button>
                    <button title="Delete" className="btn-danger" onClick={() => { setDeleteError(undefined); setDeleting(u); }} disabled={busyId === u.id}>
                      <Trash size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleting ? (
        <ConfirmDialog
          title="Delete user"
          message={
            <>
              Permanently delete <b style={{ color: "var(--cream)" }}>{deleting.name}</b> ({deleting.email})?
              This removes their account entirely — their submissions, verification history and membership go with
              it, and they&rsquo;ll need to register again from scratch to regain access. This cannot be undone.
            </>
          }
          confirmLabel="Delete user"
          danger
          submitting={deleteSubmitting}
          error={deleteError}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeleting(null)}
        />
      ) : null}
    </>
  );
}
