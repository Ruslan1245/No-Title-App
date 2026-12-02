import { getMySubmissions } from "@/lib/data";
import { MySubmissionsClient } from "@/components/app/MySubmissionsClient";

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
        <MySubmissionsClient subs={subs} />
      )}
    </>
  );
}
