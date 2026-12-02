import Link from "next/link";
import { notFound } from "next/navigation";
import { getMySubmissionDetail } from "@/lib/data";
import { StatusChip } from "@/components/ui/StatusChip";
import { ArrowLeft, ImageIcon, Info } from "@/components/ui/icons";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export const dynamic = "force-dynamic";

export default async function SubmissionDetailPage({ params }: { params: { id: string } }) {
  const sub = await getMySubmissionDetail(params.id);
  if (!sub) notFound();

  const needsAttention = sub.status === "Changes requested" || sub.status === "Rejected";

  return (
    <>
      <Link href="/submissions" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to submissions
      </Link>

      <div className="page-head">
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <h2>{sub.title}</h2>
          <StatusChip value={sub.status} />
        </div>
        <p>{sub.vehicle} · {sub.date}</p>
      </div>

      <div className="grid g-2" style={{ alignItems: "start" }}>
        <div className="panel card">
          <div className="ph"><h3>Submitted photo</h3></div>
          <div className="dossier-img" style={{ aspectRatio: "4/3" }}>
            {sub.imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={sub.imageUrl} alt={sub.vehicle} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                <ImageLightbox src={sub.imageUrl} alt={sub.vehicle} />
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
          <div className="ph"><h3>Details</h3></div>
          <div className="kv" style={{ marginTop: 0 }}>
            <div className="k"><div className="lab">VIN</div><div className="val mono">{sub.vin}</div></div>
            <div className="k"><div className="lab">Type</div><div className="val">{sub.type}</div></div>
            <div className="k"><div className="lab">Vehicle</div><div className="val">{sub.vehicle}</div></div>
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="flabel">Description</div>
            <p style={{ color: "var(--cream-dim)", fontSize: 14 }}>{sub.description || "—"}</p>
          </div>

          {sub.comments ? (
            <div style={{ marginTop: 16 }}>
              <div className="flabel">Your comments</div>
              <p style={{ color: "var(--cream-dim)", fontSize: 14 }}>{sub.comments}</p>
            </div>
          ) : null}

          <div className={`callout`} style={{ marginTop: 16, borderLeftColor: needsAttention ? "var(--warning)" : "var(--tan)" }}>
            <Info size={18} />
            <div>
              <b style={{ color: "var(--cream)" }}>Reviewer feedback</b>
              <p style={{ marginTop: 4 }}>{sub.feedback}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
