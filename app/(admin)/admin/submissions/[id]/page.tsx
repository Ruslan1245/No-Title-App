import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminSubmissionDetail } from "@/lib/admin-data";
import { StatusChip } from "@/components/ui/StatusChip";
import { ArrowLeft, ImageIcon } from "@/components/ui/icons";
import { SubmissionDecision } from "@/components/admin/SubmissionDecision";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export const dynamic = "force-dynamic";

export default async function AdminSubmissionDetailPage({ params }: { params: { id: string } }) {
  const sub = await getAdminSubmissionDetail(params.id);
  if (!sub) notFound();

  return (
    <>
      <Link href="/admin/submissions" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to submissions
      </Link>

      <div className="page-head">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2>{sub.vehicleLabel}</h2>
          <StatusChip value={sub.status} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 7 }}>
          <div className="avatar" style={{ width: 24, height: 24, fontSize: 10, overflow: "hidden" }}>
            {sub.userAvatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={sub.userAvatarUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              sub.userName.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()
            )}
          </div>
          <p>Submitted by {sub.userName} · {sub.agency} · {sub.date}</p>
        </div>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Vehicle photo</h3></div>
          <div className="dossier-img" style={{ aspectRatio: "4/3" }}>
            {sub.vehiclePhotoUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sub.vehiclePhotoUrl} alt={sub.vehicleLabel} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                <ImageLightbox src={sub.vehiclePhotoUrl} alt={sub.vehicleLabel} />
              </>
            ) : (
              <ImageIcon size={48} sw={1.5} />
            )}
          </div>
          {sub.quality != null ? (
            <div className="set-row" style={{ marginTop: 4 }}>
              <div className="st-main"><b>Quality score</b><span>Simulated check at submission time</span></div>
              <span className={`chip ${sub.quality >= 85 ? "chip-ok" : sub.quality >= 70 ? "chip-warn" : "chip-err"}`}>
                <span className="dot" /> {sub.quality}
              </span>
            </div>
          ) : null}
        </div>

        <div className="panel card">
          <div className="ph"><h3>Submission details</h3></div>
          <div className="kv" style={{ marginTop: 0 }}>
            <div className="k"><div className="lab">VIN</div><div className="val mono">{sub.vin}</div></div>
            <div className="k"><div className="lab">Submitted by</div><div className="val">{sub.userName}</div></div>
            <div className="k"><div className="lab">Agency</div><div className="val">{sub.agency}</div></div>
            <div className="k"><div className="lab">Vehicle</div><div className="val">{sub.vehicleLabel}</div></div>
            <div className="k"><div className="lab">Type</div><div className="val">{sub.type}</div></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <div className="flabel">Description</div>
            <p style={{ color: "var(--cream-dim)", fontSize: 14 }}>{sub.description || "—"}</p>
          </div>
          {sub.comments ? (
            <div style={{ marginTop: 16 }}>
              <div className="flabel">Investigator&rsquo;s comments</div>
              <p style={{ color: "var(--cream-dim)", fontSize: 14 }}>{sub.comments}</p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="panel card" style={{ marginTop: 16 }}>
        <div className="ph"><h3>VIN etch-location photos ({sub.photos.length})</h3></div>
        {sub.photos.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: 13 }}>No zone photos attached to this contribution.</p>
        ) : (
          <div className="grid g-2">
            {sub.photos.map((photo, i) => (
              <div key={i}>
                <div className="dossier-img" style={{ aspectRatio: "4/3" }}>
                  {photo.imageUrl ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={photo.imageUrl} alt={sub.vehicleLabel} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                      <ImageLightbox src={photo.imageUrl} alt={sub.vehicleLabel} />
                    </>
                  ) : (
                    <ImageIcon size={48} sw={1.5} />
                  )}
                </div>
                <p style={{ color: "var(--muted)", fontSize: 12.5, marginTop: 8 }}>
                  Zone {String.fromCharCode(65 + i)}: {photo.description || "No location note provided."}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel card" style={{ marginTop: 16 }}>
        <div className="ph"><h3>Decision</h3></div>
        <SubmissionDecision id={sub.id} status={sub.status} />
      </div>
    </>
  );
}
