import Link from "next/link";
import { getMySubmissions } from "@/lib/data";
import { StatusChip } from "@/components/ui/StatusChip";

export const dynamic = "force-dynamic";

export default async function SubmissionsPage() {
  const subs = await getMySubmissions();
  return (
    <>
      <div className="page-head">
        <h2>My submissions</h2>
        <p>Track your contributions and reviewer feedback. Click a row to see details.</p>
      </div>
      {subs.length === 0 ? (
        <div className="empty">
          <h3>No submissions yet</h3>
          <p>Contributions you submit will show up here.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Submission</th><th>Vehicle</th><th>Date</th><th>Status</th><th>Reviewer feedback</th></tr>
            </thead>
            <tbody>
              {subs.map((s) => (
                <tr key={s.id} style={{ cursor: "pointer" }}>
                  <td>
                    <Link href={`/submissions/${s.id}`} style={{ color: "var(--cream)", fontWeight: 600, display: "block" }}>
                      {s.title}
                    </Link>
                  </td>
                  <td>{s.vehicle}</td>
                  <td className="mono">{s.date}</td>
                  <td><StatusChip value={s.status} /></td>
                  <td style={{ color: "var(--muted)" }}>{s.feedback}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
