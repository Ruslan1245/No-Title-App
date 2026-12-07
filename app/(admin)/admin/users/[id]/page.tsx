import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminUserDetail } from "@/lib/admin-data";
import { StatusChip } from "@/components/ui/StatusChip";
import { ArrowLeft, CarIcon, FileIcon } from "@/components/ui/icons";

export const dynamic = "force-dynamic";

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
}

export default async function AdminUserDetailPage({ params }: { params: { id: string } }) {
  const u = await getAdminUserDetail(params.id);
  if (!u) notFound();

  return (
    <>
      <Link href="/admin/users" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to users
      </Link>

      <div className="dossier-top">
        <div className="dossier-img" style={{ aspectRatio: "1/1", maxWidth: 160 }}>
          {u.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={u.avatarUrl} alt={u.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div className="avatar" style={{ width: "100%", height: "100%", fontSize: 32 }}>{initialsOf(u.name)}</div>
          )}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 26, color: "var(--cream)", letterSpacing: ".01em" }}>
              {u.name}
            </h2>
            <StatusChip value={u.verification} />
          </div>
          <p style={{ color: "var(--muted)", marginTop: 8, fontFamily: "var(--mono)", fontSize: 12, letterSpacing: ".04em" }}>
            {u.email} · {u.agency}
          </p>
          <div className="kv">
            <div className="k"><div className="lab">Role</div><div className="val">{u.role === "admin" ? "Administrator" : "Investigator"}</div></div>
            <div className="k"><div className="lab">Title</div><div className="val">{u.roleTitle}</div></div>
            <div className="k"><div className="lab">Agency</div><div className="val">{u.agency}</div></div>
            <div className="k"><div className="lab">Email</div><div className="val">{u.email}</div></div>
            <div className="k"><div className="lab">Registered</div><div className="val">{u.registered}</div></div>
            {u.verifiedAt ? <div className="k"><div className="lab">Verified</div><div className="val">{u.verifiedAt}</div></div> : null}
            <div className="k">
              <div className="lab">Membership</div>
              <div className="val">
                {u.membership === "—" ? "—" : `${u.membership}${u.membershipPeriodEnd ? ` · renews ${u.membershipPeriodEnd}` : ""}`}
              </div>
            </div>
          </div>
        </div>
      </div>

      <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, margin: "24px 0 12px", color: "var(--cream)", letterSpacing: ".01em" }}>
        Vehicles added ({u.vehicles.length})
      </h3>
      {u.vehicles.length === 0 ? (
        <div className="empty"><h3>No vehicles added</h3><p>This user hasn&rsquo;t created any vehicle records.</p></div>
      ) : (
        <div className="panel card">
          {u.vehicles.map((v) => (
            <Link href={`/admin/vehicles/${v.id}`} key={v.id} className="list-row" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="l-ic">
                {v.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={v.imageUrl} alt="" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }} />
                ) : (
                  <CarIcon />
                )}
              </div>
              <div className="l-main"><b>{v.label}</b><span>Updated {v.updated}</span></div>
              <StatusChip value={v.status} />
            </Link>
          ))}
        </div>
      )}

      <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, margin: "24px 0 12px", color: "var(--cream)", letterSpacing: ".01em" }}>
        Submissions ({u.submissions.length})
      </h3>
      {u.submissions.length === 0 ? (
        <div className="empty"><h3>No submissions</h3><p>This user hasn&rsquo;t contributed any reference data.</p></div>
      ) : (
        <div className="panel card">
          {u.submissions.map((s) => (
            <Link href={`/admin/submissions/${s.id}`} key={s.id} className="list-row" style={{ textDecoration: "none", color: "inherit" }}>
              <div className="l-ic">
                {s.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.imageUrl} alt="" style={{ width: 32, height: 32, objectFit: "cover", borderRadius: 4 }} />
                ) : (
                  <FileIcon size={18} />
                )}
              </div>
              <div className="l-main"><b>{s.vehicleLabel}</b><span>{s.date}</span></div>
              <StatusChip value={s.status} />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
