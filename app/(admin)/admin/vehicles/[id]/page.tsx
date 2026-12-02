import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdminVehicleDetail } from "@/lib/admin-data";
import { CarIcon, ArrowLeft } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import { VehicleDetailActions } from "@/components/admin/VehicleDetailActions";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export const dynamic = "force-dynamic";

export default async function AdminVehicleDetailPage({ params }: { params: { id: string } }) {
  const result = await getAdminVehicleDetail(params.id);
  if (!result) notFound();
  const { vehicle: v, refs } = result;

  return (
    <>
      <Link href="/admin/vehicles" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to vehicles
      </Link>

      <div className="dossier-top">
        <div className="dossier-img">
          {v.imageUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={v.imageUrl} alt={`${v.make} ${v.model}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              <ImageLightbox src={v.imageUrl} alt={`${v.make} ${v.model}`} />
            </>
          ) : (
            <CarIcon />
          )}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 26, color: "var(--cream)", letterSpacing: ".01em" }}>
              {v.make} {v.model}
            </h2>
            <StatusChip value={v.status} />
          </div>
          <p style={{ color: "var(--muted)", marginTop: 8, fontFamily: "var(--mono)", fontSize: 12, letterSpacing: ".04em" }}>
            {v.body} · production year {v.year} · record {v.id}
          </p>
          <div className="kv">
            <div className="k"><div className="lab">Make</div><div className="val">{v.make}</div></div>
            <div className="k"><div className="lab">Model</div><div className="val">{v.model}</div></div>
            <div className="k"><div className="lab">Year</div><div className="val">{v.year}</div></div>
            <div className="k"><div className="lab">Body style</div><div className="val">{v.body}</div></div>
            {v.vin ? <div className="k"><div className="lab">VIN</div><div className="val mono">{v.vin}</div></div> : null}
            <div className="k"><div className="lab">Updated</div><div className="val">{v.updated}</div></div>
          </div>
          <VehicleDetailActions vehicle={v} />
        </div>
      </div>

      <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, margin: "4px 0 12px", color: "var(--cream)", letterSpacing: ".01em" }}>
        Reference points
      </h3>
      {refs.length === 0 ? (
        <div className="empty"><h3>No reference points yet</h3><p>Add them once contributions are approved.</p></div>
      ) : (
        <div className="ref-points">
          {refs.map((r) => (
            <div className="ref-point" key={r.zone}>
              <div className="rn">{r.zone}</div>
              <div><b>Reference zone {r.zone}</b><span>{r.description}</span></div>
              <StatusChip value={r.status} className="mono" />
              <span className="mono">{r.code}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
