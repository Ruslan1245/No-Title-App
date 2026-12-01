import { VERIF } from "@/lib/demo-data";
import { StatusChip } from "@/components/ui/StatusChip";
import { DemoButton } from "@/components/app/DemoButton";

function initialsOf(name: string) {
  return name.split(" ").map((p) => p[0]).join("");
}

export default function AdminVerificationPage() {
  return (
    <>
      <div className="page-head">
        <h2>Verification requests</h2>
        <p>Approve or reject access. <span className="demo-tag">No real documents processed</span></p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Applicant</th><th>Organization</th><th>Applied</th><th>Status</th><th style={{ textAlign: "right" }}>Decision</th></tr>
          </thead>
          <tbody>
            {VERIF.map((v) => (
              <tr key={v.n}>
                <td><div className="cell-user"><div className="avatar">{initialsOf(v.n)}</div><div><b>{v.n}</b></div></div></td>
                <td>{v.ag}</td>
                <td className="mono">{v.d}</td>
                <td><StatusChip value={v.s} /></td>
                <td>
                  <div className="t-actions">
                    <DemoButton msg="Demo — approved" className="btn btn-primary btn-sm">Approve</DemoButton>
                    <DemoButton msg="Demo — rejected" className="btn btn-danger btn-sm">Reject</DemoButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
