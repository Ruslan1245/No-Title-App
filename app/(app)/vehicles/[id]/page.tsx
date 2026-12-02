import Link from "next/link";
import { notFound } from "next/navigation";
import { getVehicleWithRefs } from "@/lib/data";
import { CarIcon, FileIcon, Info, ArrowLeft } from "@/components/ui/icons";
import { StatusChip } from "@/components/ui/StatusChip";
import { DemoButton } from "@/components/app/DemoButton";
import { ImageLightbox } from "@/components/ui/ImageLightbox";

export default async function VehicleDetail({ params }: { params: { id: string } }) {
  const result = await getVehicleWithRefs(params.id);
  if (!result) notFound();
  const { vehicle: v, refs } = result;

  return (
    <>
      <Link href="/search" className="btn btn-ghost btn-sm" style={{ marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to results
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
            <>
              <CarIcon />
              <div className="wm">NO PHOTO YET</div>
            </>
          )}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <h2 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 26, color: "var(--cream)", letterSpacing: ".01em" }}>
              {v.make} {v.model}
            </h2>
            <StatusChip value="Published" />
            <span className="demo-tag">Demo data</span>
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
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
            <DemoButton msg="Demo — report submitted" className="btn btn-soft btn-sm">Report incorrect info</DemoButton>
            <span className="chip chip-neutral" style={{ alignSelf: "center" }}>Updated {v.updated}</span>
          </div>
        </div>
      </div>

      <div className="callout">
        <Info size={18} />
        <div>
          <b style={{ color: "var(--cream)" }}>Prototype notice</b> — Reference points below are fictional placeholders. No real concealed identification locations are shown or stored in this demo.
        </div>
      </div>

      <h3 style={{ fontFamily: "var(--display)", textTransform: "uppercase", fontSize: 18, margin: "4px 0 12px", color: "var(--cream)", letterSpacing: ".01em" }}>
        Reference points <span className="demo-tag">Placeholder</span>
      </h3>
      <div className="ref-points">
        {refs.map((r) => (
          <div className="ref-point" key={r.zone}>
            <div className="rn">{r.zone}</div>
            <div><b>Reference zone {r.zone}</b><span>{r.description}</span></div>
            <span className="mono">{r.code}</span>
          </div>
        ))}
      </div>

      <div className="panel card" style={{ marginTop: 18 }}>
        <div className="ph"><h3>Reference documentation</h3></div>
        <div className="list-row">
          <div className="l-ic"><FileIcon size={18} /></div>
          <div className="l-main"><b>reference-guide-{v.id}.pdf</b><span>Placeholder document · demonstration only</span></div>
          <DemoButton msg="Demo — opens placeholder">View</DemoButton>
        </div>
      </div>
    </>
  );
}
