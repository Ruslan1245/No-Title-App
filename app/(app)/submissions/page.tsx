import { MYSUBS } from "@/lib/demo-data";
import { StatusChip } from "@/components/ui/StatusChip";

export default function SubmissionsPage() {
  return (
    <>
      <div className="page-head">
        <h2>My submissions</h2>
        <p>Track your contributions and reviewer feedback.</p>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Submission</th><th>Vehicle</th><th>Date</th><th>Status</th><th>Reviewer feedback</th></tr>
          </thead>
          <tbody>
            {MYSUBS.map((s) => (
              <tr key={s.t}>
                <td><b style={{ color: "var(--cream)" }}>{s.t}</b></td>
                <td>{s.v}</td>
                <td className="mono">{s.d}</td>
                <td><StatusChip value={s.s} /></td>
                <td style={{ color: "var(--muted)" }}>{s.fb}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
